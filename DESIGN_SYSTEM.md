# DESIGN_SYSTEM.md

Current visual language of the portfolio as implemented in code (audit date 2026-12-23).
Nothing here is aspirational; items marked **Gap** differ from the v2 brief and are expanded in `REDESIGN_GAP_ANALYSIS.md`.

---

## 1. Colour

### 1.1 Global tokens

| Token | Value | Declared | Consumed |
|---|---|---|---|
| `--bg` | `#FFFFFF` | `app/globals.css:4` | `body { background-color: var(--bg) }` (`globals.css:41`) |
| `--text` | `#141414` | `globals.css:5` | `body { color: var(--text) }` |
| `--accent-home` | `#FFD43B` | `globals.css:6` | **not referenced anywhere** (duplicate of `WORLDS.home.colors.accents[0]`) |
| `--accent-dev` | `#3D5AFE` | `globals.css:7` | not referenced |
| `--accent-design` | `#FF4FD8` | `globals.css:8` | not referenced |
| `--accent-community` | `#FF7A3D` | `globals.css:9` | not referenced |

`WORLDS` in `lib/config.ts:26-87` is the *de facto* colour palette:

| World | `bg` | `text` | `accents` | `surface` | `border` |
|---|---|---|---|---|---|
| home | `#FFFFFF` | `#141414` | `["#FFD43B"]` | `#F6F6F4` | `rgba(20,20,20,0.12)` |
| dev | `#FFFFFF` | `#141414` | `["#3D5AFE", "#FFB86B", "#C8A8FF"]` | `#F2F4FA` | `rgba(20,20,20,0.12)` |
| design | `#FFFFFF` | `#141414` | `["#FF4FD8", "#FFE14D", "#52E0FF"]` | `#FAF2F8` | `rgba(20,20,20,0.12)` |
| community | `#FFFFFF` | `#141414` | `["#FF7A3D", "#35C77B", "#FFD43B"]` | `#FCF6F1` | `rgba(20,20,20,0.12)` |

**All four worlds now share a white background and near-black text** (v2 "every page is white" implemented). `WorldShell` (`components/WorldShell.tsx:14-18, 52`) hard-codes `bg-white text-[#141414]` on its wrapper and also writes `body.style.backgroundColor/color` from `WORLDS` on every route, so the two stay in sync only because every world is white.

### 1.2 Where colours are actually applied

