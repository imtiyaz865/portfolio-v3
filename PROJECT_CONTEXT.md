# PROJECT_CONTEXT.md

Onboarding and working context for `imtiyaz-portfolio` — the personal portfolio of **Imtiyaz Alam** (Hyderabad, India): developer, designer/video editor, and community builder.

**Snapshot date:** 2026-12-23 · **Branch/commit:** only `29a0f21 Initial commit from Create Next App` exists; all portfolio work is uncommitted.
**Companion docs (all in project root):** `PORTFOLIO_AUDIT.md` (full audit & issues), `COMPONENT_MAP.md`, `DESIGN_SYSTEM.md`, `ANIMATION_MAP.md`, `REDESIGN_GAP_ANALYSIS.md`, and this file.

> Nothing in this audit changed a source file. `tsc`, `lint` and `next build` were run only to verify the current state (they refreshed ignored `.next/` artifacts).

---

## 1. What the project is

A four-"world" single-page-per-world portfolio:

| Route | World | Concept | Accent(s) |
|---|---|---|---|
| `/` | Home | Playful desktop: dot grid, large name behind cutout headshot, 3 layered SVG folders (Development / Design and video / Community), Orb mascot | Yellow `#FFD43B` (Orb/folders use world accents) |
| `/dev` | Development | "Self-taught. Shipping anyway." — hero light field, scroll statement, draggable stack pills, (hidden) projects deck, journey + certifications | Blue `#3D5AFE`, orange `#FFB86B`, lilac `#C8A8FF` |
| `/design` | Design & video | "Design that moves" — giant two-tone headline, selection-box portrait, crossing tapes, showreel (hidden), work gallery (hidden), 4-step story system, clients | Pink `#FF4FD8`, yellow `#FFE14D`, cyan `#52E0FF` |
| `/community` | Community | "I get developers into one room." — notebook hero, roles, polaroid wall (hidden), continuous-path story, yellow invite | Orange `#FF7A3D`, green `#35C77B`, yellow `#FFD43B` |

Every page also has the shared floating pill nav (`Home / Dev / Design / Community / Contact`) and a `#contact` footer ("Say hi.", email + copy, LinkedIn). The mascot **Orb** appears on every page wearing a world-specific costume (headphones / beret / megaphone).

Production intent: custom domain (default `imtiyazalam.com`, env `NEXT_PUBLIC_SITE_DOMAIN`) with subdomains `dev.`, `design.`, `community.` rewritten by `proxy.ts` to the route paths; local dev uses plain paths. Canonical/OG/sitemap URLs already use subdomains.

---

## 2. Stack at a glance

- **Next.js 16.5.3** App Router, **React 19.3.1**, **TypeScript 5.9** strict.
- **Tailwind CSS v4.3.3** via `@import "tailwindcss"` + `@theme inline`; Turbopack CSS loader `@tailwindcss/turbopack` (no `tailwind.config`, no `postcss.config`).
- **GSAP 3.15.1** + `@gsap/react` 2.1.2 (`useGSAP`) with ScrollTrigger, Draggable, InertiaPlugin; SplitText + Flip are registered but unused.
- **Lenis 1.3.32** smooth scroll driven by `gsap.ticker`, integrated with ScrollTrigger.
- **next/font/google** → Google Sans Flex only; **next/image** → `public/headshot.png` only.
- Next flags: `cacheComponents: true`, `partialPrefetching: true` (see bundled Next docs; `partialPrefetching` requires `cacheComponents`).
- No UI/icon/animation libraries, no backend, no API routes, no global state library. Browser persistence: `sessionStorage` keys `imtiyaz_preloader_seen` and `imtiyaz_wipe_accent`.

---

## 3. Source of truth & directory map

| Layer | Location | Responsibility |
|---|---|---|
| Routes / metadata | `app/` (`page.tsx`, `dev/`, `design/`, `community/`, `not-found.tsx`, `robots.ts`, `sitemap.ts`, `opengraph-image.tsx` ×4, `layout.tsx`, `globals.css`, `icon.svg`, `favicon.ico`) | Server components; each page exports `metadata` via `buildWorldMetadata` and renders client sections |
| Components | `components/` (`SmoothScrollProvider`, `WorldShell`, `SiteNav`, `SiteFooter`, `home/`, `dev/`, `design/`, `community/`, `mascot/Mascot.tsx`) | All UI and animation logic |
| Content | `content/` (`profile.ts`, `home.ts`, `dev.ts`, `design.ts`, `community.ts`, `mascot.ts`, barrel `index.ts`) | Typed copy/data — edit here; gated sections hide when placeholders |
| Core lib | `lib/config.ts` (`WORLDS`, `SITE_DOMAIN`, `getWorldHref`, `getWorldFromPathname`), `lib/seo.ts`, `lib/og.tsx`, `lib/gsap.ts` | Palette/domain/link resolution, metadata/JSON-LD, OG rendering, GSAP registration |
| Proxy | `proxy.ts` | Subdomain → route rewrites (`dev|design|community` and `*.localhost`) |
| Assets | `public/headshot.png` (only used asset; 1600×1600 RGBA, ~1.3 MB) + 5 unused CNA SVGs | See audit §7 |
| Docs / meta | `CONTENT_TODO.md`, `README.md` (stale create-next-app text), `AGENTS.md` (Next agent rules), root configs | — |

