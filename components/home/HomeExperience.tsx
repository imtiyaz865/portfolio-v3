"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
} from "react";
import { HOME_CONTENT, PROFILE, type MascotCostume } from "@/content";
import { WORLDS, getWorldHref, type WorldId } from "@/lib/config";
import { gsap, registerGsapPlugins, useGSAP } from "@/lib/gsap";
import { Mascot } from "@/components/mascot/Mascot";
import { useWorldTransition } from "@/components/WorldShell";
import { DesktopFolder } from "./DesktopFolder";
import { Preloader } from "./Preloader";

const PHOTO_LINES = [
  "Hey, pick a folder below!",
  "Three worlds, one human.",
  "Built from scratch.",
  "Say hi anytime.",
];

const ROLES = ["Developer", "Designer", "Video Editor", "Community Builder"];

/**
 * Measured from public/headshot.png (1600x1600) alpha channel & visual inspection.
 * All values are percentages (%) of the 1:1 figure wrapper.
 */
const HEADSHOT_ANCHORS = {
  hairTopY: 14.1,
  hairlineY: 23.5,
  headCenterX: 48.3,
  headWidth: 24.0,
  leftEar: { x: 36.2, y: 35.5 },
  rightEar: { x: 60.2, y: 35.5 },
  chinY: 46.0,
  shoulders: { y: 58.0, leftX: 24.6, rightX: 74.3 },
} as const;

function getHyderabadTime(): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date());
}

