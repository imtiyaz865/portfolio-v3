# PORTFOLIO_AUDIT.md

**Project:** `imtiyaz-portfolio` (working dir `C:\Users\pc\Desktop\Protfolio V3`)
**Audit date:** 2026-12-23
**Audit type:** Static, analysis-only (no source files modified; no dependencies installed/removed)
**Companion docs:** `PROJECT_CONTEXT.md`, `COMPONENT_MAP.md`, `DESIGN_SYSTEM.md`, `ANIMATION_MAP.md`, `REDESIGN_GAP_ANALYSIS.md`

> **Evidence convention used throughout**
> - **[V] Verified** — directly read in source/config or produced by `tsc`, ESLint, `next build` during this audit.
> - **[I] Inference** — derived from code logic, not confirmed at runtime.
> - **[U] Unverified** — could not be confirmed because no browser preview / dev server visual inspection was available (see §15 Limitations).

---

## 1. PROJECT OVERVIEW

| Item | Value | Evidence |
|---|---|---|
| Framework | Next.js **16.5.3** (App Router, Turbopack build) | [V] `package.json:15`, `next build` output |
| React / React DOM | **19.3.1** / **19.3.1** | [V] `package.json:16-17` |
| TypeScript | **5.9.3** (`^5`), `strict: true`, `allowJs: true`, path alias `@/* -> ./*` | [V] `tsconfig.json`, `npx tsc -v` |
| Router | **App Router** only (`app/`), no `pages/` | [V] file tree |
| Styling | **Tailwind CSS v4.3.3** via `@import "tailwindcss"` + `@theme inline`; custom class system in `app/globals.css`; Turbopack CSS loader `@tailwindcss/turbopack` configured in `next.config.ts:7-14`; **no** `tailwind.config.*` or `postcss.config.*` | [V] |
| Next flags | `cacheComponents: true`, `partialPrefetching: true` (valid per bundled docs; Partial Prefetching requires Cache Components). Next docs warn Proxy/middleware should not rely on shared module state and is a separate bundle — `proxy.ts` imports `SITE_DOMAIN` from `lib/config.ts`. | [V] `next.config.ts:5-6`; docs `node_modules/next/dist/docs/.../partialPrefetching.md` |
| Animation | **GSAP 3.15.1** + **@gsap/react 2.1.2** (`useGSAP`); plugins registered: `ScrollTrigger`, `SplitText`, `Draggable`, `InertiaPlugin`, `Flip` (SplitText and Flip are never used); **Lenis 1.3.32** driven by `gsap.ticker`; CSS transitions/keyframes | [V] `lib/gsap.ts`, `components/SmoothScrollProvider.tsx` |
| UI library | None (hand-built Tailwind components) | [V] |
| Icon library | None; inline SVG only | [V] |
| Fonts | `Google_Sans_Flex` via `next/font/google`, CSS var `--font-google-sans-flex`, `subsets: ["latin"]`, `display: "swap"` | [V] `app/layout.tsx:10-14` |
| State management | Local React state/refs + one Context (`SmoothScrollContext`). No global store. Browser storage: `sessionStorage` keys `imtiyaz_preloader_seen`, `imtiyaz_wipe_accent`. | [V] |
| Backend / API | None. No route handlers, no server actions, no fetch calls. Client-only browser APIs: Clipboard, `sessionStorage`. | [V] |
| Deployment config | No `vercel.json`, no `.env*`, no CI config. Vercel implied by brief + `*.vercel.app` URL in content. Env var `NEXT_PUBLIC_SITE_DOMAIN` (default `imtiyazalam.com`) | [V] root listing, `lib/config.ts:23-24` |
| Build/dev scripts | `dev: next dev`, `build: next build`, `start: next start`, `lint: eslint` | [V] `package.json:5-10` |
| Node (observed) | v22.17.1 | [V] |
| Git state | Only one commit (`29a0f21 Initial commit from Create Next App`). All portfolio work is **uncommitted**: 5 tracked files modified, all other app/components/content/lib files untracked. | [V] `git status`, `git log` |

**Current build/quality gate results (run during this audit):**
- `npx tsc --noEmit` → exit 0 [V]
- `npm run lint` → exit 0, no warnings [V]
- `npm run build` → success, 14 static pages prerendered; `ƒ Proxy (Middleware)` dynamic [V]
  - Warning 1: `metadataBase property in metadata export is not set for resolving social open graph or twitter images, using "http://localhost:3000"` [V]
  - Warning 2: `Failed to find font override values for font 'Google Sans Flex'. Skipping generating a fallback font.` [V]

---

## 2. COMPLETE FILE STRUCTURE & ARCHITECTURE

```
Protfolio V3/
├─ app/                         # App Router routes, metadata, global CSS
│  ├─ layout.tsx                # Root layout (server)
│  ├─ globals.css               # Tailwind import, tokens, type classes, Lenis basics
│  ├─ page.tsx                  # "/" route
│  ├─ not-found.tsx             # 404
│  ├─ robots.ts / sitemap.ts    # Metadata routes
│  ├─ opengraph-image.tsx       # "/" OG image (ImageResponse)
│  ├─ icon.svg / favicon.ico    # icons
│  ├─ dev/    page.tsx, opengraph-image.tsx
│  ├─ design/ page.tsx, opengraph-image.tsx
│  └─ community/ page.tsx, opengraph-image.tsx
├─ components/
│  ├─ SmoothScrollProvider.tsx  # Lenis + GSAP ticker + scroll-stop context
│  ├─ WorldShell.tsx            # per-route world wrapper, body colour, wipe curtain
│  ├─ SiteNav.tsx               # fixed floating pill nav w/ sliding indicator
│  ├─ SiteFooter.tsx            # #contact section, copy email, LinkedIn
│  ├─ home/     HomeExperience, Preloader, DesktopFolder, FavouriteObjects
│  ├─ dev/      DevHero, ScrollStatement, StackArena, ProjectsStack, DevJourney
│  ├─ design/   DesignHero, CrossingTapes, ShowreelSection, WorkGallery, StorySystem, ClientsSection
│  ├─ community/ CommunityHero, CommunityRoles, PolaroidWall, StoryPath, CommunityInvite
│  └─ mascot/   Mascot.tsx      # "Orb" SVG mascot (client, interactive)
├─ content/                     # Typed content layer (barrel index.ts)
│  ├─ index.ts  profile.ts  home.ts  dev.ts  design.ts  community.ts  mascot.ts
├─ lib/
│  ├─ config.ts                 # WORLDS tokens, SITE_DOMAIN, getWorldHref, getWorldFromPathname
│  ├─ seo.ts                    # buildWorldMetadata, canonical URLs, Person JSON-LD
│  ├─ og.tsx                    # renderWorldOgImage (next/og ImageResponse)
│  └─ gsap.ts                   # plugin registration singleton, MOTION constants, re-exports
├─ public/
│  ├─ headshot.png              # 1600×1600 RGBA PNG, 1,316,733 bytes — only real content asset
│  └─ file.svg, globe.svg, next.svg, vercel.svg, window.svg  # unused create-next-app defaults
├─ proxy.ts                     # subdomain → route rewrites (dev/design/community, *.localhost)
├─ next.config.ts, tsconfig.json, eslint.config.mjs, next-env.d.ts, .gitignore
├─ package.json, package-lock.json, README.md (default), AGENTS.md (Next agent rules), CONTENT_TODO.md
```

### Role of each layer

**`app/`** — Thin route layer. Each `page.tsx` is a **server component** that exports `metadata` via `buildWorldMetadata(...)` and renders page-specific client components. No data fetching, no loading/error boundaries.

**`components/`** — All UI lives here, grouped by world + shared shell + mascot. **22 of 33 component files are `"use client"`** (including stateless ones like `CommunityHero`, `DesignHero` that only contain Mascot/static markup).

**`content/`** — Single typed source of truth for copy/journey/roles/clients. `content/index.ts` barrel-re-exports everything; components import from `@/content`. Some content fields are **never rendered** (see §11 P3-4). `content/home.ts` type-imports `WorldId` from `lib/config.ts`. `lib/seo.ts` imports `PROFILE` from `@/content` (no runtime cycle because `content/home.ts` import is type-only).

**`lib/`** — `config.ts` holds world/domain config and hostname-aware link resolution; `seo.ts` builds per-world metadata; `og.tsx` renders OG images; `gsap.ts` is the single GSAP registration/re-export point (`"use client"`).

**`proxy.ts`** — Server-side subdomain rewrite: `dev.<domain>` → `/dev`, `design.<domain>` → `/design`, `community.<domain>` → `/community`, also `*.localhost`. Works alongside direct path routes.

**`public/`** — Only `headshot.png` is used. The 5 SVG files are untouched create-next-app leftovers. No `/public/design` or `/public/community` folders exist yet (content placeholders reference `/media/...` and `CONTENT_TODO.md` mentions `/public/design` and `/public/community` — path inconsistency worth noting).

### File purpose / exports / importers (important files)

