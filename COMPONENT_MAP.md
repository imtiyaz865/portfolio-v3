# COMPONENT_MAP.md

Complete inventory of UI modules, their exports, dependencies, consumers and interactions.
All facts are from source at audit time (2026-12-23). Paths are relative to the project root.

---

## 1. Inventory

### 1.1 Shell / layout / navigation components

| Component | File Path | Used On | Purpose | Dependencies | Interactions |
|---|---|---|---|---|---|
| `RootLayout` (default export) | `app/layout.tsx` | all routes | `<html lang="en">`, Google Sans Flex variable, global CSS, Person JSON-LD, wraps in SmoothScrollProvider → WorldShell → SiteNav + children + SiteFooter; root `metadata` (title/description only) | `next/font/google`, `./globals.css`, `SmoothScrollProvider`, `WorldShell`, `SiteNav`, `SiteFooter`, `lib/seo#getPersonJsonLd` | none |
| `SmoothScrollProvider` | `components/SmoothScrollProvider.tsx` | all routes (layout) | Creates Lenis after mount if reduced motion not set, drives it from `gsap.ticker`, syncs ScrollTrigger, refreshes on font load/pathname, scroll-to-top on pathname change; provides `useSmoothScroll()` context (`stopScroll`, `startScroll`) | `next/navigation#usePathname`, `lenis`, `lib/gsap` | scroll smoothing; context consumer `WorkGallery` |
| `useSmoothScroll` | `components/SmoothScrollProvider.tsx:24-26` | `WorkGallery` | Context hook returning stop/start scroll fns | React context | called by WorkGallery modal effect |
| `WorldShell` | `components/WorldShell.tsx` | all routes (layout) | Finds current world from pathname, sets `body.style` bg/color + `documentElement.dataset.world`, renders fixed wipe curtain (z-90) that plays when `sessionStorage.imtiyaz_wipe_accent` is set, wraps children in `main.pt-20` | `next/navigation#usePathname`, `lib/config#WORLDS,getWorldFromPathname`, `lib/gsap#gsap` | pathname-driven wipe animation |
| `SiteNav` | `components/SiteNav.tsx` | all routes (layout) | Fixed top-center pill nav: Home, Dev, Design, Community, Contact; active pill highlight with GSAP-animated sliding indicator; external `<a>` on custom domain vs `next/link` locally | `next/link`, `next/navigation#usePathname`, `lib/config#WORLD_LIST,WORLDS,getWorldFromPathname,getWorldHref`, `lib/gsap#gsap,MOTION` | click route nav; indicator tween on active world change; `active:scale-95` |
| `SiteFooter` | `components/SiteFooter.tsx` | all routes (layout) | `footer#contact`: "Say hi.", location copy, `mailto:` email link, Copy email button (clipboard + "Copied" state + mini Orb SVG bounce), LinkedIn link, copyright row | `next/navigation#usePathname`, `content#PROFILE`, `lib/config#WORLDS,getWorldFromPathname`, `lib/gsap#gsap` | click copy (Clipboard API), copy state timeout 2.2s, Orb bounce tween, underline hover |

### 1.2 Mascot

| Component | File Path | Used On | Purpose | Dependencies | Interactions |
|---|---|---|---|---|---|
| `Mascot` (forwardRef) | `components/mascot/Mascot.tsx` (875 lines) | `HomeExperience` (×2), `DevHero` (×2), `DesignHero` (×1), `CommunityHero` (×2), `app/not-found.tsx` (×1) | "Orb" original SVG mascot (body, antenna, eyes, lids, mouth, ground shadow) with costume layer (`none`/`dev` headphones/`design` beret/`community` megaphone); interactive states `idle, blink, look, doze, wake, hop, dragged, thrown, walkBack`; speech bubble | `content#MASCOT_LINES, MASCOT_DOZE_LINE, MASCOT_WAKE_LINE, MASCOT_THROWN_LINE, MascotCostume`, `lib/gsap#Draggable,gsap,registerGsapPlugins,useGSAP` | pointer tracking (eyes/body/antenna), breathing + antenna sway loops, blink every 3.4s, doze after 12s idle, wake on pointermove/press, click/Enter/Space hop + speech, Draggable x/y with inertia & viewport bounds (`document.documentElement`), throw → squash → walkBack, speech line cycling, costume pop-in effect |
| types: `MascotState`, `MascotHandle`, `MascotProps` | `components/mascot/Mascot.tsx:20-43` | no external consumer | Props/imperative API (`triggerState`, `say`) | — | `ref` never passed by any caller; unused API surface |