| Usage | Values | Files |
|---|---|---|
| Body text | `#141414`, whites on dark/blue | everywhere |
| Muted text | `opacity-55/60/65/70/75/80` utilities on `#141414` or white | many components |
| Borders | `border-black/10`, `/12`, `/15`, `/20`, `border-black/25`; inline `WORLDS.*.border` | nav, cards, footer |
| Home stage background | `#FFFFFF` + inline `radial-gradient(rgba(20, 20, 20, 0.085) 1px, transparent 1px)` on a 24px grid | `HomeExperience.tsx:281-286` |
| Home folders | Accent[0] fills: dev `#3D5AFE`, design `#FF4FD8`, community `#FF7A3D`; stroke `#141414`; papers `#FFFFFF` | `DesktopFolder.tsx:204-252` via `WORLDS` |
| Home hero photo | white die-cut outline via stacked CSS `drop-shadow(3px 0 0 #fff)…` + `drop-shadow(0 14px 24px rgba(20,20,20,0.18))` | `HomeExperience.tsx:349` |
| Home accessories | headphones `#3D5AFE`; beret `#FF4FD8`; megaphone `#FF7A3D` / `#FFD43B` | `HomeExperience.tsx:353-412` |
| Dev hero background | **`#EEF2F9`** (hard-coded, not in `WORLDS`) | `DevHero.tsx:74` |
| Dev blobs | accents 0/1/2 at `opacity-35/45/45`, `blur-3xl` | `DevHero.tsx:82-96` |
| Stack arena | `WORLDS.dev.colors.surface` `#F2F4FA`; pills cycle white / `#3D5AFE` / `#FFB86B` / `#C8A8FF` | `StackArena.tsx:52-74` |
| Scroll statement chips | `#3D5AFE` (white text), `#C8A8FF`, `#FFB86B` (dark text) | `ScrollStatement.tsx:22-33, 92-97` |
| ProjectStack (future) | surface + accents + white cards | `ProjectsStack.tsx:92-163` |
| Design accents | pink `#FF4FD8` (headline line 2, frame border/handles), yellow `#FFE14D`, cyan `#52E0FF` stickers, `#FAF2F8` photo bg; tapes yellow/pink | `DesignHero.tsx`, `CrossingTapes.tsx` |
| Showreel / modal dark | `#111114` panels, `bg-black/92` modal backdrop, `#FFE14D` badge/accent | `ShowreelSection.tsx:96`, `WorkGallery.tsx:168-218` |
| StorySystem badges | design accents `#FF4FD8`, `#FFE14D`, `#52E0FF`, then pink again | `StorySystem.tsx:62-68` |
| Clients | `#52E0FF` dot, `#FAF2F8` chips, `#FF4FD8` and `#FFE14D` borders | `ClientsSection.tsx` |
| Community hero | bg **`#FFFDF7`** + `repeating-linear-gradient` lines `rgba(28,27,25,0.07)`; margin line `#FF7A3D/35`; sticker `#FFD43B` with `#1C1B19` border; note `#FBF8EF`, tape `#35C77B/60` | `CommunityHero.tsx:11-44` |
| Community role text | **`#C84E14`** (dark orange) | `CommunityRoles.tsx:63`, `StoryPath.tsx:105` |
| Community cards | `#FFFDF7` (what I do) / `surface` `#FCF6F1` (roles) / white (story cards) | `CommunityRoles.tsx:21, 52`, `StoryPath.tsx:93` |
| Polaroid (future) | wall `#FCF6F1`, tape `#FFD43B/80`, image bg `#F3EDE0`, caption bg `#FFFDF7` | `PolaroidWall.tsx:84, 142-170` |
| Community invite CTA | bg `#FFD43B`, text `#1C1B19`, button bg `#1C1B19` text `#FBF8EF` | `CommunityInvite.tsx:12-27` |
| Preloader | bg **`#FAFAF7`** (stale old home bg), balls `#3D5AFE`/`#FF4FD8`/`#FF7A3D`, Orb `#FFD43B`/`#FF7A3D` | `Preloader.tsx:117-133` |
| 404 | badge `#FFD43B`, world buttons use `WORLDS` bg/text/border | `app/not-found.tsx:13, 39-43` |
| `app/icon.svg` | bg **`#FAFAF7`**, yellow body `#FFD43B`, orange antenna `#FF7A3D` | `app/icon.svg` |
| Mascot | body `#FFD43B` stroke `#141414` 5.5, highlight `#FFF3B0`, antenna `#FF7A3D`, headphones blue/lilac, beret `#FF4FD8`, megaphone `#FF7A3D`/`#FFD43B`/`#35C77B` | `Mascot.tsx:650-869` |
| Footer | `bg-white text-[#141414]`, `border-black/12`, copy button bg = `WORLDS[world].accents[0]` with white text only for dev | `SiteFooter.tsx:46-114` |
| Nav | pill `bg-white/90 backdrop-blur-md border-black/12 shadow-sm`; indicator `WORLDS[active].accents[0]`, text white for dev else `#141414` | `SiteNav.tsx:57-82` |

### 1.3 Border radius, shadow, gradients

- **Radius:** `rounded-3xl` (24px) major cards/hero panels/arenas/modals; `rounded-2xl` (16px) inner cards, folder link hit areas, note; `rounded-xl` polaroid; `rounded-full` pills, buttons, nav; `rounded-lg` small peek cards/sticker; square-ish `rounded` (4px) size tag.
- **Shadows:** Tailwind `shadow-xs`, `shadow-sm`, `shadow-md`, `shadow-2xl` (modal); custom drop-shadows on mascot (`drop-shadow(0 6px 12px rgba(20,20,20,.12))`), folder (`drop-shadow(0 6px 12px rgba(20,20,20,.08))`), home photo die-cut stack.
- **Gradients:** no linear/radial colour gradients besides the home **dot grid** `radial-gradient` and the community **ruled lines** `repeating-linear-gradient`; Dev pastel "light field" is 3 blurred solid circles; `backdrop-blur-md` on nav, `backdrop-blur-sm` on modal.

