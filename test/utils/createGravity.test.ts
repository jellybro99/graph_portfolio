import { describe, it, expect } from "vitest";
import createGravity from "@/utils/createGravity";

describe("createGravity", () => {
  it("accelerates each node toward the origin in proportion to its distance", () => {
    const near = { x: 10, y: 0, vx: 0, vy: 0 };
    const far = { x: -100, y: 50, vx: 1, vy: 0 };
    const gravity = createGravity(0.1);

    gravity.initialize([near, far]);
    gravity(0.5);

    expect(near.vx).toBeCloseTo(-0.5);
    expect(far.vx).toBeCloseTo(6);
    expect(far.vy).toBeCloseTo(-2.5);
  });
});