### 1.3 Home (`/`) — files under `components/home/`

| Component | File Path | Used On | Purpose | Dependencies | Interactions |
|---|---|---|---|---|---|
| `HomeExperience` | `components/home/HomeExperience.tsx` (451 lines) | `/` (`app/page.tsx`) | Orchestrates preloader, transition curtain, custom cursor label, desktop stage (dot grid), top bar with FavouriteObjects + mascot dock, name/headshot hero, 3 DesktopFolders | `next/image`, `next/navigation#useRouter`, React hooks, `content#HOME_CONTENT,PROFILE,MascotCostume`, `lib/config#WORLDS,getWorldHref,WorldId`, `lib/gsap#gsap,registerGsapPlugins`, `Mascot`, `DesktopFolder`, `FavouriteObjects`, `Preloader` | window pointermove for cursor label + photo 3D tilt (fine pointer); hover/focus folder → activeWorld state (costume, accessories, dock slide); photo click/Enter bounce + speech; folder open → curtain timeline → router.push / location.href; folder drag label; uses `useSyncExternalStore` for hostname & `(hover: none)` |
| `Preloader` | `components/home/Preloader.tsx` | `/` (inside HomeExperience, `{onComplete}` never supplied) | First-visit-per-session intro overlay: static Orb drawing + 3 coloured balls juggling, flying out, overlay fade; click/key skip; 2s hard cap; sessionStorage `imtiyaz_preloader_seen` | `lib/gsap#gsap,registerGsapPlugins,useGSAP` | mount → rAF → visible; click/Enter/Space/Esc skip; GSAP timeline auto-dismiss; reduced motion → never shown and `onComplete` fired |
| `DesktopFolder` | `components/home/DesktopFolder.tsx` | `/` (3× via HomeExperience) | Original layered SVG folder (back, papers, front flap, highlight) + label; 3 absolute peek cards (first 3 `pills`); wraps in `next/link` or `<a>` when external | `next/link`, React refs, `lib/config#WorldId`, `lib/gsap#Draggable,gsap,registerGsapPlugins,useGSAP` | hover/focus (`onMouseEnter/Leave`, `onFocus/Blur`): lift, flap tilt, peek cards rise/stagger; pointermove: peek cards follow cursor; Draggable x/y desktop non-reduced with elastic spring-back; click → `onOpen` (curtain) with `didDragRef` guard; cursor label callback |
| `FavouriteObjects` | `components/home/FavouriteObjects.tsx` | `/` (inside HomeExperience) | Renders draggable hobby objects (vinyl, movie ticket, sport ball, hobby pill) only when `FAVOURITES` fields are non-empty; **currently returns `null`** | `content#FAVOURITES`, `lib/gsap#Draggable,registerGsapPlugins,useGSAP` | Draggable x/y inertia bounded to stage; hover CSS transforms; cursor label on drag |

`HomeExperience` also contains inline (not extracted): transition curtain div, cursor label div, head-accessory SVGs (headphones/beret/megaphone duplicates of Mascot costume art), photo speech bubble.

### 1.4 Dev (`/dev`) — files under `components/dev/`

