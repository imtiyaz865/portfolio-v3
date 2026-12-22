# ANIMATION_MAP.md

Every animation and interaction system in the codebase, as implemented (audit date 2026-12-23).
No runtime profiling was possible; performance and conflict notes are code-based unless marked **Verified**.

---

## 1. Infrastructure

### 1.1 GSAP registration — `lib/gsap.ts`

- `"use client"` module. Imports `gsap`, `useGSAP` (`@gsap/react`), `ScrollTrigger`, `SplitText`, `Draggable`, `InertiaPlugin`, `Flip`.
- `registerGsapPlugins()` (`lines 13-24`) registers all six once (module-level `registered` flag; no-op on server). Called from every animated component before use (and from `SmoothScrollProvider`).
- `MOTION = { ease: "power3.out", uiDuration: 0.3, sceneDuration: 1.0 }` (`lines 26-30`). Only `uiDuration` and `ease` are consumed (`SiteNav.tsx:51-52`); `sceneDuration` is unused.
- **Unused plugins:** `SplitText` and `Flip` are registered and re-exported but never called anywhere in the app. `InertiaPlugin` is required by `Draggable` `inertia: true`.
- **Bundle effect:** all plugins are imported statically → shipped in the client bundle for every route that renders layout (all routes). No dynamic import of GSAP.

### 1.2 Smooth scroll — `components/SmoothScrollProvider.tsx`

| Aspect | Implementation |
|---|---|
| Trigger | Provider mount (`useEffect`, `[]`), after `registerGsapPlugins()` |
| Setup | `new Lenis({ duration: 1.1, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true })` (`lines 47-51`) |
| Driving | `lenis.on("scroll", ScrollTrigger.update)`; `gsap.ticker.add(onTick)` where `onTick(time) => lenis.raf(time * 1000)`; `gsap.ticker.lagSmoothing(0)` (global, not restored) (`lines 55-62`) |
| Fonts | `document.fonts?.ready.then(() => ScrollTrigger.refresh())` (`lines 64-66`) — no cleanup/catch |
| Route change | `[pathname]` effect: `lenis.scrollTo(0, { immediate: true })` else `window.scrollTo(0,0)`; rAF `ScrollTrigger.refresh()`; cleanup cancels rAF (`lines 75-87`) |
| Cleanup | `gsap.ticker.remove(onTick)`, `lenis.destroy()`, ref null (`lines 68-72`) |
| Mobile | Lenis runs on touch too (default `syncTouch: false` → native touch scroll, smoothed wheel only) |
| Reduced motion | One-time `matchMedia` check at mount (`lines 39-45`): if reduce → no Lenis created; `stopScroll`/`startScroll` become no-ops. No listener for runtime changes. |
| Context | `SmoothScrollContext` with `stopScroll`/`startScroll` callbacks (`lines 89-101`); default no-op context |

**Interactions:** ScrollTrigger relies on native scroll position updated by Lenis; all pinned/scrub triggers refresh on route change and fonts.ready. `Activity` (enabled by `cacheComponents`) hides previous routes and cleans their effects; on return, effects re-run and pathname effect forces scroll-to-top.

### 1.3 Route transition machinery

| Piece | File / lines | Trigger | Target / props | Timing |
|---|---|---|---|---|
| Folder click curtain | `HomeExperience.tsx:172-252` | Click on a DesktopFolder link (no modifier keys, non-reduced motion) | Curtain div: `gsap.set` from folder bounding rect (`top/left/width/height/borderRadius: 20px`, bg world accent), then `gsap.to` → `top:0,left:0,width:100vw,height:100vh,borderRadius:0` | delay 0.16s + 0.42s, `power3.inOut`; then `router.push(href)` (local) or `window.location.href` (external). Peek cards nudge `y:-48, opacity:1, scale:1.1` 0.2s stagger 0.03 before |
| Wipe out on arrival | `WorldShell.tsx:20-47` | Pathname effect when `sessionStorage.imtiyaz_wipe_accent` exists (set by above) | Fixed overlay z-90: `gsap.set(display block, bg accent, scaleY 1, origin top)` → `scaleY: 0` | 0.34s `power3.inOut`, then `display:none` |
| Total | — | ~0.58s + navigation + 0.34s ≈ **0.92s** | | Not a true Flip/page transition; only works from Home folder clicks. Reduced motion and modifier clicks use native navigation (no curtain). Cleanup: none (tween on ref; storage key consumed once). |

