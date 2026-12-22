# REDESIGN_GAP_ANALYSIS.md

Comparison of the **current implementation** against the project briefs, as of 2026-12-23.

## Source documents (priority order)

1. **`prompt-style.txt`** — latest specific refinements. **NOT FOUND** in the project root or in `C:\Users\pc\Desktop`, `Documents`, `Downloads`, `OneDrive` (searched up to depth 4–5). Its contents are unknown; nothing from it can be verified. **This is the biggest open question for any redesign work.**
2. **`C:\Users\pc\Desktop\redesign-prompt-v2.md`** — newer redesign direction; replaces earlier conflicting design decisions. 47 lines. "Keep the content, routes, proxy, SEO and the Orb mascot. The colour accents are good. Typography, layouts and the home page need a redesign."
3. **`C:\Users\pc\Desktop\imtiyaz-portfolio-antigravity-prompt.md`** — original build brief / architecture vision. 122 lines. Superseded wherever v2 differs.
4. **`CONTENT_TODO.md`** (in-project) — register of all `[PLACEHOLDER]` content.

Legend: **✅ Implemented** · **🟡 Partial** · **❌ Missing** · **⚠️ Contradicts / stale** · **❓ Unverifiable** (browser/visual or missing source).

---

## 1. Redesign v2 — Round 1

### A. Bug fixes "seen in my screenshots"

| # | Requirement | Status | Evidence / notes |
|---|---|---|---|
| A1 | Home footer: "Say hi" heading, email row, world card titles invisible; check colour tokens on `/` | 🟡 **Colour fix implemented in code; world cards missing entirely** | `SiteFooter.tsx` now hard-codes `bg-white text-[#141414]` (line 48), heading `.type-section` (53), body `opacity-75` (54), email + LinkedIn `#141414`. `WorldShell` wrapper forces `bg-white text-[#141414]`. **But footer has no world cards at all** — only `Say hi` + email/copy/LinkedIn + copyright. Visual confirmation of visibility not done (no browser). [V code / U visual] |
| A2 | `/design`: Hook/Story/Shift/Ending cards dim & cut off + huge empty area; pinned section broken | ✅ **Broken pin removed** (P1-9 for v2 Round 2 stacking) | `StorySystem.tsx` is now a plain `md:grid-cols-4` grid with a one-shot `y 24→0` entrance (lines 28-42, 55). No dimming/opacity, no pin, no empty pin-spacer. Visually unverified. [V code] |
| A3 | `/design`: crossing tapes clipped at sides; must run edge to edge | ✅ **Full-bleed implemented** | `CrossingTapes.tsx:79` wrapper `relative left-1/2 w-screen -translate-x-1/2 overflow-hidden`; tapes span 100vw; page wrapper no longer constrains them. `body{overflow-x:hidden}` + `WorldShell overflow-x-clip` mask the `w-screen` scrollbar-width excess. [V code / U visual] |
| A4 | `/community`: journey line broken into separate pieces → one continuous path | ✅ **Implemented** | `StoryPath.tsx:54-69`: single `<path>` with 4 chained cubic segments, `getTotalLength` → `strokeDasharray`/`strokeDashoffset` scrub (lines 19-40); mobile uses one static vertical line (72-75). [V code / U visual] |
| A5 | `/dev`: scroll statement must reach full contrast and stay readable | ✅ **Implemented in code** (wording issue) | `ScrollStatement.tsx:56-70`: `fromTo opacity 0.55 → 1`, `stagger 0.04`, scrub, end `"center 55%"`; reduced motion set to 1 (51-53). Reaches 1 before section leaves the viewport. Note grammar bug + hard-coded copy (audit P2-1). [V code / U visual] |

### B. Typography