| Component | File Path | Used On | Purpose | Dependencies | Interactions |
|---|---|---|---|---|---|
| `DevHero` | `components/dev/DevHero.tsx` | `/dev` | Rounded bordered hero card (`#EEF2F9`) with 3 pastel blurred cursor-reactive blobs, `h1.type-hero` headline, Orb with dev headphones | `content#DEV_CONTENT`, `lib/config#WORLDS`, `lib/gsap#gsap,registerGsapPlugins,useGSAP`, `Mascot` | pointermove on hero drives blob x/y via `quickTo`; reduced motion skips |
| `ScrollStatement` | `components/dev/ScrollStatement.tsx` | `/dev` | Word-by-word scroll-lit statement; 21 hard-coded word/chip tokens, 3 inline coloured chips | `content#DEV_CONTENT` (only for `aria-label`), `lib/config#WORLDS`, `lib/gsap#gsap,registerGsapPlugins,useGSAP` | ScrollTrigger scrub: tokens opacity 0.55→1 with stagger; reduced motion → opacity 1 |
| `StackArena` | `components/dev/StackArena.tsx` | `/dev` | "Tools & Stack" heading + arena of 9 coloured tech pills | `content#DEV_CONTENT#stack`, `lib/config#WORLDS`, `lib/gsap#Draggable,registerGsapPlugins,useGSAP` | Draggable x/y inertia within arena (not disabled on touch); hover shadow |
| `ProjectsStack` | `components/dev/ProjectsStack.tsx` | `/dev` | "Selected Projects" pinned stacked card deck (desktop) / vertical list (mobile); **returns `null` while all projects are placeholders** | `content#DEV_CONTENT#projects`, `lib/config#WORLDS`, `lib/gsap#gsap,registerGsapPlugins,useGSAP` | matchMedia ≥768 & no-preference: ScrollTrigger pin + scrub card slide-over (`yPercent 115 → i*4`) |
| `DevJourney` | `components/dev/DevJourney.tsx` | `/dev` | Server component: Development Journey timeline (U Mobile, Fiverr, Mark Icon from `JOURNEY`) + Certifications cards | `content#CERTIFICATIONS,JOURNEY`, `lib/config#WORLDS` | none (static) |

### 1.5 Design (`/design`) — files under `components/design/`

| Component | File Path | Used On | Purpose | Dependencies | Interactions |
|---|---|---|---|---|---|
| `DesignHero` | `components/design/DesignHero.tsx` | `/design` | Full-bleed hero: huge two-tone headline, tool stickers (absolute `lg`, chip row below), 2 static cursor SVGs, selection-box portrait with `next/image` headshot, literal size tag, Orb with beret | `next/image`, `content#PROFILE`, `Mascot` | none in JS (static stickers); links none |
| `CrossingTapes` | `components/design/CrossingTapes.tsx` | `/design` | Two full-bleed rotated marquee tapes (yellow/pink) repeating `marqueeTags` ×4 | `content#DESIGN_CONTENT#marqueeTags`, `lib/gsap#ScrollTrigger,gsap,registerGsapPlugins,useGSAP` | infinite xPercent tweens; scroll velocity boosts timeScale (max 2.6) and resets after 150ms; skipped under reduced motion |
| `ShowreelSection` | `components/design/ShowreelSection.tsx` | `/design` | Video showreel section with Sound On/Off toggle; **returns `null` while `showreel.isPlaceholder`** | `content#DESIGN_CONTENT#showreel`, `lib/gsap#gsap,registerGsapPlugins,useGSAP` | sound toggle (muted prop + play), dispatches/listens `portfolio:play-video` window event to pause competing videos; scroll scale/borderRadius when data exists (≥768, non-reduced) |
| `WorkGallery` | `components/design/WorkGallery.tsx` (304 lines) | `/design` | Filterable work gallery + accessible fullscreen modal; **returns `null` while `workItems` are all placeholders** | `content#DESIGN_CONTENT,DesignWorkItem`, `lib/gsap#gsap,registerGsapPlugins,useGSAP`, `useSmoothScroll` | filter state; desktop horizontal pinned scroll; hover plays video; click opens modal; modal: focus close btn, Tab trap, Esc, Lenis stop/start, focus restore |
| `WorkCard` (internal, not exported) | `components/design/WorkGallery.tsx:228-304` | inside `WorkGallery` | Card button with 4:3 media slot, title/client, ↗ | React ref | mouseenter/mouseleave video play/pause; CSS hover lift + arrow translate |
| `StorySystem` | `components/design/StorySystem.tsx` | `/design` | "15+ short-form reels…" 4-step Hook/Story/Shift/Ending card grid | `content#DESIGN_CONTENT#storySystem`, `lib/config#WORLDS`, `lib/gsap#gsap,registerGsapPlugins,useGSAP` | one-shot ScrollTrigger entrance `y 24→0` stagger 0.08; skipped under reduced motion |
| `ClientsSection` | `components/design/ClientsSection.tsx` | `/design` | Server component: studio client chips + contract-work (Blinkit, bigbasket) name-only cards | `content#DESIGN_CONTENT#clients,contractWork` | none |

### 1.6 Community (`/community`) — files under `components/community/`