| File | Purpose | Exports | Imported by | Reusability |
|---|---|---|---|---|
| `app/layout.tsx` | Root HTML shell, font, JSON-LD, providers, nav/footer | `metadata`, default `RootLayout` | Next | global |
| `app/globals.css` | Tokens, type utilities, Lenis CSS | CSS | `app/layout.tsx` | global |
| `app/page.tsx` | `/` | `metadata`, `HomePage` | Next | page-specific |
| `app/dev/page.tsx`, `app/design/page.tsx`, `app/community/page.tsx` | world pages | `metadata`, page comp | Next | page-specific |
| `app/not-found.tsx` | 404 | `NotFound` | Next | shared |
| `app/robots.ts`, `app/sitemap.ts` | SEO routes | default fns | Next | global |
| `app/**/opengraph-image.tsx` | per-world OG images (1200×630 PNG) | `size`, `contentType`, default | Next | page-specific |
| `lib/config.ts` | world config + href resolution | `WorldId`, `WorldConfig`, `SITE_DOMAIN`, `WORLDS`, `WORLD_LIST`, `getWorldHref`, `getWorldFromPathname` | proxy, layout tree, seo, og, nav, footer, home, dev, design, community, 404 | shared core |
| `lib/seo.ts` | metadata + JSON-LD | `getWorldCanonicalUrl`, `buildWorldMetadata`, `getPersonJsonLd` | all pages, layout, sitemap | shared core |
| `lib/og.tsx` | OG image renderer | `OG_SIZE`, `renderWorldOgImage` | all 4 og routes | shared core |
| `lib/gsap.ts` | GSAP plugin registry | `registerGsapPlugins`, `MOTION`, re-exports | every animated component | shared core |
| `content/*.ts` | typed copy/data | `PROFILE`, `JOURNEY`, `CERTIFICATIONS`, `HOME_CONTENT`, `FAVOURITES`, `DEV_CONTENT`, `DESIGN_CONTENT`, `COMMUNITY_CONTENT`, `MASCOT_LINES`, `MASCOT_DOZE_LINE`, `MASCOT_WAKE_LINE`, `MASCOT_THROWN_LINE`, types | components, lib/seo, og routes | shared data |
| `components/SmoothScrollProvider.tsx` | Lenis + GSAP ticker + context | `SmoothScrollProvider`, `useSmoothScroll` | `layout.tsx`, `WorkGallery.tsx` | global |
| `components/WorldShell.tsx` | world wrapper, body colour sync, wipe curtain | `WorldShell` | `layout.tsx` | global |
| `components/SiteNav.tsx` | fixed nav w/ indicator | `SiteNav` | `layout.tsx` | global |
| `components/SiteFooter.tsx` | contact footer | `SiteFooter` | `layout.tsx` | global |
| `components/mascot/Mascot.tsx` | Orb mascot | `Mascot`, `MascotHandle`, `MascotState`, `MascotProps` | Home, DevHero, DesignHero, CommunityHero, 404 | shared (ref API unused) |
| `components/home/*` | home desktop experience | see `COMPONENT_MAP.md` | `app/page.tsx` (and internal) | page-specific |
| `components/dev/*`, `design/*`, `community/*` | world sections | see `COMPONENT_MAP.md` | respective pages | page-specific |

---

## 3. ROUTE-BY-ROUTE ANALYSIS

All routes are statically prerendered (`○`) in the build; `proxy.ts` is dynamic (`ƒ`). Layout shared by every route: `<html lang="en">` → JSON-LD script → `SmoothScrollProvider` → `WorldShell` (fixed `min-h-screen overflow-x-clip bg-white text-[#141414]`, `main.pt-20`, fixed wipe overlay z-90) → `SiteNav` (fixed top pill) → page → `SiteFooter` (`#contact`).

### 3.1 `/` — Home ("Choose a world" / playful desktop)

**Files:** `app/page.tsx` → `components/home/HomeExperience.tsx` (+ `Preloader`, `DesktopFolder`, `FavouriteObjects`, `Mascot`).

**Structure (rendered order):**
1. `<Preloader />` — fixed z-100 overlay (first visit per session, non-reduced motion).
2. Transition curtain div (hidden fixed, z `90` set by JS) + custom cursor label div (`fixed top-0 left-0 z-[95] hidden md:block`, opacity toggled by state).
3. `<section>` stage: `max-w-6xl`, white with inline `radial-gradient` dot grid (24px), `lg:h-[calc(100svh-5rem)]`, flex column `justify-between`, padding `px-4 sm:px-10 lg:px-16`.
   - **Top bar** (z-20): `FavouriteObjects` on the left (returns `null` because all `FAVOURITES` values are `""`) and mascot dock on the right (`Mascot` 100px `<sm`, 156px `≥sm`, two separate mounted instances).
   - **Centre hero**: `<h1>` "Imtiyaz Alam" (`text-[3rem] sm:text-[5.5rem] lg:text-[7.25rem]`, negative bottom margin so it sits behind photo), cutout `<Image src="/headshot.png" priority fill>` inside an `overflow-hidden border-b-2` wrapper with die-cut white filter outline + drop shadow; photo is a clickable `role="button"` (bounce squash + cycles 4 speech lines); conditional SVG head accessories (headphones/beret/megaphone) when `activeWorld` matches; subline `HOME_CONTENT.headline`.
   - **Folders grid**: `grid-cols-1 sm:grid-cols-3` with 3 `DesktopFolder` items from `HOME_CONTENT.choices` (Development/blue `#3D5AFE`, Design and video/pink `#FF4FD8`, Community/orange `#FF7A3D`).
4. Shared footer.

**Data sources:** `HOME_CONTENT` (`headline`, `choices[].title`, `.pills`, `.id`), `PROFILE.headshotPath/name`, `WORLDS`, `FAVOURITES` (empty), `MASCOT_LINES`.
**Not rendered from content:** `HOME_CONTENT.subline`, `HOME_CONTENT.choices[].description`.
**Assets:** `/headshot.png` only; all icons/SVGs inline.
**Responsive:** ≥1024 single-screen attempted (`lg:h-[calc(100svh-5rem)]`); 640–1023 stacked with 3-col folders at ≥640; <640 single-column folders, scroll required, mascot 100px. See §8 for overflow suspicion.

**Interactions / animations (implemented):**
- Preloader: 3 balls juggle → fly out → overlay fades; max 2s hard timeout + click/Esc skip; `sessionStorage` gate. (Orb is drawn but `orbRef` is unused in the timeline.)
- Orb: breathing loop, antenna sway, blink every 3.4s, cursor tracking (eyes/body/antenna `quickTo`), Draggable + Inertia within `documentElement`, doze after 12s idle, wake on pointer move / drag, click hop + speech, throw → bounce → walk back to origin.
- Folder hover/focus (pointer, not reduced): sets `activeWorld` → Orb costume changes + recounted speech pool, mascot dock slides `x = dx*0.45` toward folder, head accessory appears on photo, folder flap tilts (y/skewX/scaleY 0.28s), 3 peek cards (first 3 pills) rise/stagger and follow cursor inside folder bounds, folder lifts −6px, cursor label "Open". `onFocus` triggers same for keyboard.
- Folder drag (fine pointer, non-reduced): Draggable `x,y` unbounded, springs back with `elastic.out(1,0.55)`; 80ms `didDragRef` guard prevents click after drag.
- Folder click: on localhost `e.preventDefault()` → GSAP timeline: peek cards nudge → curtain morphs from folder's bounding rect to full viewport in the world accent (0.16s delay + 0.42s, animating `top/left/width/height/borderRadius`) → `router.push(href)`; `sessionStorage.imtiyaz_wipe_accent`; destination `WorldShell` reveals by animating the curtain `scaleY 1→0` over 0.34s. Modifier-clicks/middle-click/reduced motion fall through to native navigation. External hrefs (custom domain) use `window.location.href`.
- Fine-pointer only: global pointermove drives custom cursor label position (quickTo, 0.14s offset) and 3D photo tilt (`rotationY ±7`, `rotationX ±5`).
- Photo click: squash→elastic timeline + cycling speech bubbles.

### 3.2 `/dev` — Development

**Files:** `app/dev/page.tsx` (server) wraps sections in `max-w-6xl px-6 py-8 sm:px-10 lg:px-16 space-y-16 sm:space-y-24`.

