export function parseCommitCountFromLinkHeader(
  link: string | null,
): number | null {
  if (!link) return null;

  const lastLink = link
    .split(",")
    .map((part) => part.trim())
    .find((part) => /rel="last"/.test(part));
  if (!lastLink) return null;

  const urlMatch = lastLink.match(/<([^>]+)>/);
  if (!urlMatch) return null;

  let url: URL;
  try {
    url = new URL(urlMatch[1]);
  } catch {
    return null;
  }

  const page = url.searchParams.get("page");
  if (!page) return null;

  const numCommits = Number(page);
  if (!Number.isInteger(numCommits) || numCommits < 0) return null;

  return numCommits;
}

export async function getNumGitHubCommits(
  username: string,
  repo: string,
): Promise<number> {
  const route = `https://api.github.com/repos/${username}/${repo}/commits?per_page=1&page=1`;

  let response: Response;
  try {
    // Unauthenticated requests are capped at 60/hr per IP, which CI runners
    // share, so the deploy workflow supplies a token.
    const token = process.env.GITHUB_TOKEN;
    response = await fetch(
      route,
      token ? { headers: { Authorization: `Bearer ${token}` } } : undefined,
    );
  } catch (error) {
    const cause = error instanceof Error ? error.message : String(error);
    console.warn(
      `Could not determine commit count for ${username}/${repo}: the request failed (${cause}). Node size for this project will default to 0.`,
    );
    return 0;
  }

  if (!response.ok) {
    console.warn(
      `Could not determine commit count for ${username}/${repo}: GitHub responded with status ${response.status}. Node size for this project will default to 0.`,
    );
    return 0;
  }

  const link = response.headers.get("link");
  // GitHub omits the header when everything fits on one page, which at
  // per_page=1 means a single commit. (An empty repo responds 409.)
  if (!link) return 1;

  const numCommits = parseCommitCountFromLinkHeader(link);

  if (numCommits === null) {
    console.warn(
      `Could not determine commit count for ${username}/${repo}: unparseable GitHub Link header (${link}). Node size for this project will default to 0.`,
    );
    return 0;
  }

  return numCommits;
}

export async function getNumGitHubCommitsFromURL(url: string): Promise<number> {
  if (!url) return 0;

  const routeParts = url.split("/");
  const username = routeParts[3];
  const repo = routeParts[4];
  if (!username || !repo) return 0;

  return await getNumGitHubCommits(username, repo);
}