---

## 2. Animation & interaction register

### 2.1 Mascot ("Orb") — `components/mascot/Mascot.tsx`

| Animation | Trigger | Target | Properties | Duration / easing | Cleanup | Mobile | Reduced motion |
|---|---|---|---|---|---|---|---|
| Breathing loop | mount (interactive & non-reduced) | `bodyRef` `<g>` | `scaleY 1.03, scaleX 0.98`, `transformOrigin 50% 90%`, `repeat:-1, yoyo` | 1.8s `sine.inOut` | via `useGSAP` context revert | runs | skipped |
| Antenna sway | mount | `antennaRef` | `rotation:5`, origin `100px 58px`, `repeat:-1, yoyo` | 2.2s `sine.inOut` | context revert | runs | skipped |
| Periodic blink | `setInterval` 3400ms when state `idle` | `lidsRef` | `opacity 1` then `0` | 0.08s / 0.1s (delay 0.05) timeline | `clearInterval` in return | runs | skipped (loop not created) |
| Cursor tracking | `window pointermove` (passive) | pupils (`quickTo x/y`), `characterRef` (`quickTo x/y`), antenna (`quickTo rotation`) | pupils `dx*5.5, dy*4.5`; body `dx*6, dy*4`; antenna `dx*10`; clamped ±1 over 360px radius | pupils 0.18s `power2.out`; body 0.45s `power3.out`; antenna 0.6s `power3.out` | listener removed + context revert | pointermove rarely fires; touch drag/click covered by Draggable | no listener |
| Blink / look / wake / hop imperative API | `ref.triggerState()` (`performBlink`, `performLookAround`, `performWake`, `performHop`, `performWalkBack`) | lids, pupils, body, character, shadow, antenna | squash/stretch, hop `y:-28`, shadow scale/opacity, antenna rotation, elastic settle | hop total ≈ 1.6s (0.1+0.22+0.18+0.2+0.24+0.1+0.35 + antenna 0.45); `elastic.out`, `power2.out/in` | timeline garbage-collected; **no caller uses `triggerState`** | — | `performHop` → speech only; `performWalkBack` sets x/y 0 instantly |
| Click / keyboard hop | Draggable `onClick` (interactive non-reduced) or root `onKeyDown` Enter/Space; root `onClick` handles reduced/non-interactive | same as above + speech bubble | squash/stretch hop + speech line from `MASCOT_LINES[costume]` (2.4s) | see above | `speechTimerRef` cleared on next speech; **not cleared in reduced/non-interactive early-return branch** | tap triggers Draggable onClick | text bubble only |
| Idle → doze | idle timer 12,000ms (`Mascot.tsx:137`) reset on pointermove/press/hop/wake | lids `opacity 1`; body `scaleY .94 scaleX 1.04`; antenna `rotation -14`; mouth changes to `isDozing` dot; speech "zzZ..." | see left | 0.4–0.6s `power2.out` | timer cleared in main cleanup | dozes after 12s without pointer movement | timer not started |
| Wake | any `pointermove` while dozing, or press, or click | lids `opacity 0`; body elastic from `scaleY .88 scaleX 1.1`; antenna elastic to 0; speech "Whoa, I'm up!" | see left | body 0.45s `elastic.out(1,0.5)`; antenna 0.5s `elastic.out(1,0.4)` | — | pointerdown on tap | skipped timer state |
| Drag | `Draggable.create(rootRef, {type:"x,y", bounds: document.documentElement, inertia:true, edgeResistance:0.65, throwResistance:1100})` | root element transform | drag x/y; press → wake; dragStart → state `dragged`, body squash `scaleX .94 scaleY 1.08` 0.2s | continuous | `drag.kill()` in cleanup / context revert | **enabled on touch**; Draggable applies `touch-action: none` on root → blocks page scroll while touching Orb | Draggable not created at all |
| Throw & bounce | drag release with velocity magnitude > 260 | root + body | inertia throw within viewport bounds; `onThrowComplete`: body squash `scaleX 1.12 scaleY .88` yoyo once 0.14s; speech "Weee!" | inertia default; squash 0.28s total | Draggable killed on cleanup | touch throw works | disabled |
| Walk back | `onDragEnd` with speed ≤ 260, or after `onThrowComplete` | root → `x:0,y:0,rotation:0`; character `y:-10` repeated 5 yoyo | timeline | root 0.75s `power3.out`; bobbing 0.12s ×6 | context revert | works with touch drag | instant reset |
| Costume pop-in | `costume` prop change effect (`lines 411-418`) | `costumeRef` | `scale .75→1, opacity 0→1`, origin 50% 45% | 0.35s `back.out(1.7)` | none (separate `useEffect`, not in context scope) | runs | skipped |

