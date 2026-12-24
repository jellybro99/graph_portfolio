import { useCallback, useEffect, useRef } from "react";
import ForceGraph2d, { type ForceGraphMethods } from "react-force-graph-2d";
import graphData from "@/assets/processedGraphData.json" with { type: "json" };
import type { Node } from "@/assets/types";
import createGravity from "@/utils/createGravity";
import fitGraph from "@/utils/fitGraph";
import isLit from "@/utils/graphNeighbors";
import { paintNode, paintPointerArea } from "@/utils/paintNode";
import useGraphThemeColors from "@/utils/useGraphThemeColors";
import useGraphDimensions from "@/utils/useGraphDimensions";

// force-graph replaces a link's endpoint ids with the node objects.
function endpointId(endpoint: unknown): number {
  return Number(
    typeof endpoint === "object" && endpoint !== null
      ? (endpoint as Node).id
      : endpoint,
  );
}

export default function Graph({
  hovered,
  focused,
  setHovered,
  setOverGraph,
  setPopup,
  toggleTag,
  clearTag,
}: {
  // The node under the pointer or keyboard focus, or -1.
  hovered: number;
  // What to highlight: hovered, or else the pinned technology.
  focused: number;
  setHovered: (value: number) => void;
  setOverGraph: (value: boolean) => void;
  setPopup: (popupId: number) => void;
  toggleTag: (id: number) => void;
  clearTag: () => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fgRef = useRef<ForceGraphMethods<Node> | undefined>(undefined);
  const wasDragged = useRef(false);
  const themeColors = useGraphThemeColors();
  const { width, height } = useGraphDimensions(containerRef);

  const fit = useCallback(() => {
    const graph = fgRef.current;
    if (!graph || !width || !height) return;
    const { x, y, zoom } = fitGraph(graphData.nodes, width, height);
    graph.centerAt(x, y);
    graph.zoom(zoom);
  }, [width, height]);

  useEffect(() => {
    const graph = fgRef.current;
    graph?.d3Force("gravity", createGravity(0.08));
    graph?.d3Force("charge")?.strength(-90);
  }, []);

  useEffect(fit, [fit]);

  useEffect(() => {
    const canvas = containerRef.current?.querySelector("canvas");
    if (canvas) canvas.style.cursor = hovered !== -1 ? "pointer" : "default";
  }, [hovered]);

  const touchesFocus = (link: { source?: unknown; target?: unknown }) =>
    focused !== -1 &&
    (endpointId(link.source) === focused ||
      endpointId(link.target) === focused);

  return (
    // The pointer may already be inside this container at mount, when no
    // mouseenter fires, so movement reports containment too.
    <div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden"
      onMouseEnter={() => setOverGraph(true)}
      onMouseMove={() => setOverGraph(true)}
      onMouseLeave={() => setOverGraph(false)}
    >
      <ForceGraph2d<Node>
        ref={fgRef}
        graphData={graphData as { nodes: Node[]; links: object[] }}
        onNodeHover={(node) => setHovered(node ? Number(node.id) : -1)}
        onNodeClick={(node) => {
          if (node.kind === "tag") {
            toggleTag(Number(node.id));
            return;
          }
          setHovered(-1);
          setPopup(Number(node.id));
        }}
        onBackgroundClick={clearTag}
        // Labels are painted under the nodes, so no hover tooltip.
        nodeLabel=""
        nodeCanvasObject={(node, ctx, scale) =>
          paintNode(node, ctx, scale, themeColors, {
            focused: focused === Number(node.id),
            lit: isLit(focused, Number(node.id)),
          })
        }
        nodePointerAreaPaint={paintPointerArea}
        linkColor={(link) =>
          touchesFocus(link)
            ? themeColors.accent
            : focused === -1
              ? themeColors.link
              : themeColors.border
        }
        // Keep the settling layout framed until someone rearranges it.
        onEngineTick={() => {
          if (!wasDragged.current) fit();
        }}
        onNodeDrag={() => {
          wasDragged.current = true;
        }}
        width={width}
        height={height}
        enableZoomInteraction={false}
        enablePanInteraction={false}
      />
    </div>
  );
}
