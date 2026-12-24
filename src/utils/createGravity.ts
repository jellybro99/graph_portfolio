interface Body {
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
}

// force-graph's default "center" force only recentres the whole layout, so
// charge pushes an unlinked node away until it leaves a small screen. This
// pulls every node toward the origin individually (d3's forceX + forceY).
export default function createGravity(strength: number) {
  let bodies: Body[] = [];

  const gravity = (alpha: number) => {
    for (const body of bodies) {
      body.vx = (body.vx ?? 0) - (body.x ?? 0) * strength * alpha;
      body.vy = (body.vy ?? 0) - (body.y ?? 0) * strength * alpha;
    }
  };

  gravity.initialize = (nodes: Body[]) => {
    bodies = nodes;
  };

  return gravity;
}