| Requirement | Status | Evidence / notes |
|---|---|---|
| Google Sans Flex for everything via `next/font` (remove Bricolage Grotesque & Instrument Sans) | ✅ | `app/layout.tsx:2,10-14,28`; `globals.css:18-21` maps `--font-display`/`--font-sans`. No old fonts in `package.json` or code. Build warning: no fallback override metrics for this font → fallback metrics adjustment skipped. |
| One clear scale with `clamp()`: hero, section title, card title, body, small | 🟡 | Tokens + `.type-*` classes exist (`globals.css:11-16, 61-95`) and match the five roles. Adoption partial: `.type-hero` only on Dev/Community heroes (not Home `text-[3rem]…text-[7.25rem]`, not Design `text-[14vw]`), section headings mostly bespoke `text-2xl sm:text-3xl`, body often `text-sm`/`text-xs`. See `DESIGN_SYSTEM.md` §2.3. |
| Headlines 600–700, slightly tight tracking | ✅ mostly | Global `h1-h4/.font-display` tracking −0.025em; headings use `font-bold` (700), `type-section`/`type-card` 600; `font-extrabold` on 404 & CommunityInvite (800) is the only outlier. |
| Body 400, 17–18px, line-height 1.55, max 65 chars | 🟡 | `.type-body` and `body` do exactly this; but many paragraph/label styles bypass with 12–16px utilities. |
| `text-wrap: balance`, no single word/letter stranded | 🟡 | `text-wrap: balance` on all headings + `.type-*` headings (`globals.css:58, 66, 74`). No `text-pretty` on paragraphs; wrapping at 360px / huge Design headline not visually verified. |
| Remove "WORLD 01" badges | ✅/⚠️ | Badges not rendered anywhere. Stale strings remain in content: `DEV_CONTENT.eyebrow = "World 01 — Development"`, `DESIGN_CONTENT.eyebrow`, `COMMUNITY_CONTENT.eyebrow` (unused, dead). |
| Remove all-caps labels above headings | 🟡 | No eyebrow labels above headings are rendered. Uppercase micro-labels remain: "DRAG THE PILLS"-style hints (`StackArena.tsx:44`), project count (`ProjectsStack.tsx:81`), period/issuer labels (`DevJourney.tsx:27,54`), Preloader skip hint, community period labels, nav none. |
| Remove decorative arrows | 🟡 | Still present: WorkGallery card `↗` (`WorkGallery.tsx:299`), CommunityRoles external link `↗` (78), 404 world buttons `→` (`not-found.tsx:45`), CommunityInvite "Get in touch ↓" (28), polaroid hints `↻`/`↺` (`PolaroidWall.tsx:160,176`), StoryPath role "/" etc. |

### C. Home page: playful desktop (not three boxes)