| Component | File Path | Used On | Purpose | Dependencies | Interactions |
|---|---|---|---|---|---|
| `CommunityHero` | `components/community/CommunityHero.tsx` | `/community` | Notebook-paper hero card (`#FFFDF7` ruled lines, margin line), "Hyderabad" sticker, `h1.type-hero`, taped note, Orb with megaphone | `content#COMMUNITY_CONTENT`, `lib/config#WORLDS`, `Mascot` | none in JS; no state/hooks despite `"use client"` |
| `CommunityRoles` | `components/community/CommunityRoles.tsx` | `/community` | Server component: "What I do" 3 cards + "Community Roles" 3 cards (placeholder role hidden; Orbit external link) | `content#COMMUNITY_CONTENT#whatIDo,roles`, `lib/config#WORLDS` | static link hover |
| `PolaroidWall` | `components/community/PolaroidWall.tsx` | `/community` | Draggable, flippable polaroid wall; **returns `null` while all photos are placeholders** | `content#COMMUNITY_CONTENT#polaroids,PolaroidPhoto`, `lib/config#WORLDS`, `lib/gsap#Draggable,registerGsapPlugins,useGSAP` | desktop non-touch non-reduced Draggable in wall bounds with inertia; click/Enter flips CSS rotateY; drag-vs-click guard (`didDragMap`, 60ms) |
| `PolaroidCard` (internal, not exported) | `components/community/PolaroidWall.tsx:101-181` | inside `PolaroidWall` | Tilted polaroid front (tape, raw `<img>`, "Tap to flip") / back (caption) with `backfaceVisibility` | — | CSS 3D flip transition 0.55s; `aria-pressed` |
| `StoryPath` | `components/community/StoryPath.tsx` | `/community` | "The non-traditional path" story + full `JOURNEY` timeline; continuous SVG path on ≥768, static vertical line below | `content#JOURNEY,PROFILE`, `lib/config#WORLDS`, `lib/gsap#gsap,registerGsapPlugins,useGSAP` | ScrollTrigger scrub draws SVG path via `strokeDashoffset`; reduced motion shows full path |
| `CommunityInvite` | `components/community/CommunityInvite.tsx` | `/community` | Server component: yellow CTA card with invite headline and `#contact` anchor | `content#COMMUNITY_CONTENT#inviteHeadline`, `lib/config#WORLDS` | anchor hover translate |

### 1.7 Meta routes / utilities (not React components but exported modules)

| Module | File | Exports | Consumer |
|---|---|---|---|
| Home page | `app/page.tsx` | `metadata`, `HomePage` | Next router |
| Dev page | `app/dev/page.tsx` | `metadata`, `DevPage` | Next router |
| Design page | `app/design/page.tsx` | `metadata`, `DesignPage` | Next router |
| Community page | `app/community/page.tsx` | `metadata`, `CommunityPage` | Next router |
| 404 | `app/not-found.tsx` | `NotFound` | Next router; renders `Mascot` |
| robots | `app/robots.ts` | default `robots()` | Next |
| sitemap | `app/sitemap.ts` | default `sitemap()` | Next |
| OG images | `app/opengraph-image.tsx`, `app/{dev,design,community}/opengraph-image.tsx` | `size`, `contentType`, default comp | Next; calls `renderWorldOgImage` |
| `lib/config.ts` | — | `WorldId`, `WorldConfig`, `SITE_DOMAIN`, `WORLDS`, `WORLD_LIST`, `getWorldHref`, `getWorldFromPathname` | proxy, seo, layout tree, nav, footer, pages, home components |
| `lib/seo.ts` | — | `getWorldCanonicalUrl`, `buildWorldMetadata`, `getPersonJsonLd` | all pages, layout, sitemap |
| `lib/og.tsx` | — | `OG_SIZE`, `renderWorldOgImage` | 4 OG image routes |
| `lib/gsap.ts` | — | `registerGsapPlugins`, `MOTION`, re-exports `gsap, useGSAP, ScrollTrigger, SplitText, Draggable, InertiaPlugin, Flip` | all animated components |
| `proxy.ts` | — | `proxy`, `config` | Next (middleware/proxy layer) |
| `content/index.ts` | — | re-exports all content modules | components, lib/seo, OG routes |

---

## 2. Classification

