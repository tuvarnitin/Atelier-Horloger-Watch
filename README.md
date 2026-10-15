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

## Where to edit things

| To change | Edit |
|---|---|
| Brand, specs, status of each fact | `data/watch.ts` |
| Copy for each of the 17 chapters | `data/components.ts` |
| Explode offsets, order, framing, poses, scroll length | `lib/watch/animationConfig.ts` |
| Colours / fonts | `tailwind.config.ts`, `app/globals.css`, `app/layout.tsx` |
| Lighting / reflections | `components/watch/WatchLighting.tsx` |

### Content status system

Each fact is `verified` (you confirmed it), `model` (measured on or printed in the 3D model), `general`
(general horology, not a claim about this watch) or `placeholder`. Anything not established by the model is shown as
"Awaiting confirmation". When you have the real values, edit the row and change its status to `verified`.

Nothing is invented: no price, calibre, water resistance, jewel count, power reserve, materials beyond the engraved
"stainless steel", or manufacturing claims.

### Replacing the model

1. Drop the new GLB in `public/models/` and update `MODEL_URL` in `animationConfig.ts`.
2. Run `npm run inspect:glb path/to/new.glb`. Check the root node name (`ROOT_NODE`), that components are separate named
   groups with identity transforms, and read the bounding boxes.
3. Update `CHAPTER_LAYOUT` (node names, offsets, focus, anchor, frame width). Open the browser console in dev: the
   registry logs missing nodes, ambiguous names and model groups that no chapter claims.
4. Update `data/components.ts` to match.

## First run: things to check

- **Add `?debug` to the URL** (e.g. `http://localhost:3000/?debug`) for a live overlay of scroll position, stage, camera step, explode amounts and mode. If scroll changes but those values do not, the timelines are not attached; if they change but the watch does not move, the problem is in the 3D layer.
- **Open the dev console.** It prints `[watch] 17 chapters resolved ...` and warns about any node mismatch.
- **Framing.** Camera distances were computed, not eyeballed. If a chapter feels tight or loose, adjust that chapter's
  `frameWidth` in `animationConfig.ts`. Hero/overview/movement framing is `KF_*` in the same file.
- **Scroll length.** `SCROLL_VH_PER_UNIT` (desktop 52, mobile 38 viewport-heights per chapter) gives roughly 10 screens of
  pinned scroll on desktop. Lower it for a faster tour; the Skip button and chapter rail are always available.
- **Reflections.** The model's metals are very dark and fully metallic, so they only look right under the
  Lightformer environment. Tune `environmentIntensity` and the lightformer intensities if they read too dark or too flat.
- **Package versions.** Versions are caret-pinned (Next 15, React 19, R3F 9, drei 10, three r172, GSAP 3.13). If your
  installer resolves something incompatible, keep React/R3F/drei/three on matching majors.

## Known limitations

- Not build-tested or browser-tested (see the note at the top).
- The loading state is an indeterminate bar. The GLB is a single file, so the loader cannot report byte progress, and a
  percentage would be invented.
- On mobile the anatomy is still pinned (shorter per chapter) rather than a separate tap-through mode.
- The bracelet fades rather than exploding, because its worn-loop shape cannot share the horizontal row.
- Units are assumed to be millimetres; dimensions are shown as "model units" for that reason.
- Dimension figures are bounding-box measurements and can differ slightly from nominal design values.

See `docs/ASSET_INVENTORY.md` for the full model audit.
