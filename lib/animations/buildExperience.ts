import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  CHAPTER_COUNT,
  FINAL_SCROLL_VH,
  SCHEDULE,
  SCROLL_VH_PER_UNIT,
} from "@/lib/watch/animationConfig";
import { scrollToY } from "@/lib/animations/smoothScroll";
import { controls } from "@/lib/watch/controls";
import {
  ANATOMY_TOTAL,
  activeIndexAt,
  chapterStart,
  overviewStart,
  restTimeFor,
} from "@/lib/watch/schedule";
import { resetScene, scene } from "@/lib/watch/sceneState";
import { getUi, setUi, subscribeUi } from "@/lib/watch/uiStore";

/**
 * Builds every ScrollTrigger / timeline for the experience.
 *
 * Page order (ScrollTriggers are created in this order on purpose, because
 * pinned sections change the layout of everything after them):
 *   #hero      scrubs scene.stage 0 -> 1 (hero pose -> anatomy pose)
 *   #anatomy   pinned; scrubs the disassembly timeline
 *   #movement  scrubs scene.movement 0 -> 1 -> 0 (camera push toward the movement stack)
 *   (canvas visibility range 1)
 *   #final     pinned; scrubs scene.reassemble 0 -> 1
 *   (canvas visibility range 2)
 *
 * Returns a cleanup function that reverts everything.
 */
/**
 * ScrollTrigger scrub smoothing. Lenis already eases the scroll itself, so a small
 * value is enough; a larger one would stack two smoothing layers and feel laggy.
 */
const SCRUB = 0.3;

