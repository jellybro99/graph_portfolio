import type { Node } from "@/assets/types";
import hoverHandlers, { type HoverSetters } from "@/utils/hoverHandlers";
import isLit from "@/utils/graphNeighbors";

export default function TagList({
  tags,
  focused,
  pinned,
  toggleTag,
  setOverList,
  ...setters
}: {
  tags: Node[];
  focused: number;
  pinned: number;
  toggleTag: (id: number) => void;
  setOverList: (value: boolean) => void;
} & HoverSetters) {
  return (
    <ul
      aria-label="Technologies"
      className="flex flex-wrap gap-2 text-sm text-(--color-text-muted)"
      onMouseEnter={() => setOverList(true)}
      onMouseLeave={() => setOverList(false)}
    >
      {tags.map((tag) => (
        <li key={tag.id}>
          <button
            type="button"
            aria-pressed={pinned === tag.id}
            className={
              "cursor-pointer border px-2 py-0.5 " +
              (focused === tag.id || pinned === tag.id
                ? "border-(--color-accent) text-(--color-accent)"
                : "border-(--color-border)") +
              (isLit(focused, tag.id) || pinned === tag.id ? "" : " opacity-40")
            }
            onClick={() => toggleTag(tag.id)}
            {...hoverHandlers(tag.id, setters)}
          >
            {tag.name}
          </button>
        </li>
      ))}
    </ul>
  );
}
