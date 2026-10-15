"use client";

import { useEffect, useRef, useState } from "react";
import { scene } from "@/lib/watch/sceneState";
import { getUi } from "@/lib/watch/uiStore";

/**
 * Diagnostic overlay. Enable by adding ?debug to the URL (e.g. http://localhost:3000/?debug).
 * Shows the live values that drive the 3D scene so a misbehaving scroll step can be located:
 * if "scroll" changes but "stage"/"cam"/"explode" do not, the timelines are not attached;
 * if those change but the watch does not move, the problem is in the 3D layer.
 */
export function DebugHud() {
  const [enabled, setEnabled] = useState(false);
  const ref = useRef<HTMLPreElement>(null);

  useEffect(() => {
    setEnabled(new URLSearchParams(window.location.search).has("debug"));
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    let frames = 0;
    let fps = 0;
    let t0 = performance.now();
    const tick = (now: number) => {
      frames++;
      if (now - t0 >= 500) {
        fps = Math.round((frames * 1000) / (now - t0));
        frames = 0;
        t0 = now;
      }
      const ui = getUi();
      const f = (n: number) => n.toFixed(2);
      if (ref.current) {
        ref.current.textContent = [
          `mode      ${ui.mode}${ui.staticReason ? " (" + ui.staticReason + ")" : ""}`,
          `model     ${ui.modelReady ? "ready" : "loading"}   canvas ${ui.canvasActive ? "on" : "off"}   ~${fps} fps (page)`,
          `scroll    ${Math.round(window.scrollY)}px`,
          `active    ${ui.active}   (-1 assembled, 0-16 chapter, 17 overview)`,
          `stage     ${f(scene.stage)}   cam ${f(scene.cam)}   overview ${f(scene.overview)}`,
          `movement  ${f(scene.movement)}   reassemble ${f(scene.reassemble)}`,
          `explode   ${scene.explode.map((v) => f(v)).join(" ")}`,
        ].join("\n");
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [enabled]);

  if (!enabled) return null;
  return (
    <pre
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed bottom-2 right-2 z-[90] max-w-[92vw] overflow-hidden whitespace-pre-wrap bg-black/80 p-3 font-mono text-[10px] leading-snug text-green-300"
    />
  );
}
