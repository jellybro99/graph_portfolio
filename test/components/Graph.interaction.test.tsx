import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, cleanup, act } from "@testing-library/react";
import type { ForceGraphProps } from "react-force-graph-2d";
import Graph from "../../src/components/Graph";

// As in Graph.test.tsx: force-graph is mocked, never Graph itself, and the
// props Graph hands it are captured.
const forceGraph = vi.hoisted(() => ({
  props: undefined as ForceGraphProps | undefined,
}));

vi.mock("react-force-graph-2d", async () => {
  const { createElement } = await import("react");

  return {
    default: (props: ForceGraphProps) => {
      forceGraph.props = props;
      return createElement("canvas");
    },
  };
});

type ResizeCallback = (entries: ResizeObserverEntry[]) => void;

const resizeObservers: ResizeCallback[] = [];

beforeEach(() => {
  resizeObservers.length = 0;

  // jsdom has neither ResizeObserver nor layout. The class below records the
  // callback Graph's mount effect registers, so the test can hand it the
  // content rect a real observer would report for the container.
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: ResizeCallback) {
        resizeObservers.push(callback);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function capturedProps(): ForceGraphProps {
  if (!forceGraph.props) throw new Error("Graph did not render force-graph");
  return forceGraph.props;
}

function renderGraph() {
  const setPopup = vi.fn();
  const setHovered = vi.fn();
  const setOverGraph = vi.fn();
  const toggleTag = vi.fn();
  const clearTag = vi.fn();

  render(
    <Graph
      hovered={-1}
      focused={-1}
      setHovered={setHovered}
      setOverGraph={setOverGraph}
      setPopup={setPopup}
      toggleTag={toggleTag}
      clearTag={clearTag}
    />,
  );

  return { setPopup, setHovered, setOverGraph, toggleTag, clearTag };
}

function measure(width: number, height: number) {
  const observer = resizeObservers.at(-1);
  if (!observer) throw new Error("Graph registered no ResizeObserver");

  act(() => {
    observer([
      { contentRect: { width, height } } as unknown as ResizeObserverEntry,
    ]);
  });
}

describe("Graph interaction", () => {
  it("reports the clicked node's id to setPopup as a number", () => {
    const { setPopup, setHovered } = renderGraph();

    // force-graph's NodeObject ids are typed string | number, and the route to
    // a project is a numeric id lookup over App's projects.
    act(() => {
      capturedProps().onNodeClick?.(
        { id: "12", name: "Twelve" },
        new MouseEvent("click"),
      );
    });

    expect(setPopup).toHaveBeenCalledWith(12);
    expect(setHovered).toHaveBeenCalledWith(-1);
  });

  it("toggles a clicked technology instead of opening a popup", () => {
    const { setPopup, toggleTag } = renderGraph();

    act(() => {
      capturedProps().onNodeClick?.(
        { id: 10, name: "react", kind: "tag" },
        new MouseEvent("click"),
      );
    });

    expect(toggleTag).toHaveBeenCalledWith(10);
    expect(setPopup).not.toHaveBeenCalled();
  });

  it("clears the pinned technology when the background is clicked", () => {
    const { clearTag } = renderGraph();

    act(() => capturedProps().onBackgroundClick?.(new MouseEvent("click")));

    expect(clearTag).toHaveBeenCalledOnce();
  });

  it("passes the container size the ResizeObserver reports to force-graph", () => {
    renderGraph();

    expect(capturedProps().width).toBe(0);
    expect(capturedProps().height).toBe(0);

    measure(800, 600);

    expect(capturedProps().width).toBe(800);
    expect(capturedProps().height).toBe(600);
  });
});
