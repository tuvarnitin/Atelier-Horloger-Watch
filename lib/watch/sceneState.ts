import { CHAPTER_COUNT } from "./animationConfig";

/**
 * Mutable scene state. GSAP tweens these numbers (outside React); the R3F render
 * loop reads them every frame. Keeping them out of React state avoids re-renders
 * while scrolling.
 *
 * Camera / pose are a pure function of these channels (see derive.ts), so the
 * result is deterministic for any scroll position and fully reversible.
 */
export interface SceneState {
  /** Hero -> anatomy stage transition, 0..1. */
  stage: number;
  /** Raw explode amount per chapter, 0..1 (before reassembly is applied). */
  explode: number[];
  /** Camera focus step as a float: -1 = assembled, 0..N-1 = chapter. */
  cam: number;
  /** Blend to the whole-row overview camera, 0..1. */
  overview: number;
  /** Blend toward the movement close-up camera, 0..1. */
  movement: number;
  /** Final reassembly progress, 0..1. */
  reassemble: number;
  /** Active step: -1, 0..N-1, or N (overview). Written by the timeline. */
  active: number;
  pointer: { x: number; y: number };
  mobile: boolean;
  /** Whether the canvas should be rendering at all. */
  visible: boolean;
  /** Screen-space annotation anchor written by the scene each frame. */
  anchor: { x: number; y: number; opacity: number };
}

export const scene: SceneState = {
  stage: 0,
  explode: new Array<number>(CHAPTER_COUNT).fill(0),
  cam: -1,
  overview: 0,
  movement: 0,
  reassemble: 0,
  active: -1,
  pointer: { x: 0, y: 0 },
  mobile: false,
  visible: true,
  anchor: { x: 0, y: 0, opacity: 0 },
};

export function resetScene(): void {
  scene.stage = 0;
  scene.explode.fill(0);
  scene.cam = -1;
  scene.overview = 0;
  scene.movement = 0;
  scene.reassemble = 0;
  scene.active = -1;
  scene.anchor.opacity = 0;
}