export function buildExperience(): () => void {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  const mm = gsap.matchMedia();

  mm.add({ desktop: "(min-width: 768px)", mobile: "(max-width: 767px)" }, (ctx) => {
    const isMobile = Boolean((ctx.conditions as { mobile?: boolean } | undefined)?.mobile);
    const vhPerUnit = isMobile ? SCROLL_VH_PER_UNIT.mobile : SCROLL_VH_PER_UNIT.desktop;
    const finalVh = isMobile ? FINAL_SCROLL_VH.mobile : FINAL_SCROLL_VH.desktop;
    const vhToPx = (vh: number) => Math.round((window.innerHeight * vh) / 100);

    resetScene();
    setUi({ active: -1 });

    /* ------------------------------------------------------------------ */
    /*  1. Hero -> anatomy stage                                           */
    /* ------------------------------------------------------------------ */
    gsap.fromTo(
      scene,
      { stage: 0 },
      {
        stage: 1,
        ease: "none",
        immediateRender: false,
        scrollTrigger: {
          id: "hero-stage",
          trigger: "#hero",
          start: "top top",
          end: "bottom top",
          scrub: SCRUB,
        },
      },
    );

    /* ------------------------------------------------------------------ */
    /*  2. Anatomy: pinned disassembly timeline                            */
    /* ------------------------------------------------------------------ */
    // GSAP treats an ARRAY target as many targets, so every chapter gets its own
    // proxy object and writes into scene.explode[k] on update.
    const proxies = Array.from({ length: CHAPTER_COUNT }, () => ({ v: 0 }));

    const anatomy = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        id: "anatomy",
        trigger: "#anatomy",
        start: "top top",
        end: () => `+=${vhToPx(ANATOMY_TOTAL * vhPerUnit)}`,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        scrub: SCRUB,
        invalidateOnRefresh: true,
      },
    });

    const moveDuration = SCHEDULE.unit * SCHEDULE.moveFraction;

    for (let k = 0; k < CHAPTER_COUNT; k++) {
      const start = chapterStart(k);
      // Part leaves the stack (the case, k = last, is the datum and has zero offset).
      anatomy.fromTo(
        proxies[k],
        { v: 0 },
        {
          v: 1,
          duration: moveDuration,
          ease: "power2.inOut",
          immediateRender: false,
          onUpdate: () => {
            scene.explode[k] = proxies[k].v;
          },
        },
        start,
      );
      // Camera travels to the chapter while the part moves.
      anatomy.fromTo(
        scene,
        { cam: k - 1 },
        { cam: k, duration: moveDuration, ease: "none", immediateRender: false },
        start,
      );
    }

    anatomy.fromTo(
      scene,
      { overview: 0 },
      { overview: 1, duration: SCHEDULE.overview * 0.6, ease: "none", immediateRender: false },
      overviewStart,
    );
    // Make the timeline exactly ANATOMY_TOTAL long (includes the final hold).
    anatomy.set({}, {}, ANATOMY_TOTAL);

    const syncActive = () => {
      const a = activeIndexAt(anatomy.time());
      if (scene.active !== a) scene.active = a;
      setUi({ active: a });
    };
    anatomy.eventCallback("onUpdate", syncActive);
    syncActive();

    const anatomyST = anatomy.scrollTrigger as ScrollTrigger;

    /* ------------------------------------------------------------------ */
    /*  3. Movement: camera push toward the back-side stack and out again   */
    /* ------------------------------------------------------------------ */
    gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        id: "movement",
        trigger: "#movement",
        start: "top 80%",
        end: "bottom 20%",
        scrub: SCRUB,
      },
    })
      .fromTo(scene, { movement: 0 }, { movement: 1, duration: 0.35, immediateRender: false })
      .fromTo(scene, { movement: 1 }, { movement: 1, duration: 0.3, immediateRender: false })
      .fromTo(scene, { movement: 1 }, { movement: 0, duration: 0.35, immediateRender: false });

    /* ------------------------------------------------------------------ */
    /*  Canvas visibility range 1: hero -> top of #craft                   */
    /* ------------------------------------------------------------------ */
    let rangeOne = true;
    let rangeTwo = false;
    const syncCanvas = () => setUi({ canvasActive: rangeOne || rangeTwo });

    ScrollTrigger.create({
      id: "canvas-range-1",
      trigger: "#hero",
      start: 0,
      endTrigger: "#craft",
      end: "top top",
      onToggle: (self) => {
        rangeOne = self.isActive;
        syncCanvas();
      },
    });

    /* ------------------------------------------------------------------ */
    /*  4. Final reveal: pinned reassembly                                  */
    /* ------------------------------------------------------------------ */
    gsap.set("#final-copy", { autoAlpha: 0, y: 24 });

    const final = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        id: "final",
        trigger: "#final",
        start: "top top",
        end: () => `+=${vhToPx(finalVh)}`,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        scrub: SCRUB,
        invalidateOnRefresh: true,
      },
    });
    final
      .fromTo(scene, { reassemble: 0 }, { reassemble: 1, duration: 0.75, immediateRender: false })
      .fromTo(
        "#final-copy",
        { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out", immediateRender: false },
        0.75,
      );
    const finalST = final.scrollTrigger as ScrollTrigger;

    /* ------------------------------------------------------------------ */
    /*  Canvas visibility range 2: arriving at #final -> footer             */
    /* ------------------------------------------------------------------ */
    ScrollTrigger.create({
      id: "canvas-range-2",
      trigger: "#final",
      start: "top bottom",
      endTrigger: "#site-footer",
      end: "top top",
      onToggle: (self) => {
        rangeTwo = self.isActive;
        syncCanvas();
      },
    });

    /* ------------------------------------------------------------------ */
    /*  Navigation: scroll position is the single source of truth           */
    /* ------------------------------------------------------------------ */
    const scrollTo = (y: number) => scrollToY(y);

    const yForAnatomyTime = (t: number) =>
      anatomyST.start + (t / ANATOMY_TOTAL) * (anatomyST.end - anatomyST.start);

    controls.current = {
      goToStep: (step) => scrollTo(yForAnatomyTime(restTimeFor(step))),
      goToReassembled: () => scrollTo(finalST.end),
      goToSection: (id) => {
        if (id === "anatomy") return scrollTo(anatomyST.start);
        if (id === "final") return scrollTo(finalST.start);
        const el = document.getElementById(id);
        if (el) scrollTo(el.getBoundingClientRect().top + window.scrollY);
      },
    };

    // Layout shifts (fonts, model arrival) change positions; keep triggers honest.
    // Refresh ONCE when the model becomes ready. (Refreshing on every UI change re-renders
    // the timelines, which writes UI state again -> infinite recursion / stack overflow.)
    let refreshed = getUi().modelReady;
    if (refreshed) requestAnimationFrame(() => ScrollTrigger.refresh());
    const unsub = subscribeUi(() => {
      if (!refreshed && getUi().modelReady) {
        refreshed = true;
        requestAnimationFrame(() => ScrollTrigger.refresh());
      }
    });
    if (document.fonts?.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());

    return () => {
      unsub();
      controls.current = null;
      resetScene();
      gsap.set("#final-copy", { clearProps: "all" });
    };
  });

  return () => {
    mm.revert();
    controls.current = null;
    resetScene();
    setUi({ active: -1, canvasActive: true });
  };
}