**Component details / caveats:**
- `useGSAP` main scope (`lines 421-598`) has dependencies `[interactive, reducedMotion, performBlink, performHop, performWake, performWalkBack, resetIdleTimer, setState, showSpeech]`. `showSpeech` is rebuilt when `costume` changes (`lines 94-106`, deps `[costume]`) → **the entire main setup (breathing, blink interval, pointer listener, Draggable, idle timer) is reverted and re-created on costume change** (e.g., every Home folder hover). This may reset dragged position/inline transform and causes churn.
- Two Mascot instances are mounted simultaneously in Home/Dev/Community heroes (CSS `sm:hidden` / `hidden sm:block`): both attach window `pointermove` listeners, timers, Draggables and GSAP contexts; hidden instance still runs its loops.
- Reduced motion is stored in React state via a `matchMedia` listener (`lines 77-83`) — the only component that reacts to runtime preference changes.
- Speech bubble is rendered conditionally, absolutely positioned `-top-11`, `role=status aria-live=polite`.
- Root classes: `relative inline-flex select-none flex-col items-center touch-none` + cursor classes depending on interactive/reduced.

### 2.2 Preloader — `components/home/Preloader.tsx`

| Aspect | Implementation |
|---|---|
| Trigger | Mount of `HomeExperience` → `useEffect`: skip if `prefers-reduced-motion` or `sessionStorage.imtiyaz_preloader_seen === "1"`; else rAF → `setVisible(true)` |
| Targets / props | 3 ball spans (blue/pink/orange); overlay |
| Timeline | Each ball `y:-48, x:(idx-1)*18`, 0.28s `power2.inOut`, `repeat:2, yoyo` staggered by idx*0.1 (≈1.1s); at 1.15s balls fly out `x:±240/0, y:120/200, scale:2.2, opacity:0`, 0.45s `power3.in`; at 1.55s overlay `opacity:0` 0.3s `power2.out`; `onComplete: dismiss` (≈1.85s) |
| Hard cap | `setTimeout(dismiss, 2000)` |
| Skip | Click anywhere / Enter / Space / Escape → `dismiss()` |
| Cleanup | return clears timer and kills timeline (`lines 95-98`); overlay unmounts when `visible=false` |
| Mobile | identical; overlay covers viewport; does **not** stop Lenis scroll or trap focus |
| Reduced motion | never shows; `onComplete?.()` called immediately; storage key not set |
| Notes | `orbRef` declared/attached but never animated; `onComplete` prop never passed by `HomeExperience`; balls do not literally "become the three world choices" (generic fly-out positions) |

### 2.3 HomeExperience — `components/home/HomeExperience.tsx`

| Animation / interaction | Trigger | Target | Properties | Duration/easing | Cleanup | Mobile | Reduced motion |
|---|---|---|---|---|---|---|---|
| Custom cursor label position | `window pointermove` (fine pointer only, non-reduced) | `cursorLabelRef` | `quickTo x, y` to `clientX+14, clientY+14` | 0.16s `power2.out` | listener removed | effect returns early; **label wrapper still `md:block` → can stick at 0,0 on touch tablets** | skipped |
| Photo 3D tilt | same pointermove | `photoWrapRef` | `quickTo rotationY = nx*7`, `rotationX = -ny*5`; parent `perspective: 900px` | 0.45s `power3.out` | listener removed | skipped | skipped |
| Photo click bounce | click / Enter / Space on photo `role=button` | `photoWrapRef` | `scaleX 1.07 scaleY .92` then back to 1; speech bubble cycles `PHOTO_LINES` | 0.12s `power2.out` → 0.42s `elastic.out(1,0.45)` | none (timeouts not cleared) | works on tap | speech only |
| Folder hover/focus reaction | `DesktopFolder` `onMouseEnter`/`onFocus` → `handleFolderHover`; `onMouseLeave`/`onBlur` → `handleFolderLeave` | `mascotDockRef` (wrapper around Mascot); `activeWorld` state → Mascot costume, photo accessory | dock `gsap.to x: clamp(dx,-260,260)*0.45, y:10` on hover; reset `x:0,y:0` on leave | 0.45s / 0.5s `power3.out` | tweens on same targets overwrite by default | skipped entirely via `isTouchDevice` (state) — activeWorld not changed on touch hover | `setActiveWorld` still runs (instant accessory/costume); GSAP move skipped |
| Folder open transition | Folder click (see §1.3) | curtain, peek cards | layout props `top/left/width/height/borderRadius`; cards `y/opacity/scale` | 0.16+0.42s `power3.inOut`; cards 0.2s `power3.out` | none; no guard against second click | tap triggers curtain then navigation | native navigation |
| Cursor label visibility | state set by DesktopFolder hover/drag | label div | CSS `transition-opacity duration-150` toggle `opacity-100/0` | 150ms CSS | — | see bug | n/a (label not positioned) |