export function HomeExperience() {
  const { navigateWithFolder } = useWorldTransition();
  const stageRef = useRef<HTMLElement>(null);
  const circleRef = useRef<HTMLDivElement>(null);
  const photoWrapRef = useRef<HTMLDivElement>(null);
  const photoCostumeRef = useRef<SVGSVGElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const photoSpeechTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lineIdxRef = useRef(0);

  const [activeWorld, setActiveWorld] = useState<WorldId>("home");
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [photoSpeech, setPhotoSpeech] = useState<string | null>(null);
  const [roleIndex, setRoleIndex] = useState(0);
  const [hydTime, setHydTime] = useState("");

  const hostname = useSyncExternalStore(
    () => () => {},
    () => window.location.hostname,
    () => ""
  );
  const isTouchDevice = useSyncExternalStore(
    () => () => {},
    () => window.matchMedia("(hover: none)").matches,
    () => false
  );
  const isMouseDevice = useSyncExternalStore(
    () => () => {},
    () => window.matchMedia("(hover: hover) and (pointer: fine)").matches,
    () => false
  );
  const showDebugAnchors = useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get("debug") === "anchors",
    () => false
  );

  useEffect(() => {
    const updateClock = () => setHydTime(getHyderabadTime());
    const raf = requestAnimationFrame(updateClock);
    const id = setInterval(updateClock, 30000);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (photoSpeechTimerRef.current) {
        clearTimeout(photoSpeechTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const id = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % ROLES.length);
    }, 2400);
    return () => clearInterval(id);
  }, []);

  // Inner-element costume animation only (opacity, scale 0.9->1, 8px drop).
  // Outer wrapper handles % positioning from HEADSHOT_ANCHORS and is never touched by GSAP.
  useEffect(() => {
    const el = photoCostumeRef.current;
    if (!el || activeWorld === "home") return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    gsap.killTweensOf(el);
    gsap.fromTo(
      el,
      { opacity: 0, scale: 0.9, y: -8 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.24,
        ease: "back.out(1.6)",
        overwrite: true,
      }
    );
  }, [activeWorld]);

  // Entrance (< 1.5s, never blocking clicks) — starts only after Preloader onComplete
  useGSAP(
    () => {
      if (!preloaderDone) return;
      registerGsapPlugins();
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (prefersReduced) return;

      if (photoWrapRef.current) {
        gsap.fromTo(
          photoWrapRef.current,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            delay: 0.05,
            ease: "power3.out",
          }
        );
      }

      const folderItems = dockRef.current?.querySelectorAll<HTMLElement>(
        "[data-folder-slot]"
      );
      if (folderItems && folderItems.length > 0) {
        gsap.fromTo(
          folderItems,
          { y: 14, scale: 0.92, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.45,
            stagger: 0.07,
            delay: 0.15,
            ease: "back.out(1.5)",
          }
        );
      }
    },
    { scope: stageRef, dependencies: [preloaderDone] }
  );

  // Subtle pointer parallax (max 12px) on name, circle, and photo (mouse devices only)
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!isMouseDevice || prefersReduced) return;

    const circleX = circleRef.current
      ? gsap.quickTo(circleRef.current, "x", { duration: 0.6, ease: "power3.out" })
      : null;
    const circleY = circleRef.current
      ? gsap.quickTo(circleRef.current, "y", { duration: 0.6, ease: "power3.out" })
      : null;
    const photoX = photoWrapRef.current
      ? gsap.quickTo(photoWrapRef.current, "x", { duration: 0.45, ease: "power3.out" })
      : null;
    const photoY = photoWrapRef.current
      ? gsap.quickTo(photoWrapRef.current, "y", { duration: 0.45, ease: "power3.out" })
      : null;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;

      circleX?.(nx * 12);
      circleY?.(ny * 10);
      photoX?.(nx * 5);
      photoY?.(ny * 4);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [isMouseDevice]);

  function handlePhotoClick() {
    const line = PHOTO_LINES[lineIdxRef.current++ % PHOTO_LINES.length];
    setPhotoSpeech(line);
    if (photoSpeechTimerRef.current) clearTimeout(photoSpeechTimerRef.current);
    photoSpeechTimerRef.current = setTimeout(() => setPhotoSpeech(null), 2200);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !photoWrapRef.current) return;

    gsap
      .timeline()
      .to(photoWrapRef.current, {
        scaleX: 1.05,
        scaleY: 0.94,
        duration: 0.12,
        transformOrigin: "50% 100%",
        ease: "power2.out",
      })
      .to(photoWrapRef.current, {
        scaleX: 1,
        scaleY: 1,
        duration: 0.4,
        ease: "elastic.out(1, 0.45)",
      });
  }

  function handleFolderHover(worldId: Exclude<WorldId, "home">) {
    if (isTouchDevice) return;
    setActiveWorld(worldId);
  }

  function handleFolderLeave() {
    if (isTouchDevice) return;
    setActiveWorld("home");
  }

  function handleFolderOpen(
    e: MouseEvent<HTMLAnchorElement>,
    worldId: Exclude<WorldId, "home">,
    href: string,
    isExternal: boolean
  ) {
    // On touch, show the matching costume briefly while folder transition opens
    setActiveWorld(worldId);
    navigateWithFolder(e, worldId, href, isExternal);
  }

  const mascotCostume: MascotCostume =
    activeWorld === "home" ? "none" : activeWorld;

  const activeAccent =
    activeWorld === "home" ? "#FFD43B" : WORLDS[activeWorld].colors.accents[0];

  const introLine = HOME_CONTENT.headline.replace(/^I'm Imtiyaz\.\s*/i, "");

  return (
    <>
      <Preloader onComplete={() => setPreloaderDone(true)} />

      {/* Exact 100dvh layout: rows = stage (1fr, min-h-0) + folder dock (auto) */}
      <section
        ref={stageRef}
        className="relative mx-auto flex h-[calc(100dvh-5rem)] max-w-[1600px] flex-col justify-center lg:grid lg:grid-rows-[minmax(0,1fr)_auto] lg:justify-normal px-[clamp(12px,4vw,72px)] pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:pb-4 overflow-hidden"
        style={{
          backgroundColor: "var(--bg)",
          backgroundImage:
            "radial-gradient(var(--dot-color) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      >
        {/* ROW 1 (1fr, min-h-0): Unified 1:1 Figure Wrapper = Circle (z-0) -> Name (z-10) -> Photo + Costumes (z-20) */}
        <div className="relative min-h-0 flex w-full flex-col items-center justify-center gap-[clamp(8px,1.5dvh,14px)] lg:justify-end lg:gap-0">
          {/* Mobile greeting + compact statement + rotating role */}
          <div className="relative z-30 flex shrink-0 flex-col items-center gap-1.5 text-center lg:hidden">
            <p className="font-display whitespace-nowrap text-[clamp(1.75rem,8vw,2rem)] font-bold leading-[1.15] text-[var(--text)]">
              Hi, I&apos;m Imtiyaz.
            </p>
            <p className="text-[clamp(0.9375rem,4.1vw,1.0625rem)] leading-[1.45] font-normal text-[var(--text)]">
              {introLine}
            </p>
            <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
              <span>Currently:</span>
              <span
                key={ROLES[roleIndex]}
                className="rounded-full border border-[var(--border)] bg-[var(--bg-secondary)] px-2.5 py-0.5 font-semibold text-[var(--text)]"
              >
                {ROLES[roleIndex]}
              </span>
            </div>
          </div>

          {/* Desktop Side Columns (Left & Right vertically centred, clear of Orb) */}
          <div className="pointer-events-none hidden lg:grid lg:grid-cols-12 lg:items-center lg:absolute lg:inset-x-0 lg:top-[52%] lg:-translate-y-1/2 lg:z-30">
            <div className="col-span-3 pointer-events-auto space-y-2.5 text-left">
              <p className="font-display text-[clamp(2rem,min(2.1vw,3.6dvh),2.25rem)] font-bold leading-[1.15] whitespace-nowrap text-[var(--text)]">
                Hi, I&apos;m Imtiyaz.
              </p>
              <p className="font-display text-[clamp(1.1875rem,min(1.35vw,2.45dvh),1.3125rem)] font-normal leading-[1.45] text-[var(--text)]">
                {introLine}
              </p>
            </div>

            <div className="col-span-6" />

            <div className="col-span-3 pointer-events-auto flex flex-col items-end text-right space-y-2.5">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  Currently working as
                </p>
                <span
                  key={ROLES[roleIndex]}
                  className="inline-block rounded-full border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-1 text-sm font-semibold text-[var(--text)]"
                >
                  {ROLES[roleIndex]}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-1.5">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-secondary)] px-2.5 py-1 text-xs font-medium text-[var(--text-muted)]">
                  <span
                    className="h-2 w-2 rounded-full bg-[#35C77B]"
                    aria-hidden="true"
                  />
                  <span>{PROFILE.location}</span>
                </div>
                {hydTime && (
                  <span className="rounded-full border border-[var(--border)] bg-[var(--bg-secondary)] px-2.5 py-1 font-mono text-xs text-[var(--text-muted)]">
                    {hydTime}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* ONE FIGURE WRAPPER: exact 1:1 aspect ratio of headshot.png (1600x1600) */}
          <div className="relative flex min-h-0 w-full items-center justify-center lg:flex-1 lg:items-end">
            <div className="relative aspect-square w-[min(92vw,calc(100dvh-19.625rem))] max-w-[600px] lg:h-[min(82vw,68dvh)] lg:w-auto lg:max-w-none">
              {/* LAYER 1 (z-0): Circle centred at chin height, behind photo and name */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute z-0 h-[42%] w-[42%] -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${HEADSHOT_ANCHORS.headCenterX}%`,
                  top: `${HEADSHOT_ANCHORS.chinY}%`,
                }}
              >
                <div
                  ref={circleRef}
                  className="h-full w-full rounded-full opacity-55 dark:opacity-35 transition-colors duration-300"
                  style={{ backgroundColor: activeAccent }}
                />
              </div>

              {/* Full name is hidden on mobile; desktop keeps it for assistive tech */}
              <h1 className="hidden sm:block sr-only">{PROFILE.name}</h1>

              {/* LAYER 2 (z-20): Photo + Costumes sub-wrapper (parallax moves both together) */}
              <div
                ref={photoWrapRef}
                onClick={handlePhotoClick}
                role="button"
                tabIndex={0}
                aria-label="Imtiyaz Alam — click to bounce"
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handlePhotoClick();
                  }
                }}
                className="absolute inset-0 z-20 cursor-pointer select-none"
              >
                {photoSpeech && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="pointer-events-none absolute left-1/2 top-[6%] z-30 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-1 text-xs font-bold text-[var(--text)] shadow-md"
                  >
                    {photoSpeech}
                  </div>
                )}

                <Image
                  src={PROFILE.headshotPath}
                  alt={PROFILE.name}
                  fill
                  priority
                  sizes="(max-width: 640px) 88vw, (max-width: 1024px) 58vh, 68vh"
                  className="relative z-10 object-contain object-bottom [filter:drop-shadow(2px_0_0_#FFFFFF)_drop-shadow(-2px_0_0_#FFFFFF)_drop-shadow(0_2px_0_#FFFFFF)_drop-shadow(0_-2px_0_#FFFFFF)_drop-shadow(0_16px_28px_rgba(0,0,0,0.2))]"
                />

                {/* Costumes: outer div positions from HEADSHOT_ANCHORS (% only, never touched by GSAP);
                    inner svg does GSAP animation only (opacity, scale 0.9->1, 8px drop). */}
                {activeWorld === "dev" && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute z-20"
                    style={{
                      left: `${(HEADSHOT_ANCHORS.leftEar.x + HEADSHOT_ANCHORS.rightEar.x) / 2}%`,
                      top: `${HEADSHOT_ANCHORS.leftEar.y}%`,
                      width: `${HEADSHOT_ANCHORS.headWidth * 1.2}%`,
                      aspectRatio: "240 / 260",
                      transform: "translate(-50%, -82.7%)",
                    }}
                  >
                    <svg
                      ref={photoCostumeRef}
                      viewBox="0 0 240 260"
                      fill="none"
                      className="h-full w-full"
                    >
                      <path
                        d="M20 205 C20 12, 220 12, 220 205"
                        stroke="#141414"
                        strokeWidth="20"
                        strokeLinecap="round"
                      />
                      <path
                        d="M20 205 C20 12, 220 12, 220 205"
                        stroke="#3D5AFE"
                        strokeWidth="10"
                        strokeLinecap="round"
                      />
                      <rect
                        x="4"
                        y="175"
                        width="32"
                        height="76"
                        rx="16"
                        fill="#3D5AFE"
                        stroke="#141414"
                        strokeWidth="7"
                      />
                      <rect
                        x="14"
                        y="191"
                        width="12"
                        height="44"
                        rx="6"
                        fill="#C8A8FF"
                      />
                      <rect
                        x="204"
                        y="175"
                        width="32"
                        height="76"
                        rx="16"
                        fill="#3D5AFE"
                        stroke="#141414"
                        strokeWidth="7"
                      />
                      <rect
                        x="214"
                        y="191"
                        width="12"
                        height="44"
                        rx="6"
                        fill="#C8A8FF"
                      />
                    </svg>
                  </div>
                )}

                {activeWorld === "design" && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute z-20"
                    style={{
                      left: `${HEADSHOT_ANCHORS.headCenterX}%`,
                      top: `${HEADSHOT_ANCHORS.hairlineY}%`,
                      width: `${HEADSHOT_ANCHORS.headWidth * 1.15}%`,
                      aspectRatio: "220 / 120",
                      transform: "translate(-50%, -82%) rotate(-10deg)",
                    }}
                  >
                    <svg
                      ref={photoCostumeRef}
                      viewBox="0 0 220 120"
                      fill="none"
                      className="h-full w-full"
                    >
                      <path
                        d="M106 32 L114 10"
                        stroke="#141414"
                        strokeWidth="9"
                        strokeLinecap="round"
                      />
                      <path
                        d="M16 86 C10 40, 74 22, 126 28 C178 34, 210 58, 196 88 C176 106, 36 106, 16 86 Z"
                        fill="#FF4FD8"
                        stroke="#141414"
                        strokeWidth="8"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M28 92 Q110 108 186 92"
                        stroke="#141414"
                        strokeWidth="8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                )}

                {activeWorld === "community" && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute z-20"
                    style={{
                      left: `${HEADSHOT_ANCHORS.shoulders.rightX + 2}%`,
                      top: `${HEADSHOT_ANCHORS.shoulders.y - 6}%`,
                      width: `${HEADSHOT_ANCHORS.headWidth * 0.8}%`,
                      aspectRatio: "160 / 140",
                      transform: "translate(-20%, -50%) rotate(-14deg)",
                    }}
                  >
                    <svg
                      ref={photoCostumeRef}
                      viewBox="0 0 160 140"
                      fill="none"
                      className="h-full w-full"
                    >
                      <rect
                        x="34"
                        y="84"
                        width="22"
                        height="46"
                        rx="8"
                        fill="#141414"
                      />
                      <path
                        d="M16 54 L106 16 L106 106 L16 76 Z"
                        fill="#FF7A3D"
                        stroke="#141414"
                        strokeWidth="8"
                        strokeLinejoin="round"
                      />
                      <ellipse
                        cx="106"
                        cy="61"
                        rx="14"
                        ry="45"
                        fill="#FFD43B"
                        stroke="#141414"
                        strokeWidth="7"
                      />
                      <path
                        d="M134 38 Q152 61 134 84"
                        stroke="#35C77B"
                        strokeWidth="8"
                        strokeLinecap="round"
                        fill="none"
                      />
                    </svg>
                  </div>
                )}

                {/* ?debug=anchors overlay */}
                {showDebugAnchors && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-40 border border-dashed border-red-500/70"
                  >
                    {[
                      { label: "hairTop", x: HEADSHOT_ANCHORS.headCenterX, y: HEADSHOT_ANCHORS.hairTopY },
                      { label: "hairline", x: HEADSHOT_ANCHORS.headCenterX, y: HEADSHOT_ANCHORS.hairlineY },
                      { label: "leftEar", x: HEADSHOT_ANCHORS.leftEar.x, y: HEADSHOT_ANCHORS.leftEar.y },
                      { label: "rightEar", x: HEADSHOT_ANCHORS.rightEar.x, y: HEADSHOT_ANCHORS.rightEar.y },
                      { label: "chin", x: HEADSHOT_ANCHORS.headCenterX, y: HEADSHOT_ANCHORS.chinY },
                      { label: "shL", x: HEADSHOT_ANCHORS.shoulders.leftX, y: HEADSHOT_ANCHORS.shoulders.y },
                      { label: "shR", x: HEADSHOT_ANCHORS.shoulders.rightX, y: HEADSHOT_ANCHORS.shoulders.y },
                    ].map((pt) => (
                      <div
                        key={pt.label}
                        className="absolute -translate-x-1/2 -translate-y-1/2"
                        style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                      >
                        <span className="block h-2.5 w-2.5 rounded-full border border-white bg-red-600 shadow" />
                        <span className="ml-1.5 whitespace-nowrap rounded bg-black/80 px-1 py-0.5 font-mono text-[9px] text-white">
                          {pt.label} ({pt.x}%, {pt.y}%)
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Orb Mascot (mobile/tablet) */}
              <div className="lg:hidden absolute left-0 top-[22%] z-30 origin-top-left [@media(max-height:540px)]:scale-[0.7]">
                <Mascot
                  costume={mascotCostume}
                  size={80}
                  boundsRef={stageRef}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Orb: bottom-right, balanced with the figure and clear of the folder dock */}
        <div className="hidden lg:block absolute right-[clamp(12px,4vw,72px)] bottom-[clamp(2.75rem,5dvh,3.5rem)] z-40">
          <Mascot
            costume={mascotCostume}
            size={156}
            boundsRef={stageRef}
          />
        </div>

        {/* ROW 2 (auto): Frosted Folder Dock */}
        <div className="relative z-30 flex items-end justify-center max-lg:-mt-1 lg:-mt-10">
          <span className="hidden lg:block absolute left-0 bottom-1.5 font-mono text-xs text-[var(--text-muted)]">
            Fashion → Code → Community
          </span>

          <div
            ref={dockRef}
            className="grid grid-cols-3 gap-2 sm:gap-5 items-end rounded-3xl border border-[var(--border)] bg-[var(--surface-nav)] backdrop-blur-md px-2.5 py-2 sm:px-6 sm:py-3 shadow-lg w-full max-w-[360px] sm:max-w-[520px] lg:max-w-[560px]"
          >
            {HOME_CONTENT.choices.map((choice) => {
              const world = WORLDS[choice.id];
              const href = getWorldHref(choice.id, hostname);
              const isExternal = href.startsWith("http");

              return (
                <div key={choice.id} data-folder-slot className="flex h-full">
                  <DesktopFolder
                    worldId={choice.id}
                    label={choice.title}
                    accentColor={world.colors.accents[0]}
                    cards={choice.pills}
                    href={href}
                    isExternal={isExternal}
                    isActive={activeWorld === choice.id}
                    onHoverStart={() => handleFolderHover(choice.id)}
                    onHoverEnd={handleFolderLeave}
                    onOpen={(e) =>
                      handleFolderOpen(e, choice.id, href, isExternal)
                    }
                  />
                </div>
              );
            })}
          </div>

          <span className="hidden lg:block absolute right-0 bottom-1.5 font-mono text-xs text-[var(--text-muted)]">
            © 2026
          </span>
        </div>
      </section>
    </>
  );
}
