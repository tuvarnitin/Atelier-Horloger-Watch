import { scrollToY } from "@/lib/animations/smoothScroll";

/**
 * Imperative navigation handles, registered by the timeline builder.
 *
 * Manual controls NEVER animate the 3D scene directly. They only move the page
 * scroll position, and the scroll position drives every timeline. That keeps a
 * single source of truth: scroll and buttons can never fight each other.
 */
export interface ExperienceControls {
  /** step: -1 assembled, 0..N-1 chapter, N overview */
  goToStep: (step: number) => void;
  /** Scroll to the end of the final reassembly. */
  goToReassembled: () => void;
  /** Scroll to a section by id (handles pinned sections). */
  goToSection: (id: string) => void;
}

export const controls: { current: ExperienceControls | null } = { current: null };

/** Safe fallback when no timelines exist (static mode, before mount). */
export function scrollToSectionFallback(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  scrollToY(el.getBoundingClientRect().top + window.scrollY);
}

export function goToSection(id: string): void {
  if (controls.current) controls.current.goToSection(id);
  else scrollToSectionFallback(id);
}
