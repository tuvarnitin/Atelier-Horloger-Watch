import { useSyncExternalStore } from "react";

/**
 * Tiny external store for the DISCRETE UI state that React needs to see
 * (active chapter, mode, loading). High-frequency values live in sceneState.ts.
 *
 *  mode "pending" -> capability checks not finished (server render / first paint)
 *  mode "full"    -> WebGL available, motion allowed: pinned scroll experience
 *  mode "static"  -> reduced motion, no WebGL, or a render error: poster + static content
 */
export type ExperienceMode = "pending" | "full" | "static";

export interface UiState {
  mode: ExperienceMode;
  /** -1 assembled, 0..N-1 chapter, N overview. */
  active: number;
  introDone: boolean;
  modelReady: boolean;
  /** Whether the fixed canvas is currently on screen and rendering. */
  canvasActive: boolean;
  /** Short reason shown in static mode ("reduced-motion" | "no-webgl" | "error"). */
  staticReason: string | null;
}

const initial: UiState = {
  mode: "pending",
  active: -1,
  introDone: false,
  modelReady: false,
  canvasActive: true,
  staticReason: null,
};

let state: UiState = initial;
const listeners = new Set<() => void>();

export const getUi = (): UiState => state;

export function setUi(patch: Partial<UiState>): void {
  let changed = false;
  for (const k of Object.keys(patch) as (keyof UiState)[]) {
    if (state[k] !== patch[k]) {
      changed = true;
      break;
    }
  }
  if (!changed) return;
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export function subscribeUi(l: () => void): () => void {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function useUi(): UiState {
  return useSyncExternalStore(subscribeUi, getUi, () => initial);
}
