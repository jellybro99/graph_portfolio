import graphData from "@/assets/processedGraphData.json";

// Built once at import: force-graph later replaces each link's endpoint ids
// with node objects in this same data.
const neighbors = new Map<number, Set<number>>();

function connect(from: number, to: number) {
  if (!neighbors.has(from)) neighbors.set(from, new Set());
  neighbors.get(from)!.add(to);
}

for (const { source, target } of graphData.links as {
  source: number;
  target: number;
}[]) {
  connect(source, target);
  connect(target, source);
}

// With nothing focused (-1) everything is lit; otherwise only the focused node
// and the nodes linked to it.
export default function isLit(focused: number, id: number): boolean {
  return focused === -1 || focused === id || !!neighbors.get(focused)?.has(id);
}