### 1.4 Colour inconsistencies / gaps

- `--accent-*` CSS variables are dead; components use `WORLDS` values and arbitrary hard-coded hex classes. No single source of truth for colour at the styling layer.
- Community mixes `#141414` (global) with `#1C1B19` (hero/invite) and `#C84E14` (role text).
- `#FAFAF7` leftover in `Preloader` and `app/icon.svg` from the pre-white home design.
- `#EEF2F9`, `#FFFDF7`, `#FBF8EF`, `#FAF2F8`, `#FCF6F1`, `#F3EDE0`, `#111114` exist only inline — not tokenised.
- Contrast: accent yellow `#FFD43B` and cyan `#52E0FF` with `#141414` text are fine; small text at `opacity-55..65` on white is likely below WCAG AA (see audit P3-4).
- Dev is the only world using white text on an accent fill (`#3D5AFE`), handled ad hoc (`activeWorld === "dev"` / `accent === "#3D5AFE"` checks in `SiteNav`, `SiteFooter`, `ProjectsStack`, `StackArena`, `ScrollStatement`).

---

## 2. Typography

### 2.1 Family & loading

- **One family:** Google Sans Flex for display and body, loaded through `next/font/google` in `app/layout.tsx:10-14` as CSS variable `--font-google-sans-flex` (`subsets: ["latin"]`, `display: "swap"`, weights not specified → variable font).
- Mapped in `@theme inline` (`globals.css:18-21`): `--font-display` and `--font-sans` both = `var(--font-google-sans-flex), ui-sans-serif, system-ui, sans-serif`. `body` uses `var(--font-sans)` (`globals.css:43`).
- Build warning: fallback override metrics not found → no metric-matched fallback generated (possible FOUT layout shift; no fix applied).
- Bricolage Grotesque / Instrument Sans from the original brief are **not present** anywhere (v2 removal implemented).

### 2.2 Design tokens (`:root`, `app/globals.css:11-15`)

| Token | Definition | Resolved range | Class | Class styles (`globals.css:61-95`) |
|---|---|---|---|---|
| `--type-hero` | `clamp(2.5rem, 5.2vw, 4.75rem)` | 40 → 76px | `.type-hero` | weight 700, line-height 1.04, tracking −0.03em, balance |
| `--type-section` | `clamp(1.75rem, 3vw, 2.75rem)` | 28 → 44px | `.type-section` | weight 600, line-height 1.12, tracking −0.025em, balance |
| `--type-card` | `clamp(1.125rem, 1.4vw, 1.375rem)` | 18 → 22px | `.type-card` | weight 600, line-height 1.25, tracking −0.015em |
| `--type-body` | `clamp(1.0625rem, 0.3vw + 1rem, 1.125rem)` | 17 → 18px | `.type-body` | weight 400, line-height 1.55, `max-width: 65ch` |
| `--type-small` | `0.875rem` | 14px | `.type-small` | weight 400, line-height 1.45 |

Global defaults: `body { font-size: var(--type-body); line-height: 1.55 }` (`globals.css:44-45`); `h1,h2,h3,h4,.font-display { font-family: var(--font-display); letter-spacing: -0.025em; text-wrap: balance }` (`globals.css:51-59`).

### 2.3 Actual usage of the scale (audit)