**Data flow:** `content/*` and `lib/config.ts` are read by components/lib; no runtime data fetching. Only cross-component runtime event: `window` CustomEvent `portfolio:play-video` (video pause coordination).

**Next.js 16 notes for future work:** `proxy.ts` replaces `middleware.ts`; `cacheComponents` causes hidden routes to be preserved with `<Activity>` (effects clean up on hide and re-run on show); `partialPrefetching` is valid only with cacheComponents. Check `node_modules/next/dist/docs/` before using unfamiliar APIs.

---

## 4. Briefs & priorities

| Priority | Document | Location | Status |
|---|---|---|---|
| 1 | `prompt-style.txt` | **Not found** anywhere searched | ❓ Unknown requirements — do not assume; ask the owner for it |
| 2 | `redesign-prompt-v2.md` | `C:\Users\pc\Desktop\redesign-prompt-v2.md` (outside repo) | Read; Round 1 + Round 2 + micro-interactions. Supersedes original brief where they conflict |
| 3 | `imtiyaz-portfolio-antigravity-prompt.md` | `C:\Users\pc\Desktop\imtiyaz-portfolio-antigravity-prompt.md` (outside repo) | Read; original build brief. Dark design world, yellow circle, Bricolage/Instrument fonts, per-world backgrounds, Flip page transition and 4s idle are **superseded** by v2 |

Also in-project: `CONTENT_TODO.md` (placeholder register).

**Core v2 direction:** keep content, routes, proxy, SEO and Orb; all pages white `#FFFFFF` with `#141414` text; Google Sans Flex for everything; one fluid clamp scale; no "WORLD 0x" badges / all-caps eyebrows / decorative arrows; Home as a playful desktop with folders and a ~0.9s folder→page transition; each inner page gets its own layout (Dev = editor-like playground; Design = big kinetic type + full-width tapes + stacked story cards; Community = notebook, sticker peel, one continuous path); empty sections hidden, never invent content; micro-interactions (magnetic buttons, sliding nav highlight, copy email morph + Orb celebration, drawn underlines, custom cursor label on fine pointers only, transform/opacity only, keyboard + reduced-motion respected).

---

## 5. Current verified state

| Check | Command | Result |
|---|---|---|
| Types | `npx tsc --noEmit` | exit 0 |
| Lint | `npm run lint` | exit 0, clean |
| Build | `npm run build` | exit 0; 14 static pages prerendered (`/`, `/_not-found`, `/community`, `/design`, `/dev`, 4× `opengraph-image`, `/icon.svg`, `/robots.txt`, `/sitemap.xml`, static resource routes); `ƒ Proxy (Middleware)` dynamic |

**Build warnings (both unresolved):**
1. `metadataBase property in metadata export is not set … using "http://localhost:3000"` — root layout metadata lacks `metadataBase` (world pages set it).
2. `Failed to find font override values for font 'Google Sans Flex'. Skipping generating a fallback font.` — no metric-matched fallback → FOUT/CLS risk, and the nav indicator is measured with the fallback font.

**Implemented vs not (short form; full matrix in `REDESIGN_GAP_ANALYSIS.md`):**
- ✅ White theme everywhere; Google Sans Flex; clamp tokens defined; Home desktop with folders/peek cards/drag spring-back/curtain wipe + WorldShell arrival wipe (~0.92s); sliding nav indicator; continuous SVG StoryPath; full-bleed CrossingTapes; scroll statement reaching full opacity; footer colours fixed; empty sections hidden; placeholder register; focus outline; metadata/OG/robots/sitemap/JSON-LD; proxy rewrites.
- 🟡 Typography token adoption (~30%); footer world doors missing entirely; transition lacks flap-open/card-burst/card-grow (curtain expands from folder rect); Orb hover only docks 45% + costume pop; copy-email label swap + mini Orb SVG bounce (no morph); link underlines only on footer; some arrows/uppercase labels remain; Home one-screen fit at ≥1024 likely overflows; Mascot duplicated per hero and re-initialised on costume change; type-scale and per-page layout fall short of v2 Round 2; reduced-motion modal scroll lock gap.
- ❌ Draggable real-fact stickers on Home; magnetic buttons; Dev editor-like playground + expandable journey; Design kinetic headline + stacked story cards; Community sticker peel; per-page distinct layouts (Dev/Community share hero-card pattern); prompt-style.txt compliance unknown; all real media content (projects, showreel, work gallery, polaroids, favourites).

