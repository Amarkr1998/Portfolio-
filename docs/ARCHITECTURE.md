# Architecture

Every page is static except `/api/ai/chat`. The home page is rebuilt daily to refresh GitHub dates.

| Path | Role |
| --- | --- |
| `data/` | Content: portfolio, lab patterns, reference architecture |
| `lib/` | Logic with no UI: retrieval, guardrails, terminal, demo rules, rate limits |
| `components/three/` | WebGL scenes |
| `components/{home,work,lab,architecture,demos}/` | Page sections |
| `app/` | Routes, metadata, global styles |

## Theme and mode

`lib/init-scripts.ts` holds two small scripts that run in `<head>` and set `data-theme`,
`data-mode` and `data-intro` before first paint. That file must not have `"use client"`: the server
would then print an error stub instead of the script. CSS shows and hides sections by mode, so
switching never reloads the page.

Dark is the default theme. `.on-dark` keeps a block dark in the light theme.

## 3D

Three.js is used directly. React Three Fiber, GSAP and Lenis aren't needed, and Lenis would
replace native scrolling.

- `worldScene.ts` draws one scene behind the home page. It changes form as the visitor scrolls: a core,
  a five-layer system, a helix, then the AK emblem. `graphScene.ts` draws the project and technology graphs.
- `core.ts` builds the object at the centre of the hero: metal plates, glowing heart, instrument rings,
  signal fibres and orbits.
- `components/world/World.tsx` connects that scene to the page. A section with `data-stage` is
  see-through and names the form to show; elements with `data-layer` add layers to the system.
- Three.js loads after the page is idle and is not in the initial bundle.
- Scenes pause off screen and in hidden tabs. They lower their resolution when frames are
  slow, and the home page scene then drops its glow.
- Low-power devices get fewer particles and no post-processing.
- `public/world/*.webp` are captures of each form. They show until WebGL starts, and instead of it in
  Lite and Recruiter modes. If you change the scene, camera or placement, run `npm run stills` and
  check the position rules for `.world-still` in `app/globals.css`.

The scene's metal uses a small painted texture (a matcap) rather than environment lighting, whose
shaders blocked the page for over a second on a cold start. The two graphs still use environment
lighting, but they only start when scrolled near.