| Requirement | Status | Evidence / notes |
|---|---|---|
| One screen, no scroll needed to choose | 🟡 (high-risk) | Stage `lg:h-[calc(100svh-5rem)]` with `justify-between` (`HomeExperience.tsx:280`). At ≥1024 it is *forced* to one screen height, but estimated child heights exceed it at 1440×900 and 1024×768 → content likely overflows/pushes folders out of view. Below `lg` it stacks/scrolls (acceptable for tablet/mobile). Needs visual verification. |
| White background with very subtle dot grid | ✅ | `HomeExperience.tsx:281-286`: `#FFFFFF` + `radial-gradient(rgba(20,20,20,.085) 1px, transparent 1px)` / 24px. |
| Large name "Imtiyaz Alam" + one short line under it | ✅ | `HomeExperience.tsx:311-313` h1; short line `HOME_CONTENT.headline` at 416-418 ("I'm Imtiyaz. I build, I design, I bring people together."). |
| Cutout headshot stands in front of type, without yellow circle | ✅ | `next/image` fill, white die-cut drop-shadow filter + shadow, overlaps h1 via negative margin (`:-mb-20 lg:-mb-28`); no yellow circle anywhere. |
| Three folders as original layered SVG (back, papers, front flap), desktop-folder style, not Apple copy — Development (blue), Design and video (pink), Community (orange) | ✅ | `DesktopFolder.tsx:193-254` layers `data-folder="back|papers|flap"`; fills = `WORLDS[id].colors.accents[0]`: `#3D5AFE`, `#FF4FD8`, `#FF7A3D`. Sizes 136×108. |
| Label under each folder | ✅ | `DesktopFolder.tsx:257-259` (label from `HOME_CONTENT.choices[].title`: "Development", "Design and video", "Community"). |
| Folder hover/focus: flap tilts open | ✅ | `DesktopFolder.tsx:95-104`: `y:4, skewX:-6, scaleY:.88`, 0.28s. Triggered by `isActive` from hover **and focus**. |
| … 3 small cards of that world peek out and follow the cursor | ✅ (cards are skill pills) | `DesktopFolder.tsx:106-117, 130-147, 171-190`: first 3 `pills` as tiny white cards; rise/rotate/stagger on active; pointermove shifts group `x±7, y±4`. |
| … folder lifts | ✅ | `DesktopFolder.tsx:119-125`: `y:-6`, 0.25s. |
| … Orb runs over, peeks in and changes costume | 🟡 | Costume changes ✅ (`HomeExperience.tsx:254-255, 296-302`). Dock slides only 45% of the distance toward folder (`dx * 0.45`) with small `y:10` (`HomeExperience.tsx:128-158`) — no "runs over / peeks in" choreography, no animation on the Mascot itself beyond costume pop. |
| Folders can be dragged and spring back | ✅ | `DesktopFolder.tsx:56-78`: Draggable `x,y`, no bounds; `onDragEnd` → elastic spring to 0 (0.65s). |
| A drag must never count as a click | ✅ | `didDragRef` set on drag start, checked in `handleClick` (149-155), reset 80ms after drag end. |
| Orb main character: bigger (~160px) | ✅ | Home renders `Mascot size={156}` at `≥sm`, 100px below (`HomeExperience.tsx:296-301`). |
| … follows the cursor | ✅ | Mascot eyes/body/antenna quickTo pointer tracking (window pointermove). |
| … can be thrown | ✅ | Draggable + InertiaPlugin, viewport bounds, `throwResistance:1100`, throw → bounce → walk back. |
| … reacts to each folder | 🟡 | Costume + docking slide only; no speech line triggered by hover, no "peek in". |
| … should not be asleep in first 10 seconds | ✅ | Idle timer is 12,000ms (`Mascot.tsx:137`). Note: any window pointermove resets the timer. |
| A few small draggable stickers built from real facts (React Hyderabad, Stellar Ambassador, Mark Icon) | ❌ | Not implemented. No fact stickers exist; `FavouriteObjects` is empty/inert. Existing "stickers" are static design/community decorations and non-draggable peek cards. |
| Touch: one tap opens a folder, no hover needed | ✅ | Folder link is a real `<a>`/`Link`; drag disabled on `(hover: none)` so tap triggers `handleFolderOpen` → curtain → navigation. (No hover state required.) |

### D. Folder → page transition

| Requirement | Status | Evidence / notes |
|---|---|---|
| Click: flap opens fully | ❌ (during transition) | On click the folder's active flap animation does not play; the curtain is drawn over the whole folder rect (`HomeExperience.tsx:226-237`). |
| … cards burst out | 🟡 | Peek cards only nudge up `y:-48, scale:1.1, opacity:1` (0.2s, stagger 0.03) at timeline position 0 (`HomeExperience.tsx:210-224`); no burst outward. |
| … one grows to fill the screen in the world's accent | ❌ | No single card grows; the **whole folder rectangle** grows into the accent curtain (morphing `top/left/width/height/borderRadius` 0.42s, delay 0.16 → `HomeExperience.tsx:239-251`). |
| … then wipes away to reveal the white page | ✅ | `WorldShell.tsx:20-47`: accent curtain `scaleY 1→0` from top over 0.34s after navigation. |
| About 0.9s, one continuous motion | ✅ timing | 0.16 + 0.42 = 0.58s before navigation + 0.34s reveal ≈ **0.92s** total (excluding route JS/mount). |
| Back button works | ✅ [I] | Uses `router.push(href)` (local) / `location.href` (external) → history entries added; browser back returns (preloader skipped via sessionStorage). |
| Direct URLs work | ✅ [V build] | All routes prerender; `/dev`, `/design`, `/community` work directly and via proxy. |
| Open in new tab works | ✅ | Modifier/middle clicks return before `preventDefault`, so native anchor/Link behaviour applies (`HomeExperience.tsx:179-181`; `DesktopFolder.tsx:267-294`). |
| Reduced motion works | ✅ | `prefersReduced` → early return before `preventDefault` → plain navigation (`HomeExperience.tsx:183-186`); WorldShell skips wipe. |