### 2.4 DesktopFolder — `components/home/DesktopFolder.tsx`

| Animation | Trigger | Target | Properties | Duration/easing | Cleanup | Mobile | Reduced motion |
|---|---|---|---|---|---|---|---|
| Flap open/tilt | `isActive` change (`useGSAP` deps `[isActive]`) | `flapRef` `<g>` | `y:4, skewX:-6, scaleY:.88`, origin `50% 100%` | 0.28s `power3.out` | context revert | runs on focus only (no hover on touch) | skipped |
| Peek cards rise | `isActive` change | 3 `[data-peek-card]` | `y: -22 - i*6` vs `6`; `rotation: (i-1)*9`; `opacity 1/0`; stagger 0.03 | 0.3s `power3.out` | context revert | skipped unless focused | skipped → cards remain `opacity-0` |
| Folder lift | `isActive` change (if not dragging) | `wrapperRef` | `y:-6` vs `0` | 0.25s `power3.out` | context revert | — | skipped |
| Peek cards follow cursor | `onPointerMove` on wrapper while active | `cardsGroupRef` | `x = nx*14`, `y = ny*8` | 0.25s `power2.out` | none (last offset persists) | returns only if inactive; touch pointermove may fire while pressed | skipped |
| Drag + spring back | Draggable on wrapper (only fine pointer & non-reduced: skipped if `prefersReduced` or `(hover:none)`) | wrapper transform | `x,y` free (no bounds); on drag end → `x:0,y:0` | spring 0.65s `elastic.out(1,0.55)` | `d.kill()` in return; `setTimeout` (80ms) reset not cleared | drag disabled → tap opens folder | drag disabled → native link |
| Cursor label | hover/drag events | callback `onCursorLabel("Open"/"Drag"/null)` | CSS opacity | 150ms | — | may fire on tap | label state can still set, positioning off |

### 2.5 FavouriteObjects — `components/home/FavouriteObjects.tsx`

- **Currently inert** (`FAVOURITES` all empty → `return null` at line 53).
- When content exists: `Draggable.create(items, { type:"x,y", bounds: stageRef, inertia:true, edgeResistance:0.7 })` on non-touch non-reduced; `onDragStart/End` toggles cursor label; CSS hover transforms on icons (rotate/scale/translate); vinyl hover `rotate-180` 700ms CSS. Cleanup kills Draggables.

### 2.6 Dev page

**`components/dev/DevHero.tsx`**

| Aspect | Implementation |
|---|---|
| Trigger | `pointermove` on hero `<section>` (non-reduced) |
| Target | 3 blob divs (`blur-3xl`, 320px/288px circles) |
| Props | `quickTo x/y`: blob1 `nx*90, ny*70` (0.8s), blob2 `-nx*70, -ny*60` (1.0s), blob3 `nx*50, -ny*50` (1.15s), all `power3.out` |
| Cleanup | listener removed in `useGSAP` return |
| Mobile | listener active on touch drags (pointermove) |
| Reduced motion | effect returns before creating quickTo/listener |

**`components/dev/ScrollStatement.tsx`**