- **Shared / global:** `RootLayout`, `SmoothScrollProvider`, `WorldShell`, `SiteNav`, `SiteFooter`, `Mascot`.
- **Page-specific:** Home (`HomeExperience`, `Preloader`, `DesktopFolder`, `FavouriteObjects`), Dev (`DevHero`, `ScrollStatement`, `StackArena`, `ProjectsStack`, `DevJourney`), Design (`DesignHero`, `CrossingTapes`, `ShowreelSection`, `WorkGallery`, `StorySystem`, `ClientsSection`), Community (`CommunityHero`, `CommunityRoles`, `PolaroidWall`, `StoryPath`, `CommunityInvite`).
- **Reusable UI primitives:** **none extracted.** Buttons, pills, cards, section headings, compare `className` strings are duplicated inline everywhere.
- **Animation components:** `Preloader`, `CrossingTapes`, plus animation logic embedded in nearly every other client component (no dedicated animation wrapper abstractions).
- **Layout components:** `RootLayout`, `WorldShell`, page wrapper divs inside `app/*/page.tsx`.
- **Navigation components:** `SiteNav`, `SiteFooter#contact` anchor targets, `CommunityInvite` anchor, world links in folder cards/404.
- **Interactive components:** `Mascot`, `DesktopFolder`, `FavouriteObjects`, `Preloader`, `HomeExperience` (cursor + transition), `DevHero` (blobs), `StackArena`, `ProjectsStack`, `CrossingTapes`, `ShowreelSection` (toggle), `WorkGallery` (filters/hover/modal), `PolaroidWall`, `StoryPath` (scroll-driven).

---

## 3. Component relationship & dependency graph

```mermaid
flowchart LR
  L[app/layout.tsx] --> SP[SmoothScrollProvider]
  L --> WS[WorldShell]
  L --> NAV[SiteNav]
  L --> FOOT[SiteFooter]
  L --> PG[page routes]

  PG -->|"/"| HE[HomeExperience]
  HE --> PL[Preloader]
  HE --> DF[DesktopFolder x3]
  HE --> FV[FavouriteObjects]
  HE --> M[Mascot]

  PG -->|"/dev"| DH[DevHero] & SS[ScrollStatement] & SA[StackArena] & PS[ProjectsStack] & DJ[DevJourney]
  DH --> M

  PG -->|"/design"| DZ[DesignHero] & CT[CrossingTapes] & SR[ShowreelSection] & WG[WorkGallery] & SY[StorySystem] & CS[ClientsSection]
  DZ --> M
  WG -. useSmoothScroll .-> SP

  PG -->|"/community"| CH[CommunityHero] & CR[CommunityRoles] & PW[PolaroidWall] & STP[StoryPath] & CI[CommunityInvite]
  CH --> M

  NF[app/not-found.tsx] --> M

  G[lib/gsap.ts] -.-> SP & WS & NAV & FOOT & HE & DF & FV & M & DH & SS & SA & PS & DZ & CT & SR & WG & SY & CH & PW & STP
  C[lib/config.ts] -.-> WS & NAV & FOOT & HE & DH & SS & SA & PS & DJ & DZ & CT & SY & CH & CR & PW & STP & CI & NF
  CT2[content/*.ts] -.-> HE & DF2[via props] & FV & M & DH & SS & SA & PS & DJ & DZ & CT & SR & WG & SY & CS & CH & CR & PW & STP & CI & FOOT & NF
  SEO[lib/seo.ts] -.-> PG
  OGL[lib/og.tsx] -.-> OG[opengraph-image routes]
```

### Data flow inside Home (the most coupled screen)

```mermaid
sequenceDiagram
  participant U as User
  participant DF as DesktopFolder
  participant HE as HomeExperience
  participant M as Mascot (x2)
  participant WS as WorldShell
  U->>DF: hover/focus
  DF->>HE: onHoverStart(el) / onHoverEnd()
  HE->>HE: setActiveWorld(id) + GSAP dock move
  HE->>M: props costume changes → pop-in; main useGSAP re-inits (deps include showSpeech)
  HE->>HE: render photo head accessory
  U->>DF: click (not modified, not reduced motion, not dragged)
  DF->>HE: onOpen(event, folderEl, cardsEl)
  HE->>HE: sessionStorage.imtiyaz_wipe_accent = accent; curtain tween from folder rect (0.58s)
  HE->>WS: router.push(href) or window.location.href
  WS->>WS: pathname effect reads sessionStorage accent → scaleY wipe (0.34s)
```

---

## 4. Duplication, complexity & dead surface

