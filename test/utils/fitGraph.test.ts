import { describe, it, expect } from "vitest";
import fitGraph from "@/utils/fitGraph";

const node = (x: number, y: number, name = "abc") => ({
  x,
  y,
  name,
  val: 1,
  kind: "project",
});

describe("fitGraph", () => {
  it("zooms out until the nodes fit", () => {
    const { zoom, x } = fitGraph([node(0, 0), node(1000, 0)], 500, 500);

    expect(1000 * zoom).toBeLessThan(500);
    expect(1000 * zoom).toBeGreaterThan(400);
    expect(x).toBeCloseTo(500);
  });

  it("leaves room for a long label at the edge", () => {
    const short = fitGraph([node(0, 0), node(1000, 0)], 500, 500);
    const long = fitGraph(
      [node(0, 0), node(1000, 0, "x".repeat(20))],
      500,
      500,
    );

    expect(long.zoom).toBeLessThan(short.zoom);
    expect(long.x).toBeGreaterThan(short.x);
  });

  it("caps the zoom of a small graph", () => {
    expect(fitGraph([node(0, 0)], 5000, 5000).zoom).toBeLessThanOrEqual(3);
  });
});