| Aspect | Implementation |
|---|---|
| Trigger | ScrollTrigger on section: `start: "top 85%", end: "center 55%", scrub: 0.3` |
| Target | all `[data-word]` spans (words + chips) |
| Props | `fromTo opacity 0.55 → 1`, `stagger: 0.04`, `ease: "none"` |
| Cleanup | `useGSAP` scope revert |
| Mobile | same scrub |
| Reduced motion | `gsap.set(items, { opacity: 1 })`, returns |
| Notes | words also carry class `opacity-55` so without JS they stay dim; chips animate opacity too. Tokens hard-coded in component. |

**`components/dev/StackArena.tsx`**

- `Draggable.create(pills, { type:"x,y", bounds: arenaRef, inertia:true, edgeResistance:0.7 })`; pills stay where dropped (no spring back). Disabled under reduced motion; **active on touch** (blocks scroll on pills). Cleanup kills all. Hover shadow via CSS `transition-shadow`.

**`components/dev/ProjectsStack.tsx`** (only when non-placeholder projects exist)

- `gsap.matchMedia().add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", …)`; cards 1..n start at `yPercent: 115`; timeline `ScrollTrigger { trigger: stackEl, start: "top 100px", end: "+=(n-1)*420", pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true }`; each card from index 1 tweened at position `i-1` to `yPercent: i*4`, `ease:"none"`, duration 1. Cleanup `mm.revert()`. Mobile/reduced: plain vertical list, no transforms (cards are static in normal flow because `md:absolute` off).

**`components/dev/DevJourney.tsx`** — no JS animation; static server component.

### 2.7 Design page

**`components/design/DesignHero.tsx`** — no JS animation; static stickers/cursors/frame.

**`components/design/CrossingTapes.tsx`**

| Aspect | Implementation |
|---|---|
| Trigger | mount (non-reduced) |
| Targets | `track1Ref`, `track2Ref` |
| Loops | tween1 `xPercent: -50`, 18s, `repeat:-1`, `ease:"none"`; tween2 `fromTo xPercent -50 → 0`, 20s, `repeat:-1`, `ease:"none"` (opposite directions) |
| Scroll velocity | `ScrollTrigger.create({ trigger: section, start:"top bottom", end:"bottom top", onUpdate })`: `boost = min(2.6, 1 + |velocity|/1200)`; applies `tween.timeScale(boost)`; debounced 150ms later `gsap.to([tween1,tween2], { timeScale: 1, duration: 0.4 })` |
| Cleanup | clears timer, kills ScrollTrigger and both tweens |
| Mobile | `w-screen` tapes, loops always running |
| Reduced motion | no tweens/trigger → static tapes |

**`components/design/ShowreelSection.tsx`** (hidden while placeholder)

- `matchMedia` ≥768 & no-preference: `gsap.fromTo(frameRef, { scale: .78, borderRadius: "28px" }, { scale: 1, borderRadius: "16px", ease: "none", scrollTrigger: { trigger: section, start: "top 85%", end: "center center", scrub: 0.5 } })`; cleanup `mm.revert()`.
- Sound toggle: sets `video.muted`, dispatches `portfolio:play-video` (other videos listening pause themselves), plays.
- Window event listener removed on unmount. Video `autoPlay muted loop playsInline preload="none"`.

**`components/design/WorkGallery.tsx`** (hidden while placeholder data)

- `matchMedia` ≥768 & no-preference: if `track.scrollWidth - track.clientWidth > 20`: `gsap.to(track, { x: -scrollWidth, ease:"none", scrollTrigger: { trigger: section, start:"top 90px", end: () => "+=" + scrollWidth, pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true } })`; `useGSAP` deps `[filter]`; cleanup `mm.revert()`.
- `WorkCard`: mouseenter → dispatch `portfolio:play-video` + `video.play()`; mouseleave → `pause()`; CSS hover translate + arrow translate.
- Modal: mount effect stops Lenis scroll, focuses close button, traps Tab inside dialog, Esc closes; cleanup removes listener, restarts Lenis scroll, restores focus. **No scroll lock when Lenis absent (reduced motion).**

**`components/design/StorySystem.tsx`**

- `gsap.fromTo(steps, { y: 24 }, { y: 0, duration: 0.5, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: gridRef, start: "top 82%", once: true } })`.
- Cleanup via `useGSAP` scope. Reduced motion skips entirely (elements static, visible). No opacity animation, no pinning. `useGSAP` scope is `sectionRef`; trigger `gridRef` is inside → fine.

**`components/design/ClientsSection.tsx`** — static server component.