**Sections in order:**
1. **`DevHero`** (client) — rounded-3xl bordered card, inline bg `#EEF2F9`, 3 blurred pastel blobs (`accent[0..2]`, `blur-3xl`) that follow the pointer via `quickTo` (durations 0.8/1.0/1.15, listener on section, cleanup present). `<h1 className="type-hero">` "Self-taught. Shipping anyway." + Orb with `costume="dev"` (two instances: 88px `<sm`, 120px `≥sm`).
2. **`ScrollStatement`** (client) — `<section aria-label={DEV_CONTENT.scrollStatement}>` containing a `<p>` of hard-coded `TOKENS` (words + 3 coloured inline chips: "React + Next" blue, "3D & Motion" purple, "AI-First" orange). Each token has `data-word` and `opacity-55`; GSAP `fromTo opacity 0.55 → 1`, `stagger 0.04`, `scrub 0.3`, trigger section `top 85%` → `center 55%`; reduced motion sets opacity 1. **Rendered sentence differs from `DEV_CONTENT.scrollStatement` and reads ungrammatically** ("...and shipping React + Next real products with TypeScript, Node.js, 3D & Motion Three.js...").
3. **`StackArena`** (client) — heading "Tools & Stack" (uppercase hint "Drag the pills" hidden `<sm`) + surface `#F2F4FA` rounded-3xl arena. 9 pills from `DEV_CONTENT.stack`, coloured white/blue/orange/purple cyclically. Draggable `x,y` with `bounds: arena`, `inertia: true`, `edgeResistance 0.7`; disabled for reduced motion; **enabled on touch** (Draggable captures touch on pills).
4. **`ProjectsStack`** (client) — filters out `isPlaceholder` projects → **0 visible → returns `null`** (section hidden per v2 "empty sections stay hidden"). Code path for real data: ≥768px non-reduced pinned ScrollTrigger deck (`pin: true`, `scrub 0.6`, end `+=(n-1)*420`), subsequent cards start `yPercent 115` → `yPercent i*4`; mobile/reduced vertical grid. Each card: number badge, title, Problem, My role, stack chips, live URL rendered as plain dashed `<span>` (**not a link**), screenshot slot renders the screenshot string as text (**no `<Image>`**).
5. **`DevJourney`** (server) — 2-col at `lg`: "Development Journey" timeline (filtered `JOURNEY` = U Mobile, Fiverr, Mark Icon) rendered as a static `<ol>` with left border and dots; "Certifications" cards from `CERTIFICATIONS`. No interactions/expandable list.
6. Shared footer.

**Metadata:** title `Development — Imtiyaz Alam`, description from content. OG route `/dev/opengraph-image`.

### 3.3 `/design` — Design & Video

**Files:** `app/design/page.tsx` (server), wrapper `max-w-6xl px-6 py-4 sm:px-10 lg:px-16 space-y-10 sm:space-y-14` (tighter than dev/community).

**Sections:**
1. **`DesignHero`** (client) — full-bleed `w-screen` section (`left-1/2 -translate-x-1/2 overflow-hidden`), inner `max-w-[1440px]`. `<h1>` `text-[14vw] sm:text-[12vw] leading-[0.88]`: "Design" / "that moves" (second line `#FF4FD8`). 4 rotated tool sticker pills (`Adobe Illustrator`, `Premiere Pro`, `Motion`, `Packaging`) absolutely placed at `lg` and rendered as a chip row below headline `<lg`. Two static designer-cursor SVG arrows (`lg` only). Right column: portrait frame (`border-2 #FF4FD8`, 4 corner handles, `#FAF2F8` bg) with `<Image src="/headshot.png" priority object-cover object-top>`, literal label **"380 × 60vh"**, Orb `costume="design"` 96px absolutely docked at bottom-right. No scroll/kinetic animation on the headline itself.
2. **`CrossingTapes`** (client) — full-bleed `w-screen` wrapper, two tape strips (`-rotate-2` yellow `#FFE14D`, `rotate-2` pink `#FF4FD8`, black text, uppercase bold). Each track repeats `marqueeTags` ×4 (`w-max`); GSAP infinite xPercent loops (18s → −50%, 20s ← −50%) paused/static under reduced motion; `ScrollTrigger` `onUpdate` boosts `timeScale` up to 2.6 by scroll velocity and resets to 1 after 150ms. Cleanup kills triggers/tweens/timer.
3. **`ShowreelSection`** (client) — **returns `null`** while `showreel.isPlaceholder` (true). When data exists: heading "Showreel", Sound On/Off button (`aria-pressed`), frame with scroll-driven scale 0.78→1 + borderRadius on ≥768 non-reduced; `<video autoPlay muted loop playsInline preload="none">`; custom event `portfolio:play-video` pauses it when another video plays. The placeholder branch inside JSX is unreachable due to early return.
4. **`WorkGallery`** (client) — **returns `null`** while all `workItems` are placeholders. When data exists: filter pills All/Video/Packaging/Brand; ≥768 non-reduced horizontal pinned scroll (`x: -scrollWidth`, pin, scrub 0.6); cards (`WorkCard`): hover plays muted video with `portfolio:play-video` event; click opens accessible modal (focus to close button, Tab trap, Esc, scroll stop via Lenis context, focus restore, `role=dialog aria-modal`); video in modal controls+autoPlay, images raw `<img>` with eslint-disable.
5. **`StorySystem`** (client) — heading "15+ short-form reels built on one repeatable system." + 4-col grid (Hook/Story/Shift/Ending) with numbered colour badges; GSAP entrance `fromTo y:24 → 0`, 0.5s, stagger 0.08, ScrollTrigger `top 82%`, `once: true`; reduced motion skips. **Not pinned/stacked.**
6. **`ClientsSection`** (server) — two-column bordered section: "Mark Icon Studio Clients" chips (Starborn, Peaches & Pastels, Tic-Tac-Toe, Goingfrom9tothrive); "Contract Work (Names Only)" cards for Blinkit and bigbasket with scope text.
7. Shared footer.

### 3.4 `/community` — Community

**Files:** `app/community/page.tsx` (server), wrapper same spacing as `/dev`.

**Sections:**
1. **`CommunityHero`** (client) — rounded-3xl card, bg `#FFFDF7` + inline `repeating-linear-gradient` ruled lines (32px), orange margin line, rotated yellow "Hyderabad" sticker, `<h1 className="type-hero">` "I get developers into one room.", taped note ("Events, speakers, logistics & international hackathons."), Orb `costume="community"` (two instances 88/120px).
2. **`CommunityRoles`** (server) — "What I do": 3 cards (`COMMUNITY_CONTENT.whatIDo`). "Community Roles": 3 cards; role text hidden when it contains `[PLACEHOLDER` (hides Orbit role); Orbit card shows external link `orbit-dev-sand.vercel.app ↗`.
3. **`PolaroidWall`** (client) — **returns `null`** while all polaroids are placeholders. When data exists: surface `#FCF6F1` bordered wall, 3-col grid, tilted polaroid cards; desktop non-touch non-reduced Draggable within wall; click/Enter flips CSS `rotateY(180deg)` (0.55s) with drag-vs-click guard; front raw `<img>`, back caption.
4. **`StoryPath`** (client) — "The non-traditional path" + `PROFILE.coreStory`; desktop: single continuous SVG cubic path (`viewBox 0 0 120 1000`, `preserveAspectRatio="none"`, `#FF7A3D`, non-scaling stroke) whose `strokeDashoffset` animates from full length → 0 via ScrollTrigger scrub 0.4 (`top 75%` → `bottom 80%`); reduced motion shows full path. Mobile: static vertical orange line. All 10 `JOURNEY` entries rendered alternating left/right at `md` (44% width cards: period, location pill, org, role `#C84E14`, first highlight). The path geometry is fixed and stretched to container height.
5. **`CommunityInvite`** (server) — yellow `#FFD43B` CTA card, headline "Running an event or a community? Say hi.", sub-copy, anchor `#contact` "Get in touch ↓".
6. Shared footer.

### 3.5 Additional routes / endpoints

| Route | File | Notes |
|---|---|---|
| `/robots.txt` | `app/robots.ts` | Allow all; sitemap `https://<SITE_DOMAIN>/sitemap.xml` |
| `/sitemap.xml` | `app/sitemap.ts` | 4 URLs via `getWorldCanonicalUrl` (subdomain URLs in production) |
| `/opengraph-image`, `/dev/opengraph-image`, `/design/opengraph-image`, `/community/opengraph-image` | `app/**/opengraph-image.tsx` | 1200×630 `ImageResponse`, static prerendered |
| `/icon.svg` | `app/icon.svg` | Orb icon, bg `#FAFAF7` |
| `/favicon.ico` | `app/favicon.ico` | unchanged since create-next-app (see issues) |
| `_not-found` | `app/not-found.tsx` | Orb + "404 — Wrong Orbit" + Home and three world links; rendered with layout (`SiteNav`/`SiteFooter`) |
| Proxy rewrites | `proxy.ts` | `dev|design|community.<SITE_DOMAIN>` and `*.localhost` root/paths rewritten to `/dev|/design|/community` prefix unless path already starts with prefix |

---

## 4. COMPONENT ARCHITECTURE (summary — full tables in `COMPONENT_MAP.md`)

