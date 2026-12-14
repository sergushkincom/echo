import type { Ref } from "react";

/**
 * A 1px amber needle. The paper stroke is a gap, so the needle stays readable
 * when it crosses an amber match. The audio clock sets the transform.
 * prefers-reduced-motion hides the needle; the lit notes stay.
 */
export function Playhead({ y1, y2, headRef }: { y1: number; y2: number; headRef: Ref<SVGGElement | null> }) {
  return (
    <g ref={headRef} className="playhead" visibility="hidden" aria-hidden="true">
      <line x1={0} x2={0} y1={y1} y2={y2} stroke="var(--paper)" strokeWidth={3} vectorEffect="non-scaling-stroke" />
      <line x1={0} x2={0} y1={y1} y2={y2} stroke="var(--mark)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
    </g>
  );
}

/** Move the needle in user units. Hidden while playback is stopped or still in the preroll. */
export function placePlayhead(group: SVGGElement | null, x: number, visible: boolean): void {
  if (!group) return;
  if (!visible || !Number.isFinite(x)) {
    if (group.getAttribute("visibility") !== "hidden") group.setAttribute("visibility", "hidden");
    return;
  }
  const next = `translate(${Math.round(x * 100) / 100} 0)`;
  if (group.getAttribute("transform") !== next) group.setAttribute("transform", next);
  if (group.getAttribute("visibility") !== "visible") group.setAttribute("visibility", "visible");
}
