import type { CameraKeyframe, Vec3 } from "@/types/watch";
import {
  CHAPTER_COUNT,
  CHAPTER_LAYOUT,
  KF_ASSEMBLED,
  KF_FINAL,
  KF_HERO,
  KF_MOVEMENT,
  KF_OVERVIEW,
} from "./animationConfig";
import { easeInOut, lerp, smoothstep } from "./math";
import { reassemblyAmount } from "./schedule";
import type { SceneState } from "./sceneState";

/** Effective explode amount for chapter i (disassembly progress x reassembly). */
export function effectiveExplode(s: SceneState, i: number): number {
  return s.explode[i] * (1 - reassemblyAmount(s.reassemble, i));
}

/** Bracelet opacity: fades out into the anatomy stage and back in on reassembly. */
export function braceletAlpha(s: SceneState): number {
  const out = 1 - smoothstep(0.55, 0.95, s.stage);
  const back = smoothstep(0.82, 1.0, s.reassemble);
  return Math.max(out, back);
}

/** Blend weights for the pose quaternion chain. */
export function poseWeights(s: SceneState): { stage: number; final: number } {
  return { stage: easeInOut(s.stage), final: smoothstep(0.55, 1.0, s.reassemble) };
}

function lerpVec(a: Vec3, b: Vec3, t: number): Vec3 {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

export function lerpKeyframe(a: CameraKeyframe, b: CameraKeyframe, t: number): CameraKeyframe {
  return {
    focus: lerpVec(a.focus, b.focus, t),
    // geometric blend so zooming feels even at any scale
    frameWidth: Math.exp(lerp(Math.log(a.frameWidth), Math.log(b.frameWidth), t)),
    nx: lerp(a.nx, b.nx, t),
  };
}

/** Keyframe for a float camera step: -1 = assembled, k = chapter k. */
export function chapterKeyframe(cam: number): CameraKeyframe {
  const clamped = Math.max(-1, Math.min(CHAPTER_COUNT - 1, cam));
  const lo = Math.floor(clamped);
  const hi = Math.min(CHAPTER_COUNT - 1, lo + 1);
  const frac = clamped - lo;
  const kf = (idx: number): CameraKeyframe => {
    if (idx < 0) return KF_ASSEMBLED;
    const c = CHAPTER_LAYOUT[idx];
    return { focus: c.focus, frameWidth: c.frameWidth, nx: KF_ASSEMBLED.nx };
  };
  return lerpKeyframe(kf(lo), kf(hi), easeInOut(frac));
}

/**
 * The whole camera as one deterministic chain:
 *   hero -> (stage) -> chapter camera -> (overview) -> overview
 *        -> (movement) -> movement close-up -> (reassemble) -> final
 */
export function deriveCamera(s: SceneState): CameraKeyframe {
  let k = lerpKeyframe(KF_HERO, chapterKeyframe(s.cam), easeInOut(s.stage));
  k = lerpKeyframe(k, KF_OVERVIEW, easeInOut(s.overview));
  k = lerpKeyframe(k, KF_MOVEMENT, easeInOut(s.movement));
  k = lerpKeyframe(k, KF_FINAL, easeInOut(s.reassemble));
  return k;
}
