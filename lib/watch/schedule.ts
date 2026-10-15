import { CHAPTER_COUNT, REASSEMBLY_WINDOW, SCHEDULE } from "./animationConfig";
import { clamp01, easeInOut } from "./math";

/** Start time of chapter k on the anatomy timeline. */
export const chapterStart = (k: number): number => SCHEDULE.intro + k * SCHEDULE.unit;

/** Time at which chapter k has finished moving. */
export const chapterMoveEnd = (k: number): number =>
  chapterStart(k) + SCHEDULE.unit * SCHEDULE.moveFraction;

export const overviewStart: number = SCHEDULE.intro + CHAPTER_COUNT * SCHEDULE.unit;
export const overviewMoveEnd: number = overviewStart + SCHEDULE.overview * 0.6;
export const ANATOMY_TOTAL: number = overviewStart + SCHEDULE.overview;

/**
 * Which step is active at timeline time t.
 *  -1            assembled / settle hold
 *  0..N-1        chapter index
 *  N             exploded overview
 */
export function activeIndexAt(t: number): number {
  if (t >= overviewStart - 0.001) return CHAPTER_COUNT;
  if (t < chapterStart(0) - 0.001) return -1;
  const k = Math.floor((t - SCHEDULE.intro + 1e-6) / SCHEDULE.unit);
  return Math.max(0, Math.min(CHAPTER_COUNT - 1, k));
}

/** Timeline time to land on when jumping to a step (-1, 0..N-1, N). */
export function restTimeFor(step: number): number {
  if (step < 0) return SCHEDULE.intro * 0.5;
  if (step >= CHAPTER_COUNT) return overviewMoveEnd + 0.05;
  return chapterMoveEnd(step) + 0.03;
}

/**
 * Per-chapter reassembly progress. The LAST chapter to leave the stack returns
 * FIRST, so the watch rebuilds in the reverse of its disassembly order.
 * r is overall reassembly progress 0..1; i is the chapter index.
 */
export function reassemblyAmount(r: number, i: number): number {
  const n = CHAPTER_COUNT;
  const start = (1 - REASSEMBLY_WINDOW) * ((n - 1 - i) / Math.max(1, n - 1));
  return easeInOut(clamp01((r - start) / REASSEMBLY_WINDOW));
}