### Round 1 / Round 2 shared — Micro-interactions

| Requirement | Status | Evidence / notes |
|---|---|---|
| Magnetic buttons | ❌ | No magnetic hover logic anywhere. |
| Pressed states | 🟡 | `active:scale-95` on nav links and copy-email button; other buttons (filter pills, sound toggle, modal close, work cards, invite link, 404 links) have hover only. |
| Sliding nav highlight | ✅ | `SiteNav.tsx:29-55` GSAP x/width/opacity tween; accent-coloured per active world. Does not reposition on resize/font load. |
| Copy email: button morphs to "Copied" with a small Orb celebration | 🟡 | Text swaps to "Copied" for 2.2s (`SiteFooter.tsx:78`) — no morph; "Orb celebration" is a hand-drawn mini Orb SVG bouncing (GSAP y/scale/rotation yoyo, skips under reduced motion) rather than the actual Mascot. |
| Links with drawn underlines | 🟡 | `.link-underline` exists (`globals.css:97-119`) and is used only on footer email + LinkedIn. Nav links, role links, 404/world links, invite CTA don't use it. |
| Custom cursor label ("Open", "Drag") only on fine pointers | 🟡 + bug | Implemented for Home folder hover ("Open") and desktop folder drag ("Drag") (`HomeExperience.tsx:51-99, 267-275`; `DesktopFolder.tsx:63-67, 161-168`). Wrapper is `hidden md:block` (breakpoint, not pointer media) while positioning only runs on `(pointer: fine)` → on touch tablets ≥768 the label can show stuck at viewport 0,0. |
| Every effect answers a user action; do not fade-up every block | 🟡 | Most animations are pointer/click/drag driven. Scroll-driven: ScrollStatement (requested), StoryPath (requested), crossing tapes velocity, and **StorySystem's one-shot y-slide entrance** (no opacity), plus data-gated scroll effects (Showreel/WorkGallery/ProjectsStack). StorySystem is the main "fade-up-ish every block" holdover. |
| Animate transform and opacity only | 🟡 | Mostly yes. Violations: Home curtain animates `top/left/width/height/borderRadius`; StoryPath animates `strokeDashoffset` (SVG draw, necessary); Showreel animates `borderRadius` alongside `scale`; DesktopFolder flap animates `skewX`/`scaleY` (still transform). |
| Keyboard focus and reduced motion respected | 🟡 | Global `:focus-visible` outline, real links/buttons, key handlers on Mascot/photo/Preloader/polaroids; reduced motion gated in nearly every component. Gaps: Gallery modal doesn't lock native scroll under reduced motion; Polaroid CSS flip transition not gated; several one-time matchMedia reads ignore runtime changes; focus order not trapped in Preloader. |

---

## 2. Redesign v2 — Round 2 (the three inner pages)