- **Shared layout/navigation:** `SmoothScrollProvider`, `WorldShell`, `SiteNav`, `SiteFooter`, `Mascot`.
- **Home-specific:** `HomeExperience` (orchestrator), `Preloader`, `DesktopFolder`, `FavouriteObjects`.
- **Dev-specific:** `DevHero`, `ScrollStatement`, `StackArena`, `ProjectsStack`, `DevJourney`.
- **Design-specific:** `DesignHero`, `CrossingTapes`, `ShowreelSection`, `WorkGallery` (+ internal `WorkCard`), `StorySystem`, `ClientsSection`.
- **Community-specific:** `CommunityHero`, `CommunityRoles`, `PolaroidWall` (+ internal `PolaroidCard`), `StoryPath`, `CommunityInvite`.
- **Duplication / complexity observations:**
  - Mascot is mounted **twice per hero** on Home, Dev and Community to swap size at the `sm` breakpoint (two live GSAP/Draggable instances each).
  - Orb SVG is drawn in 3 places: `Mascot.tsx`, `Preloader.tsx:137-194` (simplified static copy), `SiteFooter.tsx:80-96` (mini copy). No shared Orb primitive.
  - Costume SVGs are duplicated: head accessories in `HomeExperience.tsx:353-412` repeat the Mascot costume drawings.
  - Hero "card" pattern (rounded-3xl bordered panel + text + Mascot dock) is duplicated in `DevHero` and `CommunityHero`.
  - `.type-*` typography classes coexist with bespoke Tailwind size strings across pages (inconsistent adoption — see `DESIGN_SYSTEM.md`).
  - `prefers-reduced-motion` and `(hover: none)` `matchMedia` checks are copy-pasted in ~10 components (no shared hook).
  - Dead APIs/props: `Mascot` `forwardRef`/`MascotHandle`/`triggerState`/`onStateChange`/`forceReducedMotion` never used by any caller; `Preloader` `onComplete` never passed; `FavouriteObjects` inert until content exists.

---

## 5. DESIGN SYSTEM (summary — full detail in `DESIGN_SYSTEM.md`)

- **Colour:** all four worlds are now white `#FFFFFF` with `#141414` text. Accent tokens: home yellow `#FFD43B`, dev blue `#3D5AFE` (+ orange `#FFB86B`, lilac `#C8A8FF`, surface `#F2F4FA`), design pink `#FF4FD8` (+ yellow `#FFE14D`, cyan `#52E0FF`, surface `#FAF2F8`), community orange `#FF7A3D` (+ green `#35C77B`, yellow `#FFD43B`, surface `#FCF6F1`). Hard-coded extras: dev hero `#EEF2F9`, community hero `#FFFDF7` / text `#1C1B19` / role accent `#C84E14`, dark surfaces `#111114`, preloader & icon `#FAFAF7`.
- **Typography:** single family Google Sans Flex everywhere via `--font-google-sans-flex`. Fluid tokens in `:root`: hero `clamp(2.5rem, 5.2vw, 4.75rem)`, section `clamp(1.75rem, 3vw, 2.75rem)`, card `clamp(1.125rem, 1.4vw, 1.375rem)`, body `clamp(1.0625rem, 0.3vw + 1rem, 1.125rem)`, small `0.875rem`. Headings `text-wrap: balance`, letter-spacing −0.025em. **Adoption is partial** — many headings use `text-2xl sm:text-3xl`, body copy uses `text-xs`/`text-sm`.
- **Layout:** content `max-w-6xl` (1152px), horizontal padding 24/40/64px; nav fixed top-4 centered pill; footer same container; cards `rounded-3xl`, inner `rounded-2xl`, pills `rounded-full`. Z layers: footer 10, home top bar 20, nav 50, curtain/wipe 90, home cursor label 95, preloader & gallery modal 100.
- **Visual identity by page:** Home = white dot-grid desktop with folders and large name behind cutout. Dev = pale-blue rounded hero card with cursor-reactive blobs, dark text, blue/orange/lilac accents, mostly card sections. Design = white page with oversized magenta two-tone headline, selection-box portrait, rotated yellow/pink tapes, colour pop stickers; still card-like section rhythm. Community = cream ruled-notebook hero, orange/green/yellow handmade accents, taped note, cream surfaces. Footer identical on all pages.
- **Inconsistencies:** design page section spacing differs; section heading sizes differ across all three worlds and from the token scale; community mixes `#141414` and `#1C1B19`; `--accent-*` CSS variables are unused (colors duplicated in `WORLDS` + hard-coded Tailwind arbitrary values); preloader/icon still use old `#FAFAF7`.

---

## 6. ANIMATION & INTERACTION ARCHITECTURE (summary — full detail in `ANIMATION_MAP.md`)

- **Core:** `lib/gsap.ts` registers `useGSAP, ScrollTrigger, SplitText, Draggable, InertiaPlugin, Flip` once (client). `MOTION = { ease: "power3.out", uiDuration: 0.3, sceneDuration: 1.0 }` (only `uiDuration`/`ease` used, in `SiteNav`).
- **Smooth scroll:** Lenis (`duration 1.1`, custom exponential ease, `smoothWheel`) driven by `gsap.ticker`; `lenis.on("scroll", ScrollTrigger.update)`; skipped under reduced motion; destroyed on unmount; scroll-to-top + `ScrollTrigger.refresh()` on pathname change; exposes `stopScroll/startScroll` context (used by gallery modal).
- **ScrollTrigger usage:** `Dev/ScrollStatement` (word scrub), `Dev/ProjectsStack` (pinned deck, data-gated), `Design/CrossingTapes` (velocity boost), `Design/ShowreelSection` (scale scrub, data-gated), `Design/WorkGallery` (horizontal pin, data-gated), `Design/StorySystem` (one-shot entrance), `Community/StoryPath` (SVG line draw).
- **Draggable + Inertia:** `Mascot` (viewport bounds, throw/walk back), `DesktopFolder` (unbounded, springs back), `FavouriteObjects` (stage bounds, inert currently), `StackArena` (arena bounds, stays), `PolaroidWall` (wall bounds, disabled on touch).
- **Pointer/mouse tracking:** Mascot eyes/body/antenna; Home photo tilt + cursor label; DevHero blobs; DesktopFolder peek cards; all via `gsap.quickTo`.
- **CSS:** `transition-transform`/`-colors`/`-opacity` on buttons & cards; `.link-underline::after` scaleX draw (0.25s cubic-bezier(0.22,1,0.36,1), disabled under reduced motion); Polaroid 3D flip transition; no CSS keyframes.
- **No Framer Motion, no SplitText/Flip usage, no page-transition router animation** beyond Home curtain + WorldShell wipe (only triggered from Home folder clicks).
- **Reduced motion:** gated in every animated component (mostly via one-time `matchMedia` read), but: WorkGallery modal does not lock native scroll when Lenis is absent; runtime preference changes are only observed by `Mascot`; Draggable touch behaviour on `StackArena` and `Mascot` can block mobile scroll.

---

## 7. ASSETS & MEDIA INVENTORY

| Asset | Type | Dimensions / size | Used by | Status |
|---|---|---|---|---|
| `public/headshot.png` | PNG RGBA 8-bit (color type 6) | **1600×1600**, 1,316,733 bytes (1.26 MB) | `HomeExperience.tsx:343-350` (`next/image fill priority`), `DesignHero.tsx:95-102` (`next/image fill priority`) via `PROFILE.headshotPath` | Used; optimized by Next image pipeline |
| `app/icon.svg` | SVG | 64×64 viewBox, 11 lines | Next auto favicon/app icon | Used; hand-drawn Orb |
| `app/favicon.ico` | ICO | 15,086 bytes | Browser favicon at `/favicon.ico` | Untouched from create-next-app initial commit [V via git status]; conflicts with custom icon.svg [I] |
| `public/file.svg` | SVG | 391 B | none (grep) | **Unused** (CNA default) |
| `public/globe.svg` | SVG | 1,035 B | none | **Unused** (CNA default) |
| `public/next.svg` | SVG | 1,375 B | none | **Unused** (CNA default) |
| `public/vercel.svg` | SVG | 128 B | none | **Unused** (CNA default) |
| `public/window.svg` | SVG | 385 B | none | **Unused** (CNA default) |
| OG images (4) | Generated PNG via `next/og` | 1200×630 at build | `/opengraph-image`, `/dev/...`, `/design/...`, `/community/...` | Generated, no raster files on disk |
| Inline SVG art | JSX | Orb mascot (200×200 viewBox), folder (136×108), headphones/beret/megaphone, mini Orb, vinyl/ticket/ball (favourites), designer cursors, home paint/selection frames | respective components | Inline, no asset files |
| Briefs referenced but missing | — | `prompt-style.txt` not found in project, Desktop, Documents, Downloads or OneDrive (searched depth 4–5) | — | **Not present** [V]; cannot verify its requirements |
| Project screenshots, showreel video/poster, work gallery media, polaroid photos, hobby data | — | not present; only `[PLACEHOLDER: ...]` strings in `content/*.ts` | Gated components return `null` | Missing (documented in `CONTENT_TODO.md`) |

No fonts are committed; the Google font is fetched/optimized by `next/font` at build.

---

## 8. RESPONSIVE DESIGN AUDIT

> **No browser preview tool was available** in this session. Everything below is **[I] code-based inference** unless marked [V]. Must be confirmed visually on a running dev server.

**Breakpoints used (Tailwind defaults, no custom config):** `sm 640`, `md 768`, `lg 1024`.

