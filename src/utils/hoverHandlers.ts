import type { FocusEvent } from "react";

export interface HoverSetters {
  setHovered: (value: number) => void;
  setFocusHover: (value: number) => void;
}

// Shared by every control that stands for a graph node.
export default function hoverHandlers(
  id: number,
  { setHovered, setFocusHover }: HoverSetters,
) {
  return {
    onMouseEnter: () => setHovered(id),
    onMouseLeave: () => setHovered(-1),
    // Keyboard focus only: closing a popup hands focus back to its row, which
    // after a tap would leave the row highlighted.
    onFocus: (event: FocusEvent<HTMLElement>) => {
      if (event.currentTarget.matches(":focus-visible")) setFocusHover(id);
    },
    onBlur: () => setFocusHover(-1),
  };
}