**Git warning:** only the CNA initial commit is tracked; the whole portfolio (app pages, components, content, lib, proxy, headshot, CONTENT_TODO) is modified/untracked. Snapshot/commit before starting redesign work. Do not commit as part of analysis-only tasks unless asked.

---

## 6. Known risks to check first in a browser

1. **Home at 1440×900 / 1024×768:** `lg:h-[calc(100svh-5rem)]` + `justify-between` with 156px Orb, 52vh photo (≤480px), big h1 and folders — estimated content exceeds the fixed height → folders pushed below fold / overlap footer [I].
2. **Mascot:** mounted twice per hero (CSS-hidden duplicate still runs GSAP/pointer listeners/Draggables); `useGSAP` deps include `showSpeech` (depends on `costume`) → whole setup reverts on every folder hover; `touch-none` blocks mobile scroll on Orb; idle is 12s (not brief's 4s, matches v2 "not asleep in first 10s").
3. **Subdomain proxy:** `matcher` doesn't exclude `robots.txt`, `sitemap.xml`, `icon` → on subdomains these may rewrite to `/dev/robots.txt` etc. (404) [I, high confidence].
4. **Design hero:** `text-[12vw]` "that moves" may wrap/overflow at 1024–1440 [I]; "380 × 60vh" label is literal static text; no kinetic animation.
5. **Touch tablets ≥768:** Home custom cursor label is `hidden md:block` but only positioned for `pointer: fine` → may stick at top-left [I].
6. **Nav indicator:** measured once per active-world change; not recomputed on resize or font load [I].
7. **Fonts warning** above; **root metadataBase** warning above.
8. **Content duplication:** `ScrollStatement` hard-coded TOKENS differ from `DEV_CONTENT.scrollStatement` and read ungrammatically; several hard-coded strings/components bypass `content/`; unused fields (`eyebrow`, `subline`, `description`, `fullBio`, `orbitRole`, `feel`).
9. **Dead code / stale tokens:** SplitText & Flip registered unused; unreachable placeholder branches in `ShowreelSection`/`WorkGallery`; `--accent-*` CSS vars unused; `#FAFAF7` in Preloader & `icon.svg`; `favicon.ico` still the Next default alongside custom `icon.svg`.
10. **Missing project folders/assets:** content placeholders reference `/media/...` while `CONTENT_TODO.md` mentions `/public/design/` and `/public/community/`; pick one convention before adding media (and switch raw `<img>` to `next/image`).
11. **Reduced motion:** gallery modal scroll lock only via Lenis (no-op when reduced); Polaroid flip transition not gated; most components read `matchMedia` once (only Mascot listens for changes); infinite marquee has no pause control.
12. **Drag:** `DesktopFolder` unbounded; `StackArena` and `Mascot` drag on touch can block page scroll; Draggables in `StackArena`/`Mascot`/`PolaroidWall`/`FavouriteObjects` don't refresh bounds on resize.

Full list with file paths, line refs, severity and suggested fixes: `PORTFOLIO_AUDIT.md` §11.

---

## 7. Open questions for the owner

1. **Where is `prompt-style.txt`?** It is the highest-priority brief and is absent from the project and searched Desktop/Documents/Downloads/OneDrive locations.
2. **Content timeline:** when will real projects, showreel, gallery items, polaroid photos, hobby favourites and the Orbit role be available? Confirm canonical media paths (`/media/...` vs `/public/design|community/...`).
3. **Footer world doors:** v2 A1 and the original brief imply world cards in the footer; current footer has none. Should they be restored, and should they exclude the active world?
4. **Subdomain strategy:** keep both direct routes and subdomains? Confirm production domain/env value; should canonical URLs stay subdomain-based on localhost/preview?
5. **Home choreography scope:** is the current curtain transition acceptable, or must the full flap-open → card-burst → card-grow → wipe sequence be built now?
6. **Touch policy:** should Orb and stack pills capture touch drags, or prioritise page scrolling on mobile?
7. **Deployment:** Vercel project / CI not configured in repo; confirm target and whether `.env` should be documented.
8. **Should the uncommitted work be committed** (or snapshotted into a branch) before redesign starts?

---

## 8. Commands

```bash
# from C:\Users\pc\Desktop\Protfolio V3
npm install            # dependencies (already installed)
npm run dev            # next dev (Turbopack) — http://localhost:3000
npm run build          # next build (production; prerenders 14 routes)
npm start              # next start (after build)
npm run lint           # eslint (flat config: next core-web-vitals + typescript)
npx tsc --noEmit       # typecheck (strict)
```

Local subdomain testing: `dev.localhost:3000`, `design.localhost:3000`, `community.localhost:3000` are handled by `proxy.ts` (`*.localhost`), or just use `/dev`, `/design`, `/community`.

Environment variable: `NEXT_PUBLIC_SITE_DOMAIN` (defaults to `imtiyazalam.com` when unset). No `.env*` file exists in the repo.

---

## 9. How to work on this project (recommended conventions)

**Content changes**
- Edit `content/*.ts`; keep the types in the same files. If you replace placeholders, remove the `isPlaceholder: true` flag so the gated sections render (and remember those code paths have not been exercised in the browser yet).
- Do not render `[PLACEHOLDER…]` strings; keep the "empty sections stay hidden" rule.
- Update `CONTENT_TODO.md` when placeholders are resolved.
- Prefer moving remaining hard-coded copy (listed in `PORTFOLIO_AUDIT.md` P2-1) into `content/` and removing/using currently dead fields.

**Component changes**
- Follow existing structure: server page (`app/*/page.tsx`) → client section components; world content from `content`; colours/links from `lib/config.ts` (`WORLDS`, `getWorldHref`) rather than hard-coded hex or host logic.
- Use `@/lib/gsap` imports (not direct `gsap`) so plugin registration stays consistent; wrap animations in `useGSAP` with a scope and cleanup; gate with `prefers-reduced-motion` (consider adding a shared hook).
- Use `next/image` for raster assets with explicit `sizes`/`alt`; use `next/link` for internal routes and the `getWorldHref`/external-anchor pattern for production subdomains.
- Respect accessibility baselines already present: real interactive elements, `:focus-visible` outline, `aria-*` on toggles/dialogs, speech bubbles as `role=status`.
- Fonts: only `Google_Sans_Flex`; type roles should use `.type-hero/section/card/body/small` (goal: consistent adoption).
- CSS: Tailwind v4 utilities + `globals.css`; avoid reintroducing old tokens (`#FAFAF7`, dark world backgrounds) or unused variables.

**Animation rules (from briefs)**
- Default ease `power3.out`; UI 0.2–0.4s; scenes 0.8–1.2s (see `MOTION` in `lib/gsap.ts`).
- Animate transform/opacity; clean up GSAP/ScrollTriggers; refresh after route change/font load; replace pinned/horizontal interactions with vertical on mobile; no smooth-scroll/pin/throw under reduced motion; content must remain visible without JS motion.
- One Mascot per page if feasible (use responsive sizing instead of two mounted instances); keep costume changes from tearing down the main GSAP context.

**Process**
- Run `npx tsc --noEmit`, `npm run lint`, `npm run build` before finishing; then visually verify at 1440, 1024, 768, 390, 360 widths in a browser (not possible in this audit environment).
- Do not modify existing files unless the task asks for implementation; analysis tasks in this project created only these six markdown docs.

---

## 10. Limitations of this audit context

- **No browser / screenshot tool** was available: every visual, responsive, overflow, contrast, animation-feel and runtime-console finding is **code-based inference**, not observed output. Only build/type/lint results and source/config facts are verified.
- **`prompt-style.txt` missing**, so highest-priority requirements are unknown.
- Data-gated sections (`ProjectsStack` with projects, `ShowreelSection`, `WorkGallery`, `PolaroidWall`, `FavouriteObjects`) could only be reviewed statically; their rendered behaviour is untested.
- Production `proxy.ts` behaviour was reviewed by code/build output, not deployed.
- No Lighthouse, bundle analysis or FPS measurements were performed.
- `npx tsc`, `npm run lint` and `npm run build` (run during audit) refreshed ignored `.next/` build artifacts; no tracked or untracked source file was changed by the audit.

---

## 11. Where to look next

| Question | Document / section |
|---|---|
| Full project audit, routes, responsive, tech quality, dependencies, all bugs, Mermaid architecture | `PORTFOLIO_AUDIT.md` |
| Which component does what, props/consumers, duplication | `COMPONENT_MAP.md` |
| Colours, type scale, layout, z-layers, per-world visual rules | `DESIGN_SYSTEM.md` |
| GSAP/Lenis/ScrollTrigger/Draggable inventory, cleanup, performance | `ANIMATION_MAP.md` |
| Requirement-by-requirement v2/original brief status and prioritized next work | `REDESIGN_GAP_ANALYSIS.md` |
| Onboarding, conventions, open questions, commands | this file |