| Area | Code behaviour | Risk / suspicion |
|---|---|---|
| Global | `body { overflow-x: hidden; font-size: clamp(17px, …18px) }`; `html`/body `h-full/min-h-full`; `WorldShell` `overflow-x-clip`; `main.pt-20` | `w-screen` full-bleed sections (`DesignHero`, `CrossingTapes`) are `100vw` which includes the classic scrollbar width on desktop → up to ~15px overflow, masked by `overflow-x-clip`/`body` hidden [I] |
| Navbar | fixed top-4 centered, `max-w-[calc(100vw-1rem)]`, items `px-2.5 text-xs sm:px-4 sm:text-sm` | Fits 360px by estimate (~300px total). Indicator position computed once per `activeWorld` change — **not recomputed on resize or after webfont swap** → highlight can drift/mis-size. `overflow` not set. |
| Home ≥1024 (1440×900) | `lg:h-[calc(100svh-5rem)]` = 820px at 900 viewport. Fixed children: top bar w/ Orb 156px; hero = h1 (116px, `-mb-28` = −112px overlap) + photo `52vh` = 468px capped 480 + subline; folders ≈ 108 SVG + label + link padding ≈ 150px; py-4 (32) + gaps (32) | Estimate ≈ 156 + (116−112) + 468 + 40 + 150 + 64 ≈ **882px > 820px** → likely overflows the fixed-height section into the footer / pushes folders below the fold at 1440×900. Worse at 1024×768 (photo 52vh=399; available height 688). **[I] high-priority check** |
| Home 768–1023 | Stacks vertically, mascot 156px, 3-col folders from ≥640, photo `sm:h-[420px] w-[350px]`, h1 5.5rem | Page scrolls; large vertical length but no fixed height. |
| Home ≤640 (390/360) | Top bar mascot 100px; h1 3rem (48px); photo 240×290; folders 1 col; dot grid 24px; `px-4` | Content height ≈ 100 + 48 + 290 + ~1100 (3 folders w/ peek cards gap) → long scroll, acceptable. Peek cards absolute `-top-4` above folder may collide with previous folder label/active z-30; `touch-none` on mascot blocks scroll if finger starts on Orb. Custom cursor label hidden `<md`. |
| Touch tablets ≥768 | Cursor label wrapper is `hidden md:block` (visible), but positioning effect only runs for `pointer: fine`; `onMouseEnter` (fired on tap for touch) sets label state → **"Open" pill stuck at fixed (0,0)** top-left [I]. |
| Dev page | Single column until `md` hero row, `lg` journey 2-col; hero title `type-hero` min 40px; blobs blur-3xl inside overflow-hidden | Fine by inspection. StackArena pills draggable on touch → Draggable applies `touch-action: none` to pills → touching a pill blocks page scroll. |
| Dev ProjectsStack (future data) | ≥768 pinned deck with cards `absolute`; wrapper `md:min-h-[460px]`; card content can exceed 460px on narrow widths | Pinned area height is min 460px but absolute cards don't stretch it → possible overlap/clipping if card taller than stack [I]. |
| Design page (1440) | Headline `sm:text-[12vw]` = ~173px at 1440; grid `1.25fr/0.75fr` inside `max-w-[1440px]`; "that moves" is a block span | "that moves" at ~173px is ~800–900px wide vs left column ≈ 780px → may wrap to two lines ("that"/"moves") increasing hero height; check for overflow. At 1024: 12vw=123px, column ≈ 560px → almost certainly wraps or overflows [I]. |
| Design 390/360 | `text-[14vw]` ≈ 54.6/50.4px; tool stickers shown as flex-wrap chips; portrait `h-[44vh] min-h-[300px] max-w-[380px]`; tapes full-bleed rotated | Tapes end-to-end via `w-screen`; rotation clips ~1–2px corners by wrapper `overflow-hidden` (probably imperceptible). Sticker pills wrap. |
| Design WorkGallery (future) | ≥768 horizontal pinned rail with `md:w-[380px]` cards; mobile grid | `useGSAP` dependencies `[filter]` re-creates pin; modal has no internal scroll and content can exceed short viewports. |
| Community | Hero card; grids `sm:grid-cols-3`; StoryPath: desktop alternating 44%-width cards with centre path; `<md` single column with fixed left line | Fine by inspection. StoryPath SVG stretches a fixed 1000-unit path to full list height (`preserveAspectRatio="none"`) so wave count is constant; if list grows very tall curves elongate. |
| Footer | `md:grid-cols-2`, email row `flex-wrap`, copy button, LinkedIn | At 360: email `mdimtiyazalam865@gmail.com` at `text-base` ≈ 250px fits 360−48; copy button wraps below. |

---

## 9. TECHNICAL QUALITY

| Topic | Findings |
|---|---|
| TypeScript | `strict: true`; no `any`, no `@ts-ignore`/`@ts-expect-error`; explicit interfaces for content types; `satisfies` used for content arrays. Clean `tsc` [V]. `allowJs: true` is enabled though project is TS-only. `target: ES2017`. |
| Hooks / component complexity | Largest: `Mascot.tsx` (875 lines, forwardRef + 8 animations + timers + Draggable + imperative handle), `HomeExperience.tsx` (451 lines, 8 handlers inline), `WorkGallery.tsx` (304). Cleanup generally present for listeners/Draggables/intervals via `useGSAP`; missing cleanup for a few `setTimeout`s (`HomeExperience.tsx:104`, `SiteFooter.tsx:39`, `DesktopFolder.tsx:74`) and Mascot's speech timer in the early-return branch of its main `useGSAP` (`Mascot.tsx:425-431`). |
| Client/server boundaries | Routes are server components; nearly every section is `"use client"` even when stateless (`CommunityHero.tsx:1`, `DesignHero.tsx:1`, `CommunityRoles`/`DevJourney`/`ClientsSection`/`CommunityInvite` correctly stay server). Root layout wraps everything in 4 client providers/components (`SmoothScrollProvider`, `WorldShell`, `SiteNav`, `SiteFooter`), so GSAP + Lenis ship on every route. |
| Images | Only `headshot.png` via `next/image` with `fill`, `sizes`, `priority`, `alt` [V]. Placeholder galleries use raw `<img>` with eslint-disable when data arrives (no dimensions/optimization). |
| Fonts | `next/font/google` self-hosts at build; `display: swap`; warning about missing override metrics means **no adjusted fallback font is generated** → higher layout shift risk before swap [V warning / I impact]. Font width change after load can also misalign the nav indicator (computed at mount). |
| Lazy loading | No `next/dynamic`; `video preload="none"`; modal content mounts on demand; sections gated by placeholders return `null` before rendering DOM. |
| Accessibility | Positives: semantic `header/nav/main/footer/section/article/ol`, single `h1` per page, `aria-label` on nav, `aria-current`, `aria-pressed`, `role=status aria-live` speech bubbles, accessible modal with focus trap/Esc/focus restore, keyboard handlers on Orb/photo/Preloader, global `:focus-visible` outline, `aria-hidden` on decorative SVGs. Gaps: no skip-to-content link; small text at `opacity-55..65` on white (12–14px) likely below 4.5:1 contrast; `ScrollStatement` text is 55% opacity without JS; Preloader doesn't make background `inert` or trap focus; copy-email confirmation not announced via live region; Mascot `role=button` with `aria-label` always mentions drag; Home photo `role=button` wrapping an `<Image alt=name>` is okay but redundant; `svg aria-label` without `role="img"` in `FavouriteObjects.tsx:73,96,139`; duplicate Mascot instances are both focusable (one CSS-hidden via `display:none` on one — hidden one is not focusable, fine). |
| SEO | Per-page `title`/`description`/canonical/OG/Twitter; `metadataBase` set per world page; sitemap + robots + JSON-LD Person. Gaps: root layout metadata has no `metadataBase` (build warning; affects not-found OG resolution); no `title.template`; OG images have no `alt` export; canonical URLs point to production subdomains even when browsing localhost/preview [I, expected]. |
| Navigation / links | Internal via `next/link` (route paths) or `<a>` absolute on custom domain; `#contact` anchor exists on every page; external links use `target=_blank rel="noopener noreferrer"` (footer LinkedIn, Orbit role). `ProjectsStack` live URL is non-clickable text. Proxy misses `/robots.txt` and `/sitemap.xml` on subdomains (see P1-4). |
| Error handling | `not-found.tsx` exists; no `error.tsx`/`global-error`. Clipboard failure silently does nothing. No runtime error boundaries beyond Next defaults. |
| Hydration risks | Low. SSR-unsafe values are deferred via effects (`Preloader` visibility, `Mascot` reduced-motion) or `useSyncExternalStore` with stable server snapshots (hostname `""`, touch `false`). Consequence: on custom domain, nav/folder hrefs switch from route paths to absolute subdomain URLs after hydration (no mismatch, but a race for clicks before hydration resolves to native path nav). |
| Performance | Bundle includes unused GSAP plugins (`SplitText`, `Flip`). Duplicate Mascot instances multiply window `pointermove` listeners, intervals, Draggables and GSAP contexts (Home 2, Dev 2, Community 2). `Mascot`'s main `useGSAP` lists `showSpeech` in dependencies; `showSpeech` changes when `costume` changes → **full GSAP re-initialisation on every folder hover/costume change** (`Mascot.tsx:94-106, 584-597`). `HomeExperience` curtain animates layout props (`top/left/width/height/borderRadius`) rather than transforms (`HomeExperience.tsx:239-251`). `blur-3xl` blobs are 320px blurred layers ×3. All pages are static HTML (good TTFB). |
| Console errors | None observed at build/type/lint level [V]. Runtime console not inspected [U]. |