### 2.8 Community page

**`components/community/CommunityHero.tsx`** — static (Orb internals animate).

**`components/community/CommunityRoles.tsx`**, **`CommunityInvite.tsx`** — static server components; CSS hover only.

**`components/community/PolaroidWall.tsx`** (hidden while placeholder photos)

| Aspect | Implementation |
|---|---|
| Drag | `Draggable.create(card, { type:"x,y", bounds: wallRef, inertia:true, edgeResistance:0.65 })` per card; only if non-reduced and not `(hover: none)`; `onDragStart` sets `didDragMap[id]=true`; `onRelease` resets after 60ms; cleanup kills |
| Flip | click/Enter/Space on `<button>` → React state toggles inline `transform: rotateY(180deg)`; CSS `transition: transform 0.55s cubic-bezier(0.22,1,0.36,1)`; `perspective: 1000px` on wrapper; `backfaceVisibility: hidden` on both faces |
| Mobile | drag disabled, flip tap works |
| Reduced motion | drag disabled; CSS flip transition is **not** disabled by any media query (only `.link-underline` is disabled in `globals.css:126-132`) |

**`components/community/StoryPath.tsx`**

| Aspect | Implementation |
|---|---|
| Trigger | ScrollTrigger `{ trigger: sectionRef, start: "top 75%", end: "bottom 80%", scrub: 0.4 }` |
| Target | single `<path>` desktop SVG (`md:block`, `absolute left-1/2 -translate-x-1/2 h-full w-24`, `viewBox="0 0 120 1000"`, `preserveAspectRatio="none"`, `vectorEffect="non-scaling-stroke"`) |
| Setup | `length = pathEl.getTotalLength()`; set `strokeDasharray = length`, `strokeDashoffset = length` → tween `strokeDashoffset: 0`, `ease:"none"` |
| Cleanup | `useGSAP` scope revert |
| Mobile | SVG hidden (`hidden md:block`), replaced by a static vertical orange line (`md:hidden`), no draw animation |
| Reduced motion | `gsap.set(pathEl, { strokeDasharray: length, strokeDashoffset: 0 })` and return (full line visible) |

### 2.9 Shared shell animations

**`components/SiteNav.tsx`**

- Effect keyed `[activeWorld]`: measures `navRef` and active item rects; if reduced → `gsap.set(indicator, { x, width, opacity: 1 })`; else `gsap.to(indicator, { x: elRect.left - navRect.left, width: elRect.width, opacity: 1, duration: 0.3, ease: "power3.out" })`.
- Indicator is absolutely positioned `top-1 sm:top-1.5 left-0` with accent[0] background.
- Not re-measured on resize or after webfont swap.
- CSS: link colors `transition-colors duration-200`, `active:scale-95`, Contact `hover:opacity-100 transition-opacity`.

**`components/SiteFooter.tsx`**

- `handleCopyEmail`: `navigator.clipboard.writeText` → `copied` true + mini Orb `gsap.fromTo({y:0,scale:1,rotation:0} → {y:-14,scale:1.2,rotation:12, duration:.22, yoyo:true, repeat:1, ease:"power2.out"})`; reset `copied` after 2200ms. Reduced motion: skips Orb tween. No tween cleanup (brief, self-terminating); timeout not cleared; error path sets copied false.

**`components/WorldShell.tsx`**

- Body color sync on pathname; wipe curtain animation (§1.3). `dataset.world` unused by CSS.

**`components/SmoothScrollProvider.tsx`** — §1.2.

### 2.10 CSS transitions & utilities

| Location | Transition |
|---|---|
| `globals.css:97-119` `.link-underline::after` | scaleX 0→1 on `:hover`/`:focus-visible`, 0.25s `cubic-bezier(0.22, 1, 0.36, 1)`; disabled under reduced motion (`globals.css:126-132`) |
| `globals.css:121-124` `:focus-visible` | outline 2px `#141414`, offset 3px (no transition) |
| Nav items | `transition-colors duration-200 active:scale-95` |
| Footer copy button | `transition-transform active:scale-95`; email/LinkedIn `.link-underline` |
| Home cursor label | `transition-opacity duration-150` |
| Folder peek cards? | animated via GSAP only |
| Stack pills | `transition-shadow hover:shadow-md` |
| Work cards (future) | `transition-transform duration-200 hover:-translate-y-1`; arrow `group-hover:translate-x-1` |
| Polaroid flip | inline `transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)` |
| Not-found / CommunityInvite links | `hover:-translate-y-0.5` |
| Showreel sound button / filter pills | `transition-colors` |
| Favourite objects (future) | hover transforms + vinyl `group-hover:rotate-180 duration-700` |
| **CSS keyframes** | none in project |
| **Framer Motion** | not installed / not used |

