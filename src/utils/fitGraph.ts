import {
  LABEL_GAP_PX,
  LABEL_PX,
  radius,
  type PaintableNode,
} from "@/utils/paintNode";

const MAX_ZOOM = 3;
const MARGIN_PX = 4;
const CHAR_WIDTH_EM = 0.6; // JetBrains Mono

// Extent of the painted graph in px at a zoom level, relative to the graph
// origin. Nodes and distances scale with zoom but labels don't.
function extent(nodes: PaintableNode[], zoom: number) {
  let [left, right, top, bottom] = [Infinity, -Infinity, Infinity, -Infinity];
  for (const node of nodes) {
    const x = (node.x ?? 0) * zoom;
    const y = (node.y ?? 0) * zoom;
    const r = radius(node) * zoom;
    const halfWidth = Math.max(
      r,
      (node.name.length * LABEL_PX * CHAR_WIDTH_EM) / 2,
    );
    left = Math.min(left, x - halfWidth);
    right = Math.max(right, x + halfWidth);
    top = Math.min(top, y - r);
    bottom = Math.max(bottom, y + r + LABEL_GAP_PX + LABEL_PX);
  }
  return { left, right, top, bottom };
}

// The largest zoom at which every node and its label fits, with the point to
// centre on. force-graph's own zoomToFit doesn't know about the labels.
export default function fitGraph(
  nodes: PaintableNode[],
  width: number,
  height: number,
) {
  let low = 0.1;
  let high = MAX_ZOOM;
  for (let i = 0; i < 12; i++) {
    const zoom = (low + high) / 2;
    const { left, right, top, bottom } = extent(nodes, zoom);
    const fits =
      right - left <= width - MARGIN_PX * 2 &&
      bottom - top <= height - MARGIN_PX * 2;
    if (fits) low = zoom;
    else high = zoom;
  }

  const { left, right, top, bottom } = extent(nodes, low);
  return {
    zoom: low,
    x: (left + right) / 2 / low,
    y: (top + bottom) / 2 / low,
  };
}