**Config files checked:** `next.config.ts` (only flags + Turbopack CSS loader; no images/headers/redirects), `tsconfig.json`, `eslint.config.mjs` (flat config: `core-web-vitals` + `typescript`, global ignores), `proxy.ts`, `.gitignore` (ignores `.env*`, `.next`, `next-env.d.ts`), `package.json`. No `tailwind.config.*`, `postcss.config.*`, middleware, env, Dockerfile, vercel config or `.github/`.

---

## 10. DEPENDENCY ANALYSIS

| Package | Version | Purpose | Where used | Importance |
|---|---|---|---|---|
| `next` | 16.5.3 | Framework, App Router, `next/font`, `next/image`, `next/og` | everywhere | Critical |
| `react` / `react-dom` | 19.3.1 | UI runtime | everywhere | Critical |
| `gsap` | 3.15.1 | Core tweens/timelines, `quickTo` | all animated components | Critical to motion |
| `@gsap/react` | 2.1.2 | `useGSAP` scoping & auto-cleanup | all GSAP components | Critical to motion |
| `lenis` | 1.3.32 | Smooth scrolling, scroll locking for modal | `SmoothScrollProvider.tsx`, `WorkGallery.tsx` | High (desktop UX, all pages) |
| `tailwindcss` | 4.3.3 | Utility CSS | all JSX | Critical to styling |
| `@tailwindcss/turbopack` | 4.3.3 | CSS loader wired via `next.config.ts` `turbopack.rules` | `next.config.ts:9-12` | Critical to styling/build |
| `typescript` | ^5 (5.9.3) | Types | build | High |
| `eslint` / `eslint-config-next` | ^10 (10.17.0) / 16.5.3 | Lint | `npm run lint` | Medium |
| `@types/node` | ^20 | Node typings | TS | Low |
| `@types/react` / `@types/react-dom` | ^19 | React typings | TS | Low |

- **Unused packages:** none in `package.json` (all listed are referenced or dev tooling).
- **Duplicate functionality:** `@tailwindcss/turbopack` loader config is a non-standard setup for Tailwind v4 (normally `@tailwindcss/postcss`); it is intentional for this Next 16.5/Turbopack build and builds cleanly [V]. No icon/animation/UI duplicates.
- **Unused code from dependencies:** `SplitText` and `Flip` are registered in `lib/gsap.ts:5-9,15-22` but never invoked anywhere; `InertiaPlugin` is required implicitly by `inertia: true`.
- **Outdated/problematic:** none flagged by npm during audit (no `npm outdated` run). Next 16.5.3 / React 19.3.1 are current-generation; Tailwind v4 and ESLint 10 flat config are modern. `@types/node` ^20 while running Node 22 is a minor mismatch.
- **Critical to animations/routing:** `gsap`, `@gsap/react`, `lenis`; `next/link` + `next/navigation` + `proxy.ts` for routing; `content/*` + `lib/config.ts` for link targets.

---

## 11. BUGS & DESIGN ISSUES

Severity: **P0** critical/blocking · **P1** major functionality/UX/requirement · **P2** visual/quality inconsistency · **P3** minor.

> **No P0 issue was confirmed** by static analysis, typecheck, lint or production build. All routes build and prerender.

### P1

| ID | Issue | Route | Files / lines | Probable cause | Suggested fix (not applied) | Side effects / dependencies |
|---|---|---|---|---|---|---|
| P1-1 | **Home "one screen" stage likely overflows at 1024–1440 widths**, pushing folders into/over the footer or below the fold | `/` | `HomeExperience.tsx:280-303, 311-330, 422-447` | Fixed `lg:h-[calc(100svh-5rem)]` with `justify-between` while children (156px Orb, 52vh photo, folders) exceed available height; no `min-h`/`overflow` strategy | Verify at 1440×900, 1366×768, 1024×768; clamp photo with `max-h` tied to remaining space or allow natural height on short viewports (e.g. `lg:min-h-…` + `max-h` on photo) | Touches the core home composition; must retest the folder drag/curtain rect math after any layout change. [I] |
| P1-2 | **Duplicate live Mascot instances** (2 per hero on Home/Dev/Community) each attach window `pointermove`, intervals, Draggables and GSAP contexts; plus Mascot's main `useGSAP` re-initialises whenever `costume` changes (every folder hover) | `/`, `/dev`, `/community` | `HomeExperience.tsx:296-302`; `DevHero.tsx:106-112`; `CommunityHero.tsx:49-55`; `Mascot.tsx:94-106, 421-598` (deps at 584-597) | Breakpoint-based size swap via `sm:hidden`/`hidden sm:block` duplicates mounted components; `showSpeech` in dependency array depends on `costume` | Render one Mascot with responsive size (container query or CSS scale), and remove callbacks that depend on `costume` from `useGSAP` deps (use refs) | Fixing deps may change how spoken lines update; verify drag position persists across hover; check dropped performance after removing duplicate listeners. [I/V code] |
| P1-3 | **Footer lacks links/doors to the other worlds** (original brief §7; v2 A1 implies world cards existed) | all | `SiteFooter.tsx:45-117` | Footer only implements "Say hi", email copy, LinkedIn, copyright | Add world navigation cards filtered to exclude the active world, using `getWorldHref` + `WORLDS` | Must stay consistent with subdomain/local href logic (`SiteNav` pattern). Content/design decision needed. [V] |
| P1-4 | **Subdomain proxy rewrites metadata routes to non-existent paths** (`dev.imtiyazalam.com/robots.txt` → `/dev/robots.txt` 404; same `sitemap.xml`, and any future `/public` file without a listed extension) | production subdomains | `proxy.ts:24-33, 38-42` | `matcher` negative lookahead excludes only `api`, `_next/static`, `_next/image`, `favicon.ico`, and png/jpg/jpeg/svg/webp/mp4/woff2 | Exclude `robots.txt`, `sitemap.xml`, `opengraph-image`, `icon` (or rewrite only page navigations) in matcher or early-return for file-like paths | Proxy runs per request; test all subdomains after change. [I, high confidence] |
| P1-5 | **Custom cursor label stuck at top-left on touch tablets ≥768px** | `/` | `HomeExperience.tsx:52-57, 267-275`; `DesktopFolder.tsx:161-168` | Label wrapper is visible from `md` (`hidden md:block`) but only positioned when `pointer: fine`; touch tap can fire `mouseenter` and set label to "Open" | Hide with `pointer-fine:` / render only when fine pointer detected; clear label when not fine pointer | Visual only. [I] |
| P1-6 | **Typography redesign requirement not fully met** — one clamp scale exists but most headings/body sizes bypass it; body copy frequently 12–14px instead of 17–18px | all | `globals.css:11-16, 61-95`; e.g. `DevJourney.tsx:13, 30`, `CommunityRoles.tsx:11, 31`, `ScrollStatement.tsx:81`, `DesignHero.tsx:66`, `HomeExperience.tsx:311`, `SiteFooter.tsx:64, 104` | Incremental implementation: tokens added but components kept bespoke Tailwind sizes | Systematically map each text role to `.type-*` or enforce the scale in Tailwind `@theme` font-size tokens | Broad visual change; needs per-page screenshot QA. [V code] |
| P1-7 | **Home folder→page transition only partly implements v2 section D** — flap does not open on click, cards don't burst out, no single card grows; instead the whole folder rectangle morphs into the curtain | `/` | `HomeExperience.tsx:172-252` | Curtain tween uses `folderEl.getBoundingClientRect()` and layout props | Rebuild transition per brief (flap open → cards burst → one card scales to fullscreen accent → wipe), using transforms/FLIP | High risk; must preserve modifier-click, new-tab, reduced-motion and back-button behaviour. [V] |
| P1-8 | **Missing v2 Home features:** no draggable fact stickers (React Hyderabad / Stellar Ambassador / Mark Icon); Orb hover reaction is only a 45% dock slide + costume change, not "runs over, peeks in"; folder content is 3 hover-only peek cards | `/` | `HomeExperience.tsx:128-170, 288-303`; `DesktopFolder.tsx:171-190` | Not yet built | Add draggable sticker components with real facts; enhance Orb hover choreography | New content/asset decisions; avoid blocking mobile scroll. [V] |
| P1-9 | **StorySystem is no longer a pinned/stacking system** (v2 Round 2 asks cards that stack as you scroll) and its current entrance slide is a generic scroll fade-y | `/design` | `StorySystem.tsx:28-42, 55-75` | Earlier broken pin was replaced by a simple one-shot entrance | Implement scroll-stacked cards (transform/opacity, matchMedia gated ≥768, reduced-motion fallback) | Data-gated none; affects Section length & ScrollTrigger refresh. [V] |
| P1-10 | **Dev page and Community page still use the same hero-card + sections + footer layout** that v2 Round 2 explicitly replaces ("editor-like playground"; per-page layouts) | `/dev`, `/community` | `DevHero.tsx:69-114`, `CommunityHero.tsx:11-57`, page wrappers `app/dev/page.tsx:17`, `app/community/page.tsx:17` | Round 2 not started | Redesign per world layout briefs | Large redesign scope. [V] |

