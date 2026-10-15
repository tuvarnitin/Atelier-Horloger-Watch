import type Lenis from "lenis";

/**
 * Inertia ("smooth") scrolling via Lenis, driven by GSAP's ticker so that
 * ScrollTrigger and every pinned timeline read the same scroll position.
 *
 *  - Wheel / trackpad input is smoothed. Touch keeps native momentum scrolling.
 *  - Disabled entirely for users who prefer reduced motion.
 *  - All programmatic scrolling in the app goes through scrollToY() so buttons,
 *    nav links and chapter jumps animate through Lenis instead of fighting it.
 */

let lenis: Lenis | null = null;
let paused = false;

const reducedMotion = (): boolean =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Freeze scrolling (used while the intro is on screen). Safe to call before Lenis exists. */
export function pauseSmoothScroll(): void {
  paused = true;
  lenis?.stop();
}

export function resumeSmoothScroll(): void {
  paused = false;
  lenis?.start();
}

/** Scroll to an absolute Y position, smoothly unless reduced motion is requested. */
export function scrollToY(y: number): void {
  const target = Math.max(0, Math.round(y));
  if (reducedMotion()) {
    window.scrollTo({ top: target, behavior: "auto" });
    return;
  }
  if (lenis) {
    const distance = Math.abs(target - lenis.scroll);
    // Short hops feel quick, long jumps (e.g. Skip across the anatomy) take a little longer.
    const duration = Math.min(2.4, Math.max(0.8, 0.6 + distance / 3500));
    lenis.scrollTo(target, { duration, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
  } else {
    window.scrollTo({ top: target, behavior: "smooth" });
  }
}

/** Create the Lenis instance and hook it to GSAP + ScrollTrigger. Returns a cleanup. */
export async function startSmoothScroll(): Promise<() => void> {
  if (reducedMotion() || lenis) return () => undefined;

  const [{ default: LenisCtor }, { default: gsap }, { ScrollTrigger }] = await Promise.all([
    import("lenis"),
    import("gsap"),
    import("gsap/ScrollTrigger"),
  ]);
  gsap.registerPlugin(ScrollTrigger);

  const instance = new LenisCtor({
    duration: 1.15,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.2,
  });
  lenis = instance;
  if (paused) instance.stop();

  // Keep ScrollTrigger in step with every Lenis scroll update...
  const onScroll = () => ScrollTrigger.update();
  instance.on("scroll", onScroll);
  // ...and let GSAP's ticker be the only animation loop.
  const tick = (time: number) => instance.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  return () => {
    gsap.ticker.remove(tick);
    gsap.ticker.lagSmoothing(500, 33); // GSAP defaults
    instance.off("scroll", onScroll);
    instance.destroy();
    if (lenis === instance) lenis = null;
  };
}
