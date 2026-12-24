import type { Project } from "@/assets/types";
import hoverHandlers, { type HoverSetters } from "@/utils/hoverHandlers";

export default function ProjectList({
  focused,
  isDimmed,
  setOverList,
  projects,
  setPopup,
  ...setters
}: {
  focused: number;
  isDimmed: (id: number) => boolean;
  setOverList: (value: boolean) => void;
  projects: Project[];
  setPopup: (nodeId: number) => void;
} & HoverSetters) {
  return (
    <ul
      className="border-t border-(--color-border) text-(--color-text-muted)"
      onMouseEnter={() => setOverList(true)}
      onMouseLeave={() => setOverList(false)}
    >
      {projects.map((project) => (
        <li key={project.id} className="border-b border-(--color-border)">
          {/* A real button: focusable, and Enter/Space activate it without
              the page scrolling. w-full and text-left keep the full-row
              target and alignment. */}
          <button
            type="button"
            className={
              "w-full py-1.5 text-left cursor-pointer" +
              (focused === project.id ? " text-(--color-accent)" : "") +
              (isDimmed(project.id) ? " opacity-40" : "")
            }
            onClick={() => setPopup(project.id)}
            {...hoverHandlers(project.id, setters)}
          >
            {project.title}
          </button>
        </li>
      ))}
    </ul>
  );
}