`.type-hero` used in: `DevHero.tsx:101`, `CommunityHero.tsx:35` (not Home, not Design).
`.type-section` used in: `SiteFooter.tsx:53`, `StorySystem.tsx:50`, `ClientsSection.tsx:13,33`, `StoryPath.tsx:48`.
`.type-card` used in: `StorySystem.tsx:71`, `ClientsSection.tsx:43`, `StoryPath.tsx:104`.
`.type-body` used in: `HomeExperience.tsx:416`, `SiteFooter.tsx:54`, `StoryPath.tsx:49`.
`.type-small` used in: `HomeExperience.tsx:416`, `StorySystem.tsx:72`, `ClientsSection.tsx:44`, `StoryPath.tsx:109`.

**Bespoke sizes that bypass the tokens:**

| Location | Classes | Approx px |
|---|---|---|
| `HomeExperience.tsx:311` h1 | `text-[3rem] sm:text-[5.5rem] lg:text-[7.25rem]` | 48 / 88 / 116 |
| `DesignHero.tsx:66` h1 | `text-[14vw] sm:text-[12vw]` | 54.6 @390 → ~173 @1440 |
| `CommunityInvite.tsx:16` h2 | `text-3xl sm:text-5xl` | 30 / 48 |
| `app/not-found.tsx:16` h1 | `text-4xl sm:text-6xl` | 36 / 60 |
| Section headings in Dev/Community/Clients | `font-display text-2xl font-bold sm:text-3xl` | 24 / 30 |
| `ScrollStatement.tsx:81` | `text-2xl sm:text-4xl lg:text-[2.5rem]` | 24 / 36 / 40 |
| `StoryPath` org/role, Polaroid captions, Work titles | `text-base`/`text-lg`/`text-xl`/`text-sm` | 14–20 |
| Body and labels across app | `text-xs` (12), `text-sm` (14), `text-base` (16), `text-[10px]`, `text-[11px]` | many below 17px target |

**Weight usage:** `font-bold` (700) dominant for headings; `type-section`/`type-card` 600; `font-extrabold` on 404 / CommunityInvite; `font-semibold` 600 for buttons/pills/labels; `font-medium` 500 for nav; body 400.
**Tracking:** headings −0.025em to −0.04em; uppercase micro labels `tracking-wider`/`tracking-widest`.
**Balance:** `text-wrap: balance` applies to all `h1-h4`, `.font-display`, and `.type-*` headings via CSS; no `text-pretty` for paragraphs.
**Responsive type:** only the tokens and the few clamped classes scale fluidly; everything else steps at `sm`/`lg` breakpoints or is fixed.

**Verdict:** token system exists and matches v2's requested scale concept (hero/section/card/body/small with clamp, 600–700 headings, −tracking, 17–18px body at 1.55, 65ch), but **adoption is ~30%** — most headings and body copy still use bespoke utilities, so the "one clear scale" requirement is only partially met (P1-6).

---

## 3. Layout

### 3.1 Containers & spacing

| Context | Classes | Values |
|---|---|---|
| Dev & Community page wrapper | `mx-auto max-w-6xl px-6 py-8 sm:px-10 lg:px-16 space-y-16 sm:space-y-24` (`app/dev/page.tsx:17`, `app/community/page.tsx:17`) | max 1152px; px 24/40/64; py 32; vertical gaps 64 → 96px |
| Design page wrapper | `mx-auto max-w-6xl px-6 py-4 sm:px-10 lg:px-16 space-y-10 sm:space-y-14` (`app/design/page.tsx:18`) | py 16; gaps 40 → 56px |
| Home stage | `mx-auto flex lg:h-[calc(100svh-5rem)] max-w-6xl flex-col justify-between gap-4 px-4 py-4 sm:px-10 lg:px-16` | max 1152px; single-screen at ≥1024 |
| Full-bleed sections | `relative left-1/2 w-screen -translate-x-1/2 …` (`DesignHero.tsx:16`, `CrossingTapes.tsx:79`) | 100vw breakout, inner `max-w-[1440px]` (hero only) |
| Footer | `px-6 py-12 sm:px-10 lg:px-16` inner `max-w-6xl space-y-10` | matches page container |
| Main top offset | `main.pt-20` (`WorldShell.tsx:59`) | 80px for fixed nav |
| Nav | `fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-1rem)]`; pill `rounded-full p-1 sm:p-1.5` | top 16px |

