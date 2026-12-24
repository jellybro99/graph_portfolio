import { describe, it, expect } from "vitest";
import isLit from "@/utils/graphNeighbors";

// Fixture links: Alpha (7) - react (10), Beta (8) - tailwind (11).
describe("isLit", () => {
  it("lights everything when nothing is focused", () => {
    expect(isLit(-1, 7)).toBe(true);
    expect(isLit(-1, 11)).toBe(true);
  });

  it("lights the focused node and its neighbours, in both directions", () => {
    expect(isLit(7, 7)).toBe(true);
    expect(isLit(7, 10)).toBe(true);
    expect(isLit(10, 7)).toBe(true);
    expect(isLit(7, 11)).toBe(false);
    expect(isLit(7, 8)).toBe(false);
  });

  it("lights only itself when the focused node has no links", () => {
    expect(isLit(9, 9)).toBe(true);
    expect(isLit(9, 7)).toBe(false);
  });
});