| Requirement | Status | Evidence / notes |
|---|---|---|
| Every page white `#FFFFFF`, near-black text, including `/design`; remove black theme | ✅ | `WORLDS.*.bg` all `#FFFFFF`, `text #141414`; `WorldShell` `bg-white text-[#141414]`; body CSS vars white/#141414. Dark `#111114` remains only inside unrendered showreel/gallery media surfaces. |
| World identity from accent colour, shapes and motion | 🟡 | Accents applied via `WORLDS` (folders, badges, tapes, stickers, role accents, invite CTA). Motion identity: only Design has loops (tapes); Dev has pointer blobs; Community has path draw. |
| Each page gets its own layout, not the same hero card → card grid → footer | ❌ mostly | `/dev`: bordered rounded hero card + section stacks + footer. `/community`: bordered rounded hero card + card grids + footer (Dev/Community heroes are the same pattern). `/design`: distinct full-bleed hero + tapes but still section grid rhythm. Home is distinct. |
| `/dev`: editor-like playground, large type | ❌ | No editor chrome/playground motif. Only DevHero headline uses `type-hero`; rest is normal cards. |
| `/dev`: stack pills with real physics | 🟡 | Draggable + `inertia:true` within arena bounds (`StackArena.tsx:24-29`), edgeResistance 0.7; no bounce/spring-back (pills stay where they land), no collisions. |
| `/dev`: journey as an expandable list | ❌ | `DevJourney.tsx` is a static `<ol>` timeline + certification cards; all highlights always visible; no accordion/expand interaction. |
| `/design`: big kinetic headline with cutout | 🟡 | Big headline + neon frame cutout, but headline is **static** (no kinetic animation) and cutout sits in a side column, not overlapping the letters. |
| `/design`: tool cursors and selection boxes | ✅ | 2 static coloured cursor SVGs + 4 selection handles + border + size tag (`DesignHero.tsx:18-61, 86-107`); tool sticker pills. |
| `/design`: full-width tapes | ✅ | `CrossingTapes` full-bleed `w-screen`, rotated, velocity-reactive loops. |
| `/design`: story system as cards that stack as you scroll | ❌ | `StorySystem` is a static 4-column grid with a one-shot entrance slide; no stacking/pinning. |
| `/community`: keep the notebook feel | ✅ | Ruled cream hero (`#FFFDF7`, 32px repeating lines), orange margin line, taped note, sticker; notebook idea only on hero, rest is white cards. |
| `/community`: stickers that peel on hover | ❌ | The "Hyderabad" sticker and taped note are static rotated spans with no hover/peel interaction. |
| `/community`: one hand-drawn continuous path with compact entries | ✅ / 🟡 | Continuous single SVG path drawing on scroll (desktop) + static line (mobile) ✅. Entries are full cards at 44% width with period/location/org/role/one highlight — "compact" is subjective; 10 cards is long. |
| Empty sections stay hidden. Do not invent content. | ✅ | `ProjectsStack`, `ShowreelSection`, `WorkGallery`, `PolaroidWall` return `null` when all items are placeholders; `CommunityRoles` hides placeholder role; `FavouriteObjects` null; `CONTENT_TODO.md` lists every placeholder. (Placeholder strings remain inside content files for editors.) |

---

## 3. Original brief (superseded where v2 conflicts) — remaining deltas

