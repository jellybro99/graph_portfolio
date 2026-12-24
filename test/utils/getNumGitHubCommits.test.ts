import { describe, it, expect, vi, afterEach } from "vitest";
import {
  parseCommitCountFromLinkHeader,
  getNumGitHubCommits,
  getNumGitHubCommitsFromURL,
} from "@/utils/getNumGitHubCommits";

describe("parseCommitCountFromLinkHeader", () => {
  it('reads the page number from the rel="last" link', () => {
    const link =
      '<https://api.github.com/repos/x/y/commits?per_page=1&page=2>; rel="next", <https://api.github.com/repos/x/y/commits?per_page=1&page=42>; rel="last"';

    expect(parseCommitCountFromLinkHeader(link)).toBe(42);
  });

  it('finds rel="last" regardless of position in the header', () => {
    const link =
      '<https://api.github.com/repos/x/y/commits?per_page=1&page=42>; rel="last", <https://api.github.com/repos/x/y/commits?per_page=1&page=2>; rel="next"';

    expect(parseCommitCountFromLinkHeader(link)).toBe(42);
  });

  it("returns null when the header is missing", () => {
    expect(parseCommitCountFromLinkHeader(null)).toBeNull();
  });

  it("returns null when the header is empty", () => {
    expect(parseCommitCountFromLinkHeader("")).toBeNull();
  });

  it('returns null when there is no rel="last" entry', () => {
    const link =
      '<https://api.github.com/repos/x/y/commits?per_page=1&page=2>; rel="next"';

    expect(parseCommitCountFromLinkHeader(link)).toBeNull();
  });

  it("returns null when the last link has no angle-bracketed URL", () => {
    const link = 'not-a-url; rel="last"';

    expect(parseCommitCountFromLinkHeader(link)).toBeNull();
  });

  it("returns null when the URL is malformed", () => {
    const link = '<not a valid url>; rel="last"';

    expect(parseCommitCountFromLinkHeader(link)).toBeNull();
  });

  it("returns null when the URL has no page param", () => {
    const link =
      '<https://api.github.com/repos/x/y/commits?per_page=1>; rel="last"';

    expect(parseCommitCountFromLinkHeader(link)).toBeNull();
  });

  it("returns null when the page param is not a number", () => {
    const link =
      '<https://api.github.com/repos/x/y/commits?per_page=1&page=abc>; rel="last"';

    expect(parseCommitCountFromLinkHeader(link)).toBeNull();
  });

  it("returns null when the page param is negative", () => {
    const link =
      '<https://api.github.com/repos/x/y/commits?per_page=1&page=-3>; rel="last"';

    expect(parseCommitCountFromLinkHeader(link)).toBeNull();
  });
});

describe("getNumGitHubCommits", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  function mockFetch(link: string | null) {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: { get: () => link },
      }),
    );
  }

  it("returns the parsed commit count on the successful path", async () => {
    mockFetch(
      '<https://api.github.com/repos/x/y/commits?per_page=1&page=2>; rel="next", <https://api.github.com/repos/x/y/commits?per_page=1&page=7>; rel="last"',
    );

    await expect(getNumGitHubCommits("x", "y")).resolves.toBe(7);
  });

  it("counts one commit, without warning, when GitHub omits the header", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    mockFetch(null);

    await expect(getNumGitHubCommits("x", "y")).resolves.toBe(1);
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it.each([
    ["sends GITHUB_TOKEN when it is set", "secret", "Bearer secret"],
    ["sends no credentials when it is not", "", undefined],
  ])("%s", async (_description, token, expected) => {
    vi.stubEnv("GITHUB_TOKEN", token);
    mockFetch(null);

    await getNumGitHubCommits("x", "y");

    const init = vi.mocked(fetch).mock.calls[0][1];
    expect(init?.headers).toEqual(
      expected ? { Authorization: expected } : undefined,
    );
  });

  it("warns and defaults to 0 when the header is malformed", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    mockFetch('<not a valid url>; rel="last"');

    await expect(getNumGitHubCommits("x", "y")).resolves.toBe(0);
    expect(warnSpy).toHaveBeenCalledOnce();
  });

  it("warns with the project and the cause and defaults to 0 when the request rejects", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("network down")),
    );

    await expect(getNumGitHubCommits("x", "y")).resolves.toBe(0);
    expect(warnSpy).toHaveBeenCalledOnce();
    expect(warnSpy.mock.calls[0][0]).toContain("x/y");
    expect(warnSpy.mock.calls[0][0]).toContain("network down");
  });

  it("warns with the response status and defaults to 0 when the response is not ok", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 403,
        headers: { get: () => null },
      }),
    );

    await expect(getNumGitHubCommits("x", "y")).resolves.toBe(0);
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining("403"));
  });
});

describe("getNumGitHubCommitsFromURL", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("returns 0 without calling fetch when the url is empty", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await expect(getNumGitHubCommitsFromURL("")).resolves.toBe(0);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ["a url with no repo segment", "https://github.com/foo"],
    ["a url with an empty repo segment", "https://github.com/foo/"],
    ["a bare repo name", "foo"],
  ])("returns 0 without calling fetch for %s", async (_description, url) => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      headers: { get: () => null },
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(getNumGitHubCommitsFromURL(url)).resolves.toBe(0);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("requests the repo's commits when both segments are present", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: {
        get: () =>
          '<https://api.github.com/repos/foo/bar/commits?per_page=1&page=5>; rel="last"',
      },
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      getNumGitHubCommitsFromURL("https://github.com/foo/bar"),
    ).resolves.toBe(5);
    expect(fetchMock.mock.calls[0][0]).toContain("repos/foo/bar/commits");
  });
});
