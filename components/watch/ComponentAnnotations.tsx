"use client";

import { useEffect, useRef } from "react";
import { chapters } from "@/data/components";
import { CHAPTER_COUNT } from "@/lib/watch/animationConfig";
import { scene } from "@/lib/watch/sceneState";
import { useUi } from "@/lib/watch/uiStore";

/**
 * SVG leader line + label that follows the active component.
 * Positions come from the render loop (scene.anchor, in screen pixels) and are
 * written straight to the DOM, so scrolling causes no React re-renders.
 */
export function ComponentAnnotations() {
  const { active, canvasActive } = useUi();
  const groupRef = useRef<SVGGElement>(null);
  const lineRef = useRef<SVGLineElement>(null);
  const labelRef = useRef<SVGGElement>(null);

  useEffect(() => {
    if (!canvasActive) return;
    let raf = 0;
    let lastKey = "";
    const tick = () => {
      const g = groupRef.current;
      const line = lineRef.current;
      const label = labelRef.current;
      if (g && line && label) {
        const { x, y, opacity } = scene.anchor;
        const key = `${x.toFixed(1)}|${y.toFixed(1)}|${opacity.toFixed(3)}`;
        if (key !== lastKey) {
          lastKey = key;
          if (opacity < 0.01) {
            g.style.display = "none";
          } else {
            const up = y > 150;
            g.style.display = "";
            g.style.opacity = opacity.toFixed(3);
            g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
            line.setAttribute("y2", up ? "-62" : "62");
            label.setAttribute("transform", `translate(0 ${up ? -76 : 92})`);
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [canvasActive]);

  const chapter = active >= 0 && active < CHAPTER_COUNT ? chapters[active] : null;

  return (
    <svg aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 h-full w-full">
      <g ref={groupRef} style={{ display: "none" }}>
        <circle r="3.5" fill="#C7A66A" />
        <circle r="9" fill="none" stroke="#C7A66A" strokeOpacity="0.45" />
        <line ref={lineRef} x1="0" y1="0" x2="0" y2="-62" stroke="#C7A66A" strokeOpacity="0.8" strokeWidth="1" />
        <g ref={labelRef}>
          {chapter && (
            <>
              <text textAnchor="middle" y="-8" fill="#C7A66A" fontSize="11" letterSpacing="2" fontFamily="var(--font-sans), sans-serif">
                {String(active + 1).padStart(2, "0")}
              </text>
              <text textAnchor="middle" y="14" fill="#F1EDE4" fontSize="20" fontFamily="var(--font-serif), Georgia, serif">
                {chapter.name}
              </text>
            </>
          )}
        </g>
      </g>
    </svg>
  );
}