---

## 3. System interaction map

```mermaid
flowchart TD
  T[gsap.ticker] --> LENIS[Lenis raf loop]
  LENIS -->|scroll event| STU[ScrollTrigger.update]
  STU --> ST[ScrollTriggers:<br/>ScrollStatement, CrossingTapes velocity,<br/>ProjectsStack pin, Showreel scale,<br/>WorkGallery pin, StorySystem once, StoryPath draw]
  PATH[pathname change] --> LENIS_TOP[Lenis scrollTo 0]
  PATH --> ST_REFRESH[rAF ScrollTrigger.refresh]
  FONTS[document.fonts.ready] --> ST_REFRESH
  CLICK[Home folder click] --> CURTAIN[curtain tween 0.58s]
  CURTAIN --> ROUTER[router.push / location.href]
  ROUTER --> PATH
  PATH --> WIPE[WorldShell accent wipe 0.34s]
  HOVER[Folder hover] --> COSTUME[Mascot costume change]
  COSTUME --> REINIT[Mascot main useGSAP revert + rebuild]
  COSTUME --> POP[Costume pop-in tween]
  HOVER --> DOCK[mascotDock x/y tween]
  MASCOT[Mascot Draggable/Inertia] --> ROOT_XFORM[root transform]
  DOCK --> WRAP[mascotDock wrapper transform]
  ST_REFRESH -. ensures trigger positions after route/font change .-> ST
```

### Cross-system notes