### 3.2 Grid & flex systems

- **Home:** stage flex column; top bar `flex justify-between`; hero `flex flex-col items-center`; folders `grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-8`.
- **Dev:** hero `flex flex-col md:flex-row md:items-end`; StackArena `flex flex-wrap gap-3` inside `min-h-[120px]`; ProjectsStack `md:grid-cols-[1.2fr_1fr]` per card; DevJourney `grid gap-10 lg:grid-cols-[1.3fr_1fr]`.
- **Design:** hero `grid gap-6 lg:grid-cols-[1.25fr_0.75fr]`; StorySystem `grid gap-4 md:grid-cols-4`; Clients `grid gap-10 md:grid-cols-2`; WorkGallery mobile `grid gap-5`, desktop `md:flex md:flex-nowrap` horizontal.
- **Community:** hero card flex `md:flex-row`; WhatIDo/Roles `grid gap-4 sm:grid-cols-3`; PolaroidWall `grid gap-6 sm:grid-cols-3`; StoryPath `<ol>` of `md:flex` rows with alternating `md:justify-start/end`, cards `md:w-[44%]`; mobile left rail line at `left-3`, cards `pl-9`.
- **Footer:** `grid gap-8 md:grid-cols-2 md:items-end`.

### 3.3 Positioning & z-index layers

| Layer | z-index | Element |
|---|---|---|
| Footer | `z-10` | `SiteFooter.tsx:48` |
| Home top bar content | `z-20` | `HomeExperience.tsx:289` |
| Home folder active link / default / peek cards | `z-30` / `z-20` / `z-10` | `DesktopFolder.tsx:175, 184, 264` |
| Home photo & accessories | `z-0` (h1), `z-10` (photo wrap), `z-20`/`z-30` (accessories/bubbles) | `HomeExperience.tsx:311-412` |
| SiteNav header | `z-50` | `SiteNav.tsx:61` |
| Wipe curtain / home transition curtain | `z-[90]` (inline / class) | `WorldShell.tsx:57`, `HomeExperience.tsx:235` |
| Home custom cursor label | `z-[95]` | `HomeExperience.tsx:270` |
| Preloader overlay & gallery modal | `z-[100]` | `Preloader.tsx:117`, `WorkGallery.tsx:168` |

Positioning strategies: fixed for nav/preloader/curtains/cursor/modal; absolute for decorative stickers, peek cards, polaroid layers, folder SVG layers, StoryPath SVG centre line; sticky is never used; pinned sections handled by GSAP ScrollTrigger (`pin: true`) in `ProjectsStack` and `WorkGallery` only.

### 3.4 Cards

- Standard card: `rounded-3xl border border-black/12 bg-white` (or `WORLDS.*.border`) + `p-6 sm:p-8` + `shadow-xs/md`.
- Inner tile/card: `rounded-2xl border p-5/6`.
- Hero panels: Dev & Community `rounded-3xl border px-6 py-12 sm:px-12 sm:py-16` / `px-6 py-10 sm:px-12 sm:py-14`.
- Home folder: fixed 136×108 SVG + label + 3 absolute peek cards `w-24` with 10px text.
- No fixed card heights except home photo (`h-[290px]` → `lg:52vh` max 480) and arena `min-h-[120px]`, project stack `md:min-h-[460px]`.

---

## 4. Visual identity by world