| Item | Locations | Notes |
|---|---|---|
| Orb SVG artwork duplicated 3× | `Mascot.tsx:630-871`; `Preloader.tsx:137-194`; `SiteFooter.tsx:80-96` | Any mascot art change must be repeated in 3 files |
| Costume art duplicated | `Mascot.tsx:759-869` vs `HomeExperience.tsx:353-412` | Home photo accessories duplicate headphones/beret/megaphone paths; `app/icon.svg` is a 4th variation |
| Hero card pattern duplicated | `DevHero.tsx:69-114`, `CommunityHero.tsx:11-57` | Same rounded-3xl bordered panel + Mascot dock; differs only by bg/template details |
| Double-mounted Mascot | `HomeExperience.tsx:296-302`, `DevHero.tsx:106-112`, `CommunityHero.tsx:49-55` | Two live instances swapped by `sm:hidden` / `hidden sm:block` → double listeners/timers/Draggables/GSAP contexts (7 mounted instances across routes, 2 per hero except Design 1) |
| `matchMedia` reduced-motion / hover checks | `SmoothScrollProvider.tsx:39`, `Mascot.tsx:78, 119`, `HomeExperience.tsx:53, 135, 183, 107`, `DesktopFolder.tsx:49, 90, 132`, `DevHero.tsx:20`, `ScrollStatement.tsx:43`, `StackArena.tsx:15`, `PolaroidWall.tsx:23`, `StoryPath.tsx:20`, `StorySystem.tsx:18`, `CrossingTapes.tsx:15`, `WorldShell.tsx:26`, `SiteFooter.tsx:21`, `FavouriteObjects.tsx:28`, `ProjectsStack.tsx:24`, `WorkGallery.tsx:42`, `ShowreelSection.tsx:23` | ~25 repeated one-shot reads, no shared `usePrefersReducedMotion` hook; only `Mascot` subscribes to changes |
| GSAP client sections | Most section files start with `"use client"` purely for GSAP hooks; `CommunityHero` and `DesignHero` are `"use client"` with no hooks/state (only because they render `Mascot` which is itself a client component — `"use client"` is unnecessary there) | |
| Unused exports / props | `MascotHandle`, `triggerState`, `say`, `onStateChange`, `forceReducedMotion` (`Mascot.tsx:31-43, 339-408`); `Preloader onComplete` (`Preloader.tsx:8`); `MOTION.sceneDuration` (`lib/gsap.ts:29`); `SplitText`, `Flip` re-exports (`lib/gsap.ts:6,9,35,39`) | No callers anywhere |
| Conditional/dead JSX branches | `ShowreelSection.tsx:98-110`; `WorkGallery.tsx:194-202` | Unreachable because of early `return null` guards at `ShowreelSection.tsx:60-62` and `WorkGallery.tsx:111-113` |
| Inert components | `FavouriteObjects` (`content/home.ts` `FAVOURITES` all `""`); `ProjectsStack`, `ShowreelSection`, `WorkGallery`, `PolaroidWall` (all items flagged `isPlaceholder`) | Render nothing until content is supplied; hooks still execute |
| Unused content fields | `HOME_CONTENT.subline`, `choices[].description`, `DEV/DESIGN/COMMUNITY_CONTENT.eyebrow`, `PROFILE.fullBio`, `PROFILE.orbitRole`, `WORLDS.*.feel`, `contractWork[].artworkNote` | See `PORTFOLIO_AUDIT.md` §11 P2-13 |
| Hard-coded copy in components | `HomeExperience.tsx:20-25` `PHOTO_LINES`; `HomeExperience.tsx:335/43` notes; `DevHero`/`CommunityHero` inline subcopy; `ScrollStatement.tsx:8-34` `TOKENS`; `DesignHero.tsx:7-12` tool stickers; `ClientsSection` headings; `StoryPath` heading; `CommunityInvite` paragraph; `SiteFooter` copy | Violates the original brief goal "keep all content in /content" for these strings |
| `useGSAP` re-init hazard | `Mascot.tsx:584-597` deps include `showSpeech` (depends on `costume`), `performWake`/`performWalkBack`/`resetIdleTimer` etc. | Costume prop change (Home folder hover) tears down and rebuilds Mascot's main GSAP context (breathing loops, blink interval, pointer listener, Draggable) — performance and possible transform reset |