1. **Lenis ↔ ScrollTrigger:** ScrollTrigger reads native window scroll; Lenis updates native scroll and emits `scroll` → `ScrollTrigger.update`. No `scrollerProxy` needed. `ScrollTrigger.refresh()` runs on fonts ready + one rAF after pathname change, but **not** after images load or window resize beyond ScrollTrigger's own resize handler.
2. **Route transitions ↔ GSAP `useGSAP`:** `cacheComponents` keeps hidden routes mounted via React `<Activity>`; effects cleanup when hidden (reverting GSAP contexts and killing Draggables/ScrollTriggers), and re-run when shown. Returning to a route re-mounts animations; scroll position is reset to top by the provider.
3. **Home hover ↔ Mascot:** every `activeWorld` change re-renders HomeExperience → Mascot gets a new `costume` → `showSpeech` identity changes → Mascot's main `useGSAP` reverts and rebuilds. This includes the Draggable and the idle/pointer listeners. Expect a brief reset of breathing/antenna state and possible drag-offset reset.
4. **Mascot × 2 (or more) instances:** on any route where two Mascots are mounted, two `Draggable`s, two `window pointermove` handlers, two blink intervals and two independent idle timers run; moving the pointer wakes both.
5. **Curtain ↔ WorldShell wipe:** the home timeline prevents default navigation and sets `sessionStorage.imtiyaz_wipe_accent` before `router.push`; `WorldShell` reads and removes it in its pathname effect. If two folder clicks overlap, two timelines/`router.push` calls can race and the stored accent may be overwritten. If navigation fails (e.g., external network error), the curtain remains covering the screen with no fallback/timeout.
6. **Window CustomEvent `portfolio:play-video`:** Showreel listens on mount and pauses itself when another video plays; `WorkCard` hover and Showreel sound-on dispatch it. Only Showreel listens; gallery videos do not pause each other or the showreel (WorkGallery's modal video and showreel can play simultaneously if the hidden audio toggle state permits).

---

## 4. Cleanup, leaks, layout shift & performance audit

| Concern | Finding | Severity |
|---|---|---|
| Listener cleanup | `SmoothScrollProvider` (ticker, Lenis), `DevHero` (pointermove), `WorkGallery` (keydown), `ShowreelSection` (custom event), `Mascot` (pointermove inside main context) — all cleaned. | OK |
| Timer cleanup | `Preloader` timers/timeline cleaned. **Missing:** `HomeExperience` photo speech timeout (`HomeExperience.tsx:104`), `SiteFooter` copied reset (`SiteFooter.tsx:39`), `DesktopFolder` drag-reset timeout (`DesktopFolder.tsx:74`), `Mascot` speech timer when reduced/non-interactive branch returns early (`Mascot.tsx:425-431`), `CrossingTapes` timer is cleaned. | Low |
| GSAP tween cleanup | `useGSAP` scopes revert tweens/ScrollTriggers/timelines in every component using it. `SiteFooter` and `WorldShell` use bare `gsap` outside `useGSAP` (self-terminating; no context). `Preloader` kills its timeline manually. | Low |
| `useGSAP` dependency churn | `Mascot` deps include callbacks that depend on `costume` and `onStateChange` (`Mascot.tsx:584-597`) → rebuild on hover. `HomeExperience` effects use `[]` (fine). `DesktopFolder` effect deps `[isActive]` only. `WorkGallery` deps `[filter]`. `FavouriteObjects` deps `[hasAny]` (constant). | Medium/High |
| Layout thrash / forced reflow | `SiteNav` reads `getBoundingClientRect` of nav/items in effect; `HomeExperience.handleFolderHover`/`handleFolderOpen` read rects on hover/click (acceptable); `DesktopFolder.handlePointerMove` reads `getBoundingClientRect()` on **every pointermove** while active, then starts a `gsap.to` each move (no `quickTo`) — per-move layout read + new tween. | Medium |
| Non-composited properties | Home curtain animates `top/left/width/height/borderRadius` (`HomeExperience.tsx:239-251`); Showreel animates `borderRadius` + `scale`; StoryPath animates `strokeDashoffset` (SVG, expected); ScrollStatement animates `opacity` (composited per element, 21 elements). Cross-fade of many text spans can be costly on low-end devices. | Medium |
| Layout shift risks | Home fixed-height stage vs content height; webfont swap with no metric-matched fallback (build warning); nav indicator measured before font swap; `ShowreelSection`/`WorkGallery`/`PolaroidWall`/`ProjectsStack` render nothing until data arrives (no CLS once populated unless images lack dimensions; images sit in aspect-ratio boxes so mostly stable). | Medium |
| Mobile scroll conflicts | `Mascot` root `touch-none` (`Mascot.tsx:603`) and `StackArena` pills Draggable (no touch guard, `StackArena.tsx:24-29`) capture touch and prevent page scroll when gesture starts on them. `DesktopFolder`, `FavouriteObjects`, `PolaroidWall` disable drag on `(hover: none)`. | Medium |
| Reduced-motion gaps | One-time `matchMedia` read in every component (no shared hook except Mascot's listener). Gaps: WorkGallery modal scroll lock absent when Lenis skipped; Polaroid CSS flip transition still animates; nav indicator still uses `opacity` set; Preloader/Favourite objects fine; `.link-underline` transition disabled in CSS. | Low/Medium |
| Performance hotspots | (1) 3× `blur-3xl` 320px blurred circles animated with x/y in DevHero; (2) duplicate Mascot instances with window-wide pointermove handlers (up to 2 per page); (3) Statically imported unused `SplitText` and `Flip` in the client bundle; (4) `gsap.ticker.lagSmoothing(0)` globally disables lag smoothing for all GSAP animations on the page; (5) Home cursor label + photo tilt create quickTo on every mount; fine. | Medium |
| Accessibility of motion | Continuous loops: Mascot breathing/antenna/sway (skipped under reduced), marquee tapes (skipped under reduced), none respect "pause" controls (no WCAG 2.2.2 pause for the 18–20s marquee, which is infinite auto-moving content — note). | Note |
| Potential conflict: Lenis + `#contact` anchors | Plain `<a href="#contact">` relies on Lenis intercepting anchor clicks; Lenis default `anchors` option is not configured (`SmoothScrollProvider.tsx:47-51`), so native hash jump scrolls instantly while Lenis is active (browser updates scroll, Lenis syncs). Likely works but skips smoothing [I]. | Low |
| Potential conflict: Draggable + Lenis | Draggable uses pointer events and transforms; Lenis handles wheel only (`smoothWheel: true`, `syncTouch` default false) → no direct conflict on desktop drag; touch uses native scroll for Lenis, Draggable on touch blocks it on draggable elements (see mobile row). | — |