| World | Feel (config) | Background treatment | Signature shapes / motifs | Current visual implementation |
|---|---|---|---|---|
| **Home** | "curious, open" | White + subtle 24px dot grid (`rgba(20,20,20,0.085)`) | Desktop metaphor: 3 blue/pink/orange layered SVG folders, huge name "Imtiyaz Alam" behind cutout photo, Orb top-right (~156px), draggable folders, peek cards | Single-screen desktop stage; no yellow circle (v2 implemented); yellow only appears inside Orb/accessories |
| **Dev** | "precise, confident" | White page; hero is pale-blue `#EEF2F9` rounded card with soft blue/orange/lilac blurred blobs | Blue `#3D5AFE` primary; pastel light field; rounded pill stack; orb with headphones | Hero card + statement + arena + (hidden) projects + static timeline/certs. Layout still card-stack |
| **Design** | "loud, kinetic" | White page; oversized two-tone magenta/black headline; full-bleed rotated marquee tapes; selection-box frame with corner handles and size tag; sticker pills; designer cursor arrows | Pink `#FF4FD8` + yellow `#FFE14D` + cyan `#52E0FF`; giant type; tilted tapes | Highest visual differentiation from other pages; still ends with same card-grid section rhythm; kinetic motion limited to tapes |
| **Community** | "warm, handmade" | White page; notebook-ruled cream hero `#FFFDF7` with orange margin line, taped note, yellow sticker | Orange `#FF7A3D` path & highlights, green `#35C77B` tape, yellow CTA card; hand-drawn continuous zig-zag SVG path; polaroid frames (hidden until photos) | Notebook hero + static cards + (hidden) polaroid wall + continuous path story + yellow invite |

**How pages share identity:** same font, white/near-black base, thick `#141414` outlines on illustrated elements (Orb, folders, stickers, tapes, polaroids), pill shapes, rounded-3xl containers, same nav/footer, Orb mascot costumed per world.

**Inconsistencies across pages (verified in code):**
1. Section vertical rhythm differs for `/design` (56px) vs `/dev`/`/community` (96px).
2. Section heading scale: `.type-section` in Design/Footer/StoryPath vs `text-2xl sm:text-3xl` in Dev/Community.
3. Page introduction pattern is duplicate "bordered rounded-3xl hero card with Orb docked on the right" in Dev and Community; Home and Design do not use a card.
4. Design headline is the only one not using `.type-hero`.
5. Community text colour varies between `#141414`, `#1C1B19`, and `#C84E14`; other pages use only `#141414`.
6. Backgrounds not present in `WORLDS`: Dev hero `#EEF2F9`, Community hero `#FFFDF7`; `WORLDS.*.surface` is only consistently used in StackArena, PolaroidWall, StorySystem? (StorySystem uses white), Clients uses literal `#FAF2F8`.
7. `--accent-*` CSS variables unused while hard-coded duplicates exist.
8. Preloader bg `#FAFAF7` and `icon.svg` bg `#FAFAF7` vs white pages.
9. `app/favicon.ico` default Next icon vs custom Orb `app/icon.svg`.
10. Old "World 01/02/03" eyebrows remain in content but are not rendered (dead); old `WORLDS.feel` strings inconsistent with current visual ("loud, cinematic" changed to "loud, kinetic").

---

## 5. Typography & style rules from v2 — implementation status snapshot

| Rule | Status | Evidence |
|---|---|---|
| Google Sans Flex for everything via `next/font` | **Done** | `layout.tsx:10-14`, `globals.css:18-21`; build warns about fallback metrics |
| One clamp scale: hero/section/card/body/small | **Partial** — tokens defined, inconsistently applied | §2.3 |
| Headlines 600–700, slightly tight tracking | **Done** where `.type-*` used; headings generally `font-bold` + `-0.025em` base | `globals.css:51-95` |
| Body 400, 17–18px, 1.55, max 65ch | **Partial** — `.type-body` matches; many body/label texts use 12–16px | e.g. `CommunityRoles.tsx:32` `text-sm`, `Certs`, etc. |
| `text-wrap: balance` | **Done** | `globals.css:58, 66, 74` |
| Remove "WORLD 01" badges + all-caps labels above headings + decorative arrows | **Partial** — eyebrows no longer rendered; some uppercase micro-labels and decorative arrows remain | `ScrollStatement` chips, `stack` hint "Drag the pills" uppercase; arrows `↗ → ↓ ↻ ↺` in `WorkGallery.tsx:299`, `not-found.tsx:45`, `CommunityRoles.tsx:78`, `CommunityInvite.tsx:28`, `PolaroidWall.tsx:160,176` |
