import type { GraphThemeColors } from "@/utils/useGraphThemeColors";

const NODE_REL_SIZE = 4; // force-graph's default
export const LABEL_PX = 12;
export const LABEL_GAP_PX = 5;
const MIN_TARGET_PX = 12;

export interface PaintableNode {
  x?: number;
  y?: number;
  name: string;
  val: number;
  kind: string;
}

export function radius(node: PaintableNode) {
  return Math.sqrt(node.val) * NODE_REL_SIZE;
}

function circle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.fill();
}

// Sizes in px are divided by scale so labels stay the same size at any zoom.
export function paintNode(
  node: PaintableNode,
  ctx: CanvasRenderingContext2D,
  scale: number,
  colors: GraphThemeColors,
  { focused, lit }: { focused: boolean; lit: boolean },
) {
  const { x = 0, y = 0 } = node;
  const isTag = node.kind === "tag";
  const r = radius(node);

  // An opaque disc first, so links don't show through a faded node.
  ctx.fillStyle = colors.background;
  circle(ctx, x, y, r);

  ctx.globalAlpha = lit ? 1 : 0.25;
  ctx.fillStyle = focused
    ? colors.nodeHover
    : isTag
      ? colors.textMuted
      : colors.node;
  circle(ctx, x, y, r);

  const labelY = y + r + LABEL_GAP_PX / scale;
  ctx.font = `${LABEL_PX / scale}px "JetBrains Mono", monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  // The halo keeps text readable where a link crosses it.
  ctx.lineWidth = 4 / scale;
  ctx.lineJoin = "round";
  ctx.strokeStyle = colors.background;
  ctx.strokeText(node.name, x, labelY);
  ctx.fillStyle = focused
    ? colors.accent
    : isTag
      ? colors.textMuted
      : colors.text;
  ctx.fillText(node.name, x, labelY);
  ctx.globalAlpha = 1;
}

// Technology nodes are drawn small, so give every node a tappable minimum.
export function paintPointerArea(
  node: PaintableNode,
  color: string,
  ctx: CanvasRenderingContext2D,
  scale: number,
) {
  ctx.fillStyle = color;
  circle(
    ctx,
    node.x ?? 0,
    node.y ?? 0,
    Math.max(radius(node), MIN_TARGET_PX / scale),
  );
}
