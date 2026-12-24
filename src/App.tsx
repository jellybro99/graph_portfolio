import { useCallback, useMemo, useState } from "react";
import projects from "@/assets/processedProjects.json";
import graphData from "@/assets/processedGraphData.json";
import type { Node } from "@/assets/types";
import Graph from "@/components/Graph";
import InfoHeader from "@/components/InfoHeader";
import ProjectList from "@/components/ProjectList";
import TagList from "@/components/TagList";
import ProjectCard from "@/components/ProjectCard";
import Popup from "@/components/Popup";
import AboutPage from "@/components/AboutPage";
import useApplyDarkModeClass from "@/utils/useApplyDarkModeClass";
import resolveHovered from "@/utils/resolveHovered";
import isLit from "@/utils/graphNeighbors";

const tags = (graphData.nodes as Node[]).filter((node) => node.kind === "tag");

export default function App() {
  const [graphHover, setGraphHover] = useState<number>(-1);
  const [listHover, setListHover] = useState<number>(-1);
  const [overGraph, setOverGraph] = useState(false);
  const [overList, setOverList] = useState(false);
  const [focusHover, setFocusHover] = useState<number>(-1);
  const [pinnedTag, setPinnedTag] = useState<number>(-1);
  const [popupId, setPopupId] = useState<number>(-1);
  useApplyDarkModeClass();

  const hovered = resolveHovered(
    overGraph,
    graphHover,
    overList,
    listHover,
    focusHover,
  );
  const focused = hovered !== -1 ? hovered : pinnedTag;
  const isTagFocused = tags.some((tag) => tag.id === focused);

  const popupProject = projects.find((project) => project.id === popupId);

  // Hover re-renders App many times a second; stable handlers and popup content
  // keep those renders from spreading to children that don't use hover.
  const openPopup = useCallback((nodeId: number) => setPopupId(nodeId), []);
  const closePopup = useCallback(() => setPopupId(-1), []);
  const clearTag = useCallback(() => setPinnedTag(-1), []);
  const popupContent = useMemo(
    () => (popupProject ? <ProjectCard project={popupProject} /> : null),
    [popupProject],
  );

  const toggleTag = (id: number) => {
    if (pinnedTag !== id) {
      setPinnedTag(id);
      return;
    }
    // Drop the hover too: the pointer is still on the tag, and on touch screens
    // it stays "there" until the next tap, so unpinning would show no change.
    setPinnedTag(-1);
    setGraphHover(-1);
    setListHover(-1);
  };

  return (
    <div className="min-h-screen w-full min-w-80 p-4 overflow-hidden bg-(--color-background) text-(--color-text)">
      <div className="flex justify-center">
        <div className="min-h-[100dvh] max-w-5xl w-full flex flex-col gap-6 md:flex-row md:gap-8">
          <div className="flex flex-col gap-6 md:w-64 md:shrink-0">
            <header>
              <InfoHeader />
            </header>
            <ProjectList
              focused={focused}
              isDimmed={(id) => isTagFocused && !isLit(focused, id)}
              setHovered={setListHover}
              setOverList={setOverList}
              projects={projects}
              setPopup={openPopup}
              setFocusHover={setFocusHover}
            />
            <TagList
              tags={tags}
              focused={focused}
              pinned={pinnedTag}
              toggleTag={toggleTag}
              setHovered={setListHover}
              setOverList={setOverList}
              setFocusHover={setFocusHover}
            />
          </div>
          {/* The graph is absolutely positioned inside, so its canvas can't hold
            this box open when the window shrinks. */}
          <div className="relative grow min-w-0 min-h-120 md:min-h-0 md:max-h-[calc(100dvh-2rem)]">
            <Graph
              hovered={hovered}
              focused={focused}
              setHovered={setGraphHover}
              setOverGraph={setOverGraph}
              setPopup={openPopup}
              toggleTag={toggleTag}
              clearTag={clearTag}
            />
          </div>
        </div>
      </div>

      <div className="min-h-screen flex flex-col items-center">
        <div className="max-w-5xl w-full min-h-full">
          <AboutPage />
        </div>
      </div>

      <Popup
        isOpen={popupId != -1}
        close={closePopup}
        title={popupProject?.title}
      >
        {popupContent}
      </Popup>
    </div>
  );
}