| Original requirement | Current state | Priority note |
|---|---|---|
| Stack: Next.js App Router, TS, Tailwind inline utilities, GSAP ScrollTrigger/SplitText/Draggable/Inertia/Flip, Lenis with GSAP ticker, `next/font`, `next/image`, no other UI/animation libs | ✅ mostly; SplitText/Flip registered but unused; global CSS also has type utilities (acceptable) | — |
| 4 routes + subdomain proxy, domain in one config value, production subdomain links vs local route links | ✅ implemented (`proxy.ts`, `getWorldHref`). Known issues: proxy also rewrites `/robots.txt` & `/sitemap.xml` on subdomains; portfolio is **not committed** (still only CRA initial commit); `SITE_DOMAIN` default is placeholder `imtiyazalam.com` | Fix proxy matcher; set env/domain |
| All content in typed `/content` files | 🟡 | Most content is there; hard-coded strings in `HomeExperience` (photo lines), `DevHero`/`CommunityHero` subcopy, `ScrollStatement` tokens, `DesignHero` stickers, `ClientsSection`/`StoryPath`/`CommunityInvite`/`SiteFooter` headings; several content fields unused | — |
| Mascot: eyes follow cursor, spring body lag, idle 4s blink/look/doze, click squash/hop/speech, drag+throw+bounce+walk back, hover world → costume, touch tap/scroll reactions, never covers text/buttons | 🟡 | Eyes/body/antenna ✅, blink ✅, doze **12s** (intentional shift for v2), click ✅, drag/throw/walk back ✅ (no literal edge bounce), costume on home folder hover ✅, tap ✅, **scroll reaction ❌**, never covers text: Orb can be dragged anywhere and docked over hero top-right; home uses absolute/stage flow (non-overlapping). Two instances mounted per hero. |
| Design system: Bricolage Grotesque + Instrument Sans; per-world bg/text/accents table (home `#FAFAF7`, dev `#E9EDF5`, design `#000`, community `#FBF8EF`) | ⚠️ Superseded by v2: single Google Sans Flex, all-white pages, updated accents in `WORLDS` | Do not regress to old palette; stale `#FAFAF7` in icon/preloader |
| Home: preloader max 2s first visit only, mascot juggles 3 balls that fly out and become the 3 world choices | 🟡 | Preloader ✅ session-gated ≤2s with skip; balls fly out to generic positions, not to folder positions; no Orb juggling animation (static Orb below balls); uses sessionStorage not "first visit ever" persistence. |
| Home: hero fits one screen, headline "I'm Imtiyaz. I build, I design, I bring people together." | ⚠️/✅ | v2 changed to large name + short line; current h1 "Imtiyaz Alam", subline keeps original sentence. One-screen fit risky at ≥1024 (see C). |
| Home: three choices large tactile cards around headshot, hover page tint, headshot accessory, draggable skill pills | ⚠️ Superseded by v2 folders (tint removed as pages stay white). Accessory ✅, peek pills hover-only (not draggable). |
| Home: chosen card expands to fill screen via GSAP Flip, colour becomes new page, content reveals | ⚠️ Replaced by v2 curtain; Flip unused. |
| Home: all three choices are real links visible/usable without waiting | ✅ | Real `Link`/`a` anchors; preloader doesn't block after skip; reduced motion bypasses animation. During preloader overlay clicks go to preloader (skip) first. |
| Shared nav: floating pill home/three worlds/contact, active highlighted sliding | ✅ | Implemented; Contact not part of sliding indicator (fine). |
| Every page ends with contact (email copy, LinkedIn) + doors to other two worlds | 🟡 | Email copy + LinkedIn ✅; **world doors missing** (P1-3). |
| `/dev` hero "Self-taught. Shipping anyway." + cursor-reactive pastel light field | ✅ | Headline from content; 3 cursor-reactive blobs. |
| `/dev` scroll statement paragraph, words lighting up with inline icon chips | ✅/🟡 | Word scrub + 3 chips; copy grammar broken & duplicated from content (P2-1); chips are text pills, no icons. |
| `/dev` stack pills list | ✅ | 9 items from content. |
| `/dev` pinned stacked project cards (problem, role, stack, live link) 3–6 | 🟡 code only | Component implemented but hidden (0 projects); live link is not clickable, screenshot is text (P3-5); placeholders waiting. |
| `/dev` journey timeline + certifications (CWP, Docker, Claude) | ✅ | Static timeline; 3 certs present. Not expandable (v2 Round 2). |
| `/design` hero giant stacked type + cutout overlapping letters, selection boxes, floating tool tags | 🟡 | Giant type ✅ two-tone, cutout in adjacent column (not overlapping letters), selection boxes ✅, tags ✅, not kinetic. |
| `/design` crossing tapes speed up with scroll velocity | ✅ | — |
| `/design` showreel scales small→fullscreen on scroll, muted autoplay, sound button | 🟡 code only | Hidden until real video; placeholder path text says `/public/design/` while content says `/media/showreel.mp4` (inconsistent path guidance); scale animation real. |
| `/design` work horizontal gallery, filters Video/Packaging/Brand, hover video preview, accessible fullscreen view | 🟡 code only | Hidden until items; everything coded (filter, pin, hover play, modal a11y). |
| `/design` story system 4-step pinned sequence | ⚠️ | Original pin was broken and removed; v2 Round 2 wants card stacking — not implemented (P1-9). |
| `/design` clients + Blinkit/bigbasket names only | ✅ | `ClientsSection.tsx`. |
| `/community` hero notebook + stickers + taped polaroids, headline | 🟡 | Notebook + one sticker + taped note + headline ✅; no taped polaroids in hero (polaroids are a separate hidden wall). |
| `/community` what I do / roles / photo wall (draggable flip polaroids) / story path / invite | 🟡 | What I do ✅, Roles ✅, polaroid wall hidden until photos (flip+drag code ready), path ✅, invite ✅. |
| Motion rules: default `power3.out`, UI 0.2–0.4s, scene 0.8–1.2s; animate transform/opacity; cleanup GSAP on route change; refresh after fonts/images; mobile replaces pinned/horizontal with vertical; reduced motion no smooth scroll/pin/throw, content visible; keyboard accessible; Lighthouse 85+/95+; load video only when needed | 🟡 | Easing mostly ✅ (`power3.out`, elastic, etc.); Home photo/Other timings within; scene transition ~0.9s ✅; cleanup generally ✅; refresh after fonts ✅, after images ❌; mobile replaces pins via matchMedia ✅ (WorkGallery/ProjectsStack); reduced motion broadly ✅ with gaps; video `preload="none"` ✅; Lighthouse not measured ❓; non-composited curtain tween ❌. |
| Done means: all 4 pages work desktop+mobile, no console errors, no layout jumps, placeholders listed | 🟡 | Builds clean, placeholders listed ✅; runtime console, layout jumps and mobile visuals unverified ❓; known risks (home overflow, Mascot re-init, proxy metadata routes). |