### P2

| ID | Issue | Route | Files / lines | Cause | Suggested fix | Side effects |
|---|---|---|---|---|---|---|
| P2-1 | Hard-coded scroll statement copy diverges from `content/dev.ts` and is ungrammatical ("and shipping React + Next real products … Three.js, and generative AI. AI-First") | `/dev` | `ScrollStatement.tsx:8-34, 78`; `content/dev.ts:15-16` | Sentence split into word/chip tokens by hand | Restructure token model in content (ordered parts) and fix grammar | Changing chips layout; metadata description still uses `DEV_CONTENT.scrollStatement`. [V] |
| P2-2 | Build warning: no root `metadataBase` → OG/Twitter URLs for routes without page metadata (404, root) resolve against `http://localhost:3000` | build / `_not-found` | `app/layout.tsx:16-20`; `lib/seo.ts:20` | Pages set `metadataBase` per page, layout doesn't | Set `metadataBase: new URL(\`https://${SITE_DOMAIN}\`)` in root metadata | Requires `SITE_DOMAIN` env; harmless for canonical subdomain pages. [V] |
| P2-3 | Build warning: no fallback font override metrics for Google Sans Flex (`Skipping generating a fallback font`) → possible FOUT/CLS; nav indicator measured with fallback font width and never re-measured after font load/resize | all | `app/layout.tsx:10-14`; `SiteNav.tsx:29-55` | Font metrics unavailable in build toolchain | Add `adjustFontFallback`/local font metrics or recompute indicator after `document.fonts.ready` and on `resize` | Indicator logic update. [V warning / I impact] |
| P2-4 | Dev hero card + community hero card pattern identical; per-page section spacing differs (Design `space-y-10 sm:space-y-14` vs Dev/Community `space-y-16 sm:space-y-24`); section heading sizes differ (`type-section` in footer/StorySystem/StoryPath vs `text-2xl sm:text-3xl` in Dev/Community) | all | `app/design/page.tsx:18` vs `app/dev/page.tsx:17`, `app/community/page.tsx:17`; `StorySystem.tsx:50` vs `CommunityRoles.tsx:11` | Incremental edits | Normalize section primitives (spacing + heading component/class) | Visual review required. [V] |
| P2-5 | Colour token inconsistency: unused `--accent-*` CSS vars; `WORLDS.community.text` `#141414` but components hard-code `#1C1B19`/`#141414`/`#C84E14`; `#EEF2F9`, `#FFFDF7`, `#FAFAF7`, `#111114`, `#FAF2F8`, `#F3EDE0` hard-coded inline; `app/icon.svg` & Preloader still `#FAFAF7` | all | `globals.css:3-9`; `lib/config.ts:26-87`; `CommunityHero.tsx:15-16`, `CommunityRoles.tsx:21,63`, `StoryPath.tsx:105`, `Preloader.tsx:117`, `DevHero.tsx:74` | Token layer only partly adopted | Single token source (CSS vars consumed by components or all via `WORLDS`) | Broad but mechanical. [V] |
| P2-6 | `app/favicon.ico` is still the create-next-app default alongside custom `app/icon.svg`; browsers may show the Next logo | all | `app/favicon.ico`; `app/icon.svg` | Never replaced | Replace/remove `favicon.ico` or regenerate from Orb | None. [V via git / I browser behaviour] |
| P2-7 | Mobile scroll trapping: `Mascot` root has `touch-none` (blocks page scroll when finger touches Orb); `StackArena` pills are touch-draggable (Draggable sets `touch-action: none`) unlike `PolaroidWall`, which explicitly disables drag on touch | `/`, `/dev` (and Mascot on all heroes) | `Mascot.tsx:603`; `StackArena.tsx:24-29`; contrast `PolaroidWall.tsx:26-29` | Inconsistent touch policy | Apply `touch-pan-y`/allow vertical pan on Mascot or disable drag on coarse pointers; decide policy for pills | Affects mascot drag on touch. [I] |
| P2-8 | Reduced-motion + gallery modal: background page is not scroll-locked because `stopScroll` is a no-op when Lenis was never created; modal has no own scrolling for short viewports | `/design` (when work items exist) | `SmoothScrollProvider.tsx:43-45, 89-95`; `WorkGallery.tsx:69-109, 162-222` | Lock relies solely on Lenis | Add `overflow:hidden` / `data-lenis-prevent` fallback and `overflow-y:auto` on modal panel | Modal focus/scroll behaviour. [I] |
| P2-9 | `DesktopFolder` drag is unbounded (can be dragged completely off-screen; springs back only on release) | `/` | `DesktopFolder.tsx:56-78` | No `bounds` passed | Add stage bounds or clamp | Drag feel changes. [V] |
| P2-10 | Design hero: no kinetic motion on headline; `380 × 60vh` label is static text (actual sizes are `h-[44vh]` mobile / `h-[60vh]` max 600px, max width 380); possible wrapping of `that moves` at 1024–1440 | `/design` | `DesignHero.tsx:66-69, 87, 105-107` | Static markup | Add kinetic type if required; make dimension label dynamic or decorative-remove | Visual only. [V label / I wrap] |
| P2-11 | `SiteNav` indicator not updated on viewport resize or font load; initial position computed at mount | all | `SiteNav.tsx:29-55` | Effect keyed only on `activeWorld` | Observe `resize` and `document.fonts.ready`, recompute | Needs cleanup. [I] |
| P2-12 | V2 micro-interaction gaps: no magnetic buttons; copy-email has no morph (only label swap to "Copied" + mini SVG SVG bounce); drawn underlines only on footer email/LinkedIn; decorative arrows remain (`↗`, `→`, `↓`, `↻`, `↺`); several all-caps micro labels remain | all | `SiteFooter.tsx:69-97`; `globals.css:97-119`; `WorkGallery.tsx:295-300`; `CommunityRoles.tsx:56, 78`; `CommunityInvite.tsx:24-29`; `PolaroidWall.tsx:159-176`; `app/not-found.tsx:45` | Partial implementation | Implement shared button/link primitives, magnetic hook, copy morph using real Orb; audit arrow usage | Style refactor. [V] |
| P2-13 | Content fields rendered nowhere: `HOME_CONTENT.subline`, `choices[].description`, `DEV/DESIGN/COMMUNITY_CONTENT.eyebrow` (still contain "World 01/02/03" badges), `PROFILE.fullBio`, `PROFILE.orbitRole`, `WORLDS.*.feel`, `contractWork[].artworkNote`; preloader/icon colours stale | all | `content/home.ts:12-18`, `content/dev.ts:14`, `content/design.ts:19`, `content/community.ts:19`, `content/profile.ts:27-28` | Content written ahead of design changes | Remove or re-wire to UI as design requires | Content editors expect edits to show; currently some do not. [V] |

### P3

| ID | Issue | Files | Notes |
|---|---|---|---|
| P3-1 | Dead/unused code: `SplitText` + `Flip` registered but unused; `MOTION.sceneDuration` unused; `--accent-*` CSS vars unused; `homeExperience` imports `WORLDS` (used) etc.; `Preloader` `orbRef` unused & `onComplete` prop never supplied; `ShowreelSection.tsx:98-110` unreachable placeholder branch; `WorkGallery.tsx:194-202` unreachable placeholder modal branch; `FavouriteObjects` always returns `null`; `MascotHandle`/`triggerState` unused | `lib/gsap.ts`, `Preloader.tsx:8,11,137`, `ShowreelSection.tsx:60-62`, `WorkGallery.tsx:22-25,111-113`, `FavouriteObjects.tsx:53` | Remove or wire up during redesign |
| P3-2 | Timer cleanup gaps: photo speech `setTimeout` (`HomeExperience.tsx:101-104`), copy-email reset (`SiteFooter.tsx:39`), folder drag-reset (`DesktopFolder.tsx:74-76`), Mascot speech timer in reduced/non-interactive branch (`Mascot.tsx:425-431`) | as listed | Minor state-update-after-unmount / rapid-click races (two quick photo clicks: first timer clears second bubble early) |
| P3-3 | Preloader doesn't lock scroll or hide background from keyboard/screen readers while overlay is open; Lenis can scroll underneath | `Preloader.tsx:105-118`, `SmoothScrollProvider.tsx` | Add `stopScroll` during preloader + `aria-modal`/`inert` or trap focus |
| P3-4 | Low-contrast small text: `opacity-55/60/65` on `#141414` for 10–14px labels (`CommunityRoles.tsx:56`, `DevJourney.tsx:27,54`, `WorkGallery.tsx:137,293`, `SiteFooter.tsx:111`, `CommunityHero.tsx`?), `ScrollStatement.tsx:84` opacity 0.55 without JS | as listed | Likely below WCAG AA 4.5:1; raise opacity or size |
| P3-5 | `ProjectsStack` (future data): live URL rendered as non-interactive `<span>` and screenshot as text placeholder; no `next/image`; no link fallback for placeholder; pinned stack wrapper `md:min-h-[460px]` can be shorter than real card | `ProjectsStack.tsx:89, 148-164` | Address when real projects are added |
| P3-6 | `next-env.d.ts` gets CRLF/LF warnings and `.gitignore` ignores it (Next regenerates); build rewrites `.next` and `next-env.d.ts` is checked in but ignored — no action needed, note for clean git | git status | — |
| P3-7 | `useSyncExternalStore` subscribe is a no-op for `hostname` / `isTouchDevice` in `HomeExperience.tsx:40-49` and `SiteNav.tsx:23-27`: values don't react to viewport/touch-mode changes mid-session | as listed | Replace with resize/matchMedia listeners if needed |
| P3-8 | Raw `<img>` with eslint-disable in `WorkGallery` / `PolaroidWall` will bypass `next/image` once real assets land | `WorkGallery.tsx:213-218, 280-286`, `PolaroidWall.tsx:150-156` | Migrate when adding assets |
| P3-9 | `SmoothScrollProvider` sets `gsap.ticker.lagSmoothing(0)` globally and never restores it; `WorldShell` writes `document.documentElement.dataset.world` which no CSS reads; `WorldShell` wipe tween has no cleanup on unmount | `SmoothScrollProvider.tsx:62`, `WorldShell.tsx:14-47` | Trivial |
| P3-10 | 404 page and `CommunityInvite` use bespoke type sizes instead of `.type-*`; `FavouriteObjects` SVGs use `aria-label` without `role="img"` | `app/not-found.tsx:16-19`, `CommunityInvite.tsx:16`, `FavouriteObjects.tsx:73,96,139` | Included in typography/a11y cleanup |

