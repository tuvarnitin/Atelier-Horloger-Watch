"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { setUi, useUi } from "@/lib/watch/uiStore";
import { CanvasBoundary } from "./CanvasBoundary";
import { WatchScene } from "./WatchScene";

/**
 * One fixed, full-viewport canvas shared by hero, anatomy, movement and final
 * reveal. Editorial sections that do not need it sit on opaque backgrounds
 * above it and the render loop is paused (see uiStore.canvasActive).
 */
export default function WatchCanvas() {
  const { modelReady, canvasActive } = useUi();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-[1400ms] ease-luxe"
      style={{ opacity: modelReady ? 1 : 0, visibility: canvasActive ? "visible" : "hidden" }}
    >
      <CanvasBoundary>
        <Canvas
          dpr={[1, 1.75]}
          camera={{ fov: 30, near: 0.05, far: 200, position: [0, 0, 12] }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
              setUi({ mode: "static", staticReason: "error" });
            });
          }}
        >
          <Suspense fallback={null}>
            <WatchScene />
          </Suspense>
        </Canvas>
      </CanvasBoundary>
    </div>
  );
}