---

## 4. Content readiness (from `CONTENT_TODO.md` + code)

| Item | Content file | Rendered state | Placeholder text in UI? |
|---|---|---|---|
| Production domain `NEXT_PUBLIC_SITE_DOMAIN` | `lib/config.ts:23-24` | Defaults `imtiyazalam.com`; no `.env*` present | n/a |
| Orbit Community role | `content/profile.ts:23`, `content/community.ts:57` | Hidden in `CommunityRoles` (filter checks `[PLACEHOLDER`) | No |
| Dev projects (3–6) | `content/dev.ts:28-59` | `ProjectsStack` hidden (0 visible) | No (hidden) |
| Showreel video/poster | `content/design.ts:21-26` | `ShowreelSection` hidden | No (hidden; unreachable placeholder JSX mentions `/public/design/`) |
| Work gallery items | `content/design.ts:70-98` | `WorkGallery` hidden | No (hidden) |
| Community polaroids | `content/community.ts:63-82` | `PolaroidWall` hidden | No (hidden) |
| Favourites (music/movie/sport/other) | `content/home.ts:36-41` | `FavouriteObjects` returns null | No (hidden) |
| Artwork permission for Blinkit/bigbasket | `content/design.ts:58-69` | Names + scope shown, no artwork | n/a |
| `headshot.png` | `public/headshot.png` | Real 1600×1600 PNG used on Home + Design | n/a |

Placeholders that **do** appear in the UI: none of the gated items (all hidden). No `[PLACEHOLDER` strings are rendered on `/dev`, `/design`, `/community` except… `ScrollStatement` hard-coded tokens contain no placeholders. Verified by grep + conditional guards.

---

## 5. Highest-leverage redesign work (ordered)

1. **Confirm/obtain `prompt-style.txt`** — unknown latest refinements override everything below.
2. **Resolve home one-screen layout** (P1-1) and verify at 1440×900 / 1366×768 / 1024×768 / 768×1024 / 390 / 360.
3. **Fix Mascot architecture**: single instance per page, stop re-init on costume change, decide touch-scroll behaviour (P1-2, P2-7).
4. **Apply the type scale everywhere** and remove leftover uppercase labels/arrows (P1-6, P2-12).
5. **Build v2 Home choreography**: transition (flap/cards/card-grow), Orb run-over/peek, draggable real-fact stickers (P1-7, P1-8).
6. **Rebuild `/dev` as an editor-like playground** with expandable journey and editor-styled hero (P1-10), fix scroll statement copy (P2-1).
7. **Rebuild `/design` hero motion and stacked story cards** (P1-9, P2-10).
8. **Community layout distinctiveness + sticker peel** (P1-10); keep continuous path.
9. **Footer world doors** (P1-3), real copy morph/magnetic buttons/link underlines (P2-12).
10. **Infra hygiene**: proxy matcher for metadata routes (P1-4), root `metadataBase` (P2-2), font fallback metrics + nav indicator resize/font recompute (P2-3, P2-11), tokenise colours/remove stale `#FAFAF7`, replace favicon (P2-5, P2-6), remove dead code/content fields (P3-1, P2-13).
11. **Fill real content** (projects, showreel, gallery, photos, favourites) once placeholders are finalized; replace raw `<img>` with `next/image`.
12. **Verify reduced-motion/runtime behaviour** in a real browser and run Lighthouse; consider committing the current working tree before starting the redesign.
