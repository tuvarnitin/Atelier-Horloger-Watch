# Atelier Horloger: scroll-controlled 3D watch disassembly

Next.js (App Router) + TypeScript + Tailwind + React Three Fiber + GSAP ScrollTrigger + Framer Motion.
Built around the supplied `atelier-horloger-watch.glb`, which is used unmodified.

> **Read this first: build status.** This project was authored in an offline sandbox. Packages could not be installed
> there, so `npm install`, `next build` and the browser behaviour have **not** been run. What *was* verified: the GLB
> structure and every offset in the explode layout (against the real geometry), the pure scroll/camera/reassembly logic
> (unit-checked in Node), and the TypeScript sources (type-checked against stubbed library types, no errors in project
> code). Expect to spend a few minutes on first-run polish (see "First run" below).

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run typecheck
npm run inspect:glb   # lists nodes, bounds, materials of public/models/*.glb
```

Requires Node 18.18+ (Node 20+ recommended). `next/font/google` downloads Cormorant Garamond and Inter at build time,
so the first build needs internet access.

## What you get

| # | Section | Behaviour |
|---|---|---|
| 01 | Intro | Skippable brand line, once per session, never under reduced motion |
| 02 | Hero | Watch in a three-quarter pose; restrained pointer parallax; poster image until the model is ready |
| 03 | Anatomy | **Pinned.** 17 chapters; parts separate **horizontally**; camera pans along the row; labelled leader line; chapter rail, previous/next/restart/skip |
| 04 | Movement | Camera drifts toward the movement stack; honest diagram of what the model does and does not contain |
| 05 | Craft | Dial and caseback close-ups taken from the model's own textures; counted facts only |
| 06 | Collection | A single reference, because only one was provided |
| 07 | Specifications | Every row tagged: measured on the model / awaiting confirmation / confirmed |
| 08 | Final reveal | **Pinned.** Reassembles in reverse order, bracelet returns, closing copy |

### How the scroll drives the scene

One fixed canvas sits behind the page. GSAP timelines (`lib/animations/buildExperience.ts`) tween plain numbers in
`lib/watch/sceneState.ts`; the R3F render loop turns those numbers into transforms every frame. Camera and pose are a
pure function of the numbers (`lib/watch/derive.ts`), so any scroll position, including a refresh mid-page, produces one
deterministic, reversible state. Parts are always placed at `original + offset x amount` from captured originals, so
nothing accumulates drift and amount 0 restores the supplied model exactly.

**Manual controls only move the scroll position.** The scroll position is the single source of truth, so buttons and
scrolling cannot fight each other. (There is deliberately no separate "pause" or "autoplay": it would be a second
controller competing with scroll.)

### Smooth scrolling

Wheel and trackpad scrolling is smoothed with [Lenis](https://github.com/darkroomengineering/lenis)
(`lib/animations/smoothScroll.ts`), driven by GSAP's ticker and synced to ScrollTrigger so the pinned timelines read the same
scroll position. Touch devices keep native momentum scrolling, and users with reduced motion get no smoothing at all.
Every programmatic scroll (nav links, Next/Previous, Skip, chapter rail) goes through `scrollToY()` so it animates through Lenis
instead of fighting it. Tuning: `duration` / `easing` in `startSmoothScroll()`; `SCRUB` in `buildExperience.ts` (kept low on purpose,
because Lenis already smooths the scroll and a high scrub would stack two smoothing layers).
Add `data-lenis-prevent` to any new inner scrollable element so it keeps native wheel scrolling.

### Fallbacks

`full` mode needs WebGL and no reduced-motion preference. Otherwise (or if the model fails to load, or the GL context is
lost) the site switches to **static** mode: poster image, no pinning, all 17 components described in a readable list.