*(Mascot idle threshold is 12s in code at `Mascot.tsx:137` vs 4s in the original brief — this matches v2's "not asleep in the first 10 seconds", so it is treated as an intentional change, not a bug.)*

---

## 12. PROJECT REQUIREMENTS & DESIGN BRIEFS

Source documents read:
- `C:\Users\pc\Desktop\imtiyaz-portfolio-antigravity-prompt.md` (original build brief, 122 lines)
- `C:\Users\pc\Desktop\redesign-prompt-v2.md` (redesign direction, 47 lines)
- `prompt-style.txt` — **not found** in the project or likely Desktop/Documents/Downloads/OneDrive locations [V search]; its requirements cannot be verified.
- `CONTENT_TODO.md` (in-project placeholder register)

Priority per instructions: `prompt-style.txt` (absent) > `redesign-prompt-v2.md` > original brief. Full matrix in `REDESIGN_GAP_ANALYSIS.md`. Summary:

- **Implemented:** white theme + Google Sans Flex via `next/font`; CSS clamp scale defined; home desktop concept with dot grid, large name, cutout headshot, 3 original layered SVG folders in blue/pink/orange with labels; folder hover/focus flap tilt + peek cards + lift + Orb costume/dock move; folder drag with spring-back and click guard; touch tap opens folder; curtain transition (~0.92s total incl. wipe) with back/new-tab/direct-URL/reduced-motion fallback; Orb bigger (156px), follows cursor, throwable, 12s idle; sliding nav highlight; copy-email text swap + mini Orb bounce; StoryPath continuous SVG path; CrossingTapes full-bleed (w-screen); StorySystem simplified (no longer broken pinned); Dev/Design scroll statement reaches opacity 1 in code; all pages white; footer colours corrected in code; empty data sections hidden (`ProjectsStack`, `WorkGallery`, `ShowreelSection`, `PolaroidWall`); placeholder register exists.
- **Partial:** typography scale adoption; footer world doors absent; transition choreography (no flap open/card burst/card grow); Orb hover "runs over, peeks in"; copy-email morph; drawn underlines; arrows/all-caps removal; Dev/Design/Community layouts still template-like; Design story system not stacked; mobile touch policies; reduced-motion modal scroll lock.
- **Missing:** draggable real-fact stickers on home; magnetic buttons; "sticker peel on hover" on community; editor-like `/dev` playground & expandable journey list; per-page distinct layouts (Round 2); `prompt-style.txt` refinements unknown; all real project/design/community media and hobby data.
- **Contradictions with latest:** original brief's dark design world / per-world background colours and home yellow circle + page tint were superseded by v2 all-white; original 4s idle + Flip transition were superseded/replaced (12s idle, curtain); unused content still contains old "World 01/02/03" eyebrows.
- **Unverifiable:** anything requiring the missing `prompt-style.txt`, real media content, real browser rendering (visual regressions, runtime console, Lighthouse, actual performance), and production subdomain deployment behaviour.

---

## 13. ARCHITECTURE & DEPENDENCY MAP

```mermaid
flowchart TD
  subgraph Build["Config / Platform"]
    NC[next.config.ts<br/>cacheComponents + partialPrefetching + turbopack CSS] --> APP
    TS[tsconfig.json<br/>@/* alias] -.-> APP
    PX[proxy.ts<br/>subdomain rewrites] --> ROUTES
  end
  subgraph App["app/ (server components)"]
    L[layout.tsx<br/>Google_Sans_Flex + JSON-LD] --> SP
    L --> WS
    L --> NAV
    L --> FOOT
    ROUTES[page.tsx routes] --> L
  end
  subgraph Client["components/ (client where marked)"]
    SP[SmoothScrollProvider<br/>Lenis + gsap.ticker + Context] --> GSAP
    WS[WorldShell<br/>main.pt-20 + wipe]
    NAV[SiteNav<br/>sliding indicator]
    FOOT[SiteFooter<br/>#contact]
    HOME[HomeExperience] --> PRE[Preloader] & DF[DesktopFolder] & FO[FavouriteObjects] & ORB[Mascot]
    DEV[DevHero/ScrollStatement/StackArena/ProjectsStack/DevJourney] --> ORB
    DES[DesignHero/CrossingTapes/ShowreelSection/WorkGallery/StorySystem/ClientsSection] --> ORB
    COM[CommunityHero/CommunityRoles/PolaroidWall/StoryPath/CommunityInvite] --> ORB
    WG[WorkGallery] -->|useSmoothScroll| SP
  end
  subgraph Core["lib/ + content/"]
    GSAP[lib/gsap.ts<br/>register plugins + MOTION] --> GSM[gsap + ScrollTrigger + Draggable + Inertia + SplitText* + Flip*]
    CFG[lib/config.ts<br/>WORLDS + SITE_DOMAIN + getWorldHref] --> NAV & FOOT & HOME & DEV & DES & COM & PX & SEO
    SEO[lib/seo.ts<br/>buildWorldMetadata + JSON-LD] --> ROUTES
    OG[lib/og.tsx] --> OGR[4x opengraph-image.tsx]
    CONTENT[content/*.ts] --> HOME & DEV & DES & COM & ORB & FOOT & SEO & OG
  end
```

**Runtime request flow (production custom domain):**
1. `https://dev.imtiyazalam.com/anything` → `proxy.ts` sees host `dev.imtiyazalam.com`, subdomain `dev` in map, pathname not starting `/dev` → rewrite to `/dev/anything` → Next renders `/dev` route (static shell) with shared layout; footer/nav links resolve to absolute subdomain URLs via `getWorldHref(world, hostname)`.
2. Direct `https://imtiyazalam.com/dev` also works (same route). Canonical/OG/sitemap URLs use subdomains (`lib/seo.ts:5-10`).
3. Client boot: `SmoothScrollProvider` creates Lenis + GSAP plugin registration → `WorldShell` syncs body colours and, if `sessionStorage.imtiyaz_wipe_accent` exists (set only by a Home folder click), plays the 0.34s reveal wipe → route sections mount GSAP contexts/Draggables → Mascot instances attach listeners.

**Interaction/data architecture:** all UI copy flows one-way `content/* → components`; navigation targets flow `lib/config.ts → components`; there is no state shared between routes except `sessionStorage` flags (`imtiyaz_preloader_seen`, `imtiyaz_wipe_accent`). The only cross-component runtime event is the `portfolio:play-video` window CustomEvent between video sections.

---

## 15. AUDIT LIMITATIONS

1. **No browser preview / dev server visual inspection was possible** (no browser or screenshot tool in this session). All visual, responsive, contrast, layout-overflow, console-error and animation-feel findings are **code-based inferences**, clearly marked [I]/[U]. A runtime pass at 1440, 1024, 768, 390 and 360 px is still required.
2. `prompt-style.txt` was **not found**; requirements from it could not be evaluated.
3. Real content assets (project screenshots, showreel, gallery items, polaroid photos, favourites) do not exist yet, so the data-gated sections (`ProjectsStack` with data, `ShowreelSection`, `WorkGallery`, `PolaroidWall`, `FavouriteObjects`) could only be reviewed as code, not rendered output.
4. Production subdomain behaviour (`proxy.ts`) was evaluated by reading code and route output, not by deploying.
5. Runtime performance (Lighthouse, bundle size, FPS) was not measured; only structural indications (duplicate Mascot instances, unused plugin imports, layout-prop tweens) were noted.
6. Running `npx tsc`, `npm run lint` and `npm run build` regenerated `.next/` build artifacts (ignored by git); no tracked source file was modified.
