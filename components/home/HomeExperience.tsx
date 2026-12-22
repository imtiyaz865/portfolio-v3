"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
} from "react";
import { HOME_CONTENT, PROFILE, type MascotCostume } from "@/content";
import { WORLDS, getWorldHref, type WorldId } from "@/lib/config";
import { gsap, registerGsapPlugins } from "@/lib/gsap";
import { Mascot } from "@/components/mascot/Mascot";
import { DesktopFolder } from "./DesktopFolder";
import { Preloader } from "./Preloader";

const PHOTO_LINES = [
  "Hey, pick a folder below!",
  "Three worlds, one human.",
  "Built from scratch.",
  "Say hi anytime.",
];

export function HomeExperience() {
  const router = useRouter();
  const stageRef = useRef<HTMLElement>(null);
  const photoWrapRef = useRef<HTMLDivElement>(null);
  const transitionCurtainRef = useRef<HTMLDivElement>(null);
  const photoSpeechTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lineIdxRef = useRef(0);

  const [activeWorld, setActiveWorld] = useState<WorldId>("home");
  const [photoSpeech, setPhotoSpeech] = useState<string | null>(null);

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

  useEffect(() => {
    return () => {
      if (photoSpeechTimerRef.current) {
        clearTimeout(photoSpeechTimerRef.current);
      }
    };
  }, []);

  // Gentle 3D tilt on portrait (fine pointers only, respects reduced motion)
  useEffect(() => {
    const isFine = window.matchMedia("(pointer: fine)").matches;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!isFine || prefersReduced || !photoWrapRef.current) return;

    const tiltX = gsap.quickTo(photoWrapRef.current, "rotationY", {
      duration: 0.45,
      ease: "power3.out",
    });
    const tiltY = gsap.quickTo(photoWrapRef.current, "rotationX", {
      duration: 0.45,
      ease: "power3.out",
    });

    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      tiltX(nx * 6);
      tiltY(-ny * 4);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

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
        scaleX: 1.06,
        scaleY: 0.93,
        duration: 0.12,
        transformOrigin: "50% 100%",
        ease: "power2.out",
      })
      .to(photoWrapRef.current, {
        scaleX: 1,
        scaleY: 1,
        duration: 0.42,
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
    folderEl: HTMLElement | null,
    cardsEl: HTMLElement | null
  ) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const curtain = transitionCurtainRef.current;
    if (!curtain || !folderEl) return;

    e.preventDefault();
    registerGsapPlugins();

    const accent = WORLDS[worldId].colors.accents[0];
    const rect = folderEl.getBoundingClientRect();
    const isExternal = href.startsWith("http");

    sessionStorage.setItem("imtiyaz_wipe_accent", accent);

    const tl = gsap.timeline({
      onComplete: () => {
        if (isExternal) {
          window.location.href = href;
        } else {
          router.push(href);
        }
      },
    });

    if (cardsEl) {
      const peekCards = cardsEl.querySelectorAll<HTMLElement>("[data-peek-card]");
      tl.to(
        peekCards,
        {
          y: -40,
          opacity: 1,
          scale: 1.08,
          duration: 0.2,
          stagger: 0.03,
          ease: "power2.out",
        },
        0
      );
    }

    gsap.set(curtain, {
      display: "block",
      position: "fixed",
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
      borderRadius: "16px",
      backgroundColor: accent,
      zIndex: 90,
      opacity: 1,
    });

    tl.to(
      curtain,
      {
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        borderRadius: "0px",
        duration: 0.42,
        ease: "power3.inOut",
      },
      0.16
    );
  }

  const mascotCostume: MascotCostume =
    activeWorld === "home" ? "none" : activeWorld;

  const activeAccent =
    activeWorld === "home" ? "#FFD43B" : WORLDS[activeWorld].colors.accents[0];

  return (
    <>
      <Preloader />

      <div
        ref={transitionCurtainRef}
        aria-hidden="true"
        className="pointer-events-none hidden"
      />

      {/* Editorial Split Hero */}
      <section
        ref={stageRef}
        className="relative mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 pt-3 pb-6 sm:px-10 sm:py-6 lg:min-h-[calc(100svh-5rem)] lg:px-16"
        style={{
          backgroundColor: "var(--bg)",
          backgroundImage:
            "radial-gradient(var(--dot-color) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      >
        {/* Asymmetric Two-Column Main Stage */}
        <div className="grid flex-1 items-center gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12">
          {/* LEFT SIDE (Desktop) / Second (Mobile): Editorial Portrait + Orb */}
          <div
            className="order-2 lg:order-1 relative flex items-end justify-center pt-2"
            style={{ perspective: "900px" }}
          >
            {/* Subtle editorial arch/frame behind cutout */}
            <div className="relative flex w-full max-w-[340px] sm:max-w-[400px] lg:max-w-[440px] items-end justify-center">
              <div
                aria-hidden="true"
                className="absolute inset-x-4 bottom-0 h-[84%] rounded-t-[180px] border-2 border-[var(--border)] transition-colors duration-300"
                style={{
                  backgroundColor: "var(--bg-secondary)",
                  boxShadow: `10px 10px 0px ${activeAccent}`,
                }}
              />

              {/* Portrait Cutout */}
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
                className="relative z-10 cursor-pointer aspect-[370/405] h-[300px] sm:h-[380px] lg:h-[440px] w-auto select-none overflow-hidden"
              >
                {photoSpeech && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="pointer-events-none absolute top-3 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-1 text-xs font-bold text-[var(--text)] shadow-md"
                  >
                    {photoSpeech}
                  </div>
                )}

                <Image
                  src={PROFILE.headshotPath}
                  alt={PROFILE.name}
                  fill
                  priority
                  sizes="(max-width: 640px) 280px, (max-width: 1024px) 350px, 410px"
                  className="object-contain object-bottom [filter:drop-shadow(3px_0_0_var(--sticker-outline))_drop-shadow(-3px_0_0_var(--sticker-outline))_drop-shadow(0_3px_0_var(--sticker-outline))_drop-shadow(0_-3px_0_var(--sticker-outline))_drop-shadow(0_12px_20px_rgba(0,0,0,0.18))]"
                />

                {/* Fitted head accessories on folder hover */}
                {activeWorld === "dev" && (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 200 120"
                    className="pointer-events-none absolute top-[6%] left-1/2 -translate-x-1/2 w-[48%] z-20"
                  >
                    <path
                      d="M32 82 C32 20, 168 20, 168 82"
                      stroke="#141414"
                      strokeWidth="12"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <path
                      d="M32 82 C32 20, 168 20, 168 82"
                      stroke="#3D5AFE"
                      strokeWidth="6"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <rect x="18" y="66" width="22" height="36" rx="11" fill="#3D5AFE" stroke="#141414" strokeWidth="4" />
                    <rect x="160" y="66" width="22" height="36" rx="11" fill="#3D5AFE" stroke="#141414" strokeWidth="4" />
                  </svg>
                )}

                {activeWorld === "design" && (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 180 90"
                    className="pointer-events-none absolute -top-[2%] left-[48%] -translate-x-1/2 w-[44%] -rotate-6 z-20"
                  >
                    <path d="M84 22 L88 10" stroke="#141414" strokeWidth="5" strokeLinecap="round" />
                    <path
                      d="M28 58 C24 28, 70 18, 102 22 C136 26, 156 42, 146 60 C134 72, 38 72, 28 58 Z"
                      fill="#FF4FD8"
                      stroke="#141414"
                      strokeWidth="5"
                      strokeLinejoin="round"
                    />
                    <path d="M36 62 Q88 70 140 62" stroke="#141414" strokeWidth="5" strokeLinecap="round" />
                  </svg>
                )}

                {activeWorld === "community" && (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 100 80"
                    className="pointer-events-none absolute top-[34%] right-[8%] w-[26%] -rotate-12 z-20"
                  >
                    <rect x="18" y="42" width="12" height="22" rx="4" fill="#141414" />
                    <path
                      d="M10 30 L64 12 L64 56 L10 40 Z"
                      fill="#FF7A3D"
                      stroke="#141414"
                      strokeWidth="4.5"
                      strokeLinejoin="round"
                    />
                    <ellipse cx="64" cy="34" rx="7" ry="22" fill="#FFD43B" stroke="#141414" strokeWidth="4.5" />
                  </svg>
                )}
              </div>

              {/* Orb Mascot nearby without overlapping face/shoulders */}
              <div className="absolute -bottom-3 -left-1 sm:-left-6 z-20">
                <div className="sm:hidden">
                  <Mascot costume={mascotCostume} size={76} />
                </div>
                <div className="hidden sm:block">
                  <Mascot costume={mascotCostume} size={108} />
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE (Desktop) / First (Mobile): Editorial Typography */}
          <div className="order-1 lg:order-2 flex flex-col items-start text-left space-y-4 sm:space-y-5">
            {/* Location Indicator */}
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-1 text-xs font-medium text-[var(--text-muted)]">
              <span
                className="h-2 w-2 rounded-full bg-[#35C77B]"
                aria-hidden="true"
              />
              <span>{PROFILE.location}</span>
            </div>

            {/* Intro label + Strong Headline */}
            <div className="space-y-1.5">
              <p className="font-display text-lg sm:text-xl font-medium text-[var(--text-muted)]">
                Hi, I&apos;m
              </p>
              <h1 className="font-display text-[clamp(2.75rem,7.5vw,5.25rem)] font-bold leading-[0.96] tracking-[-0.035em] text-[var(--text)]">
                Imtiyaz Alam
              </h1>
            </div>

            {/* Main introduction */}
            <p className="max-w-lg font-display text-xl sm:text-2xl lg:text-[1.65rem] font-medium leading-[1.35] text-[var(--text)]">
              {HOME_CONTENT.headline}
            </p>

            {/* Identity line */}
            <p className="text-sm sm:text-base font-medium text-[var(--text-muted)]">
              Developer · Designer · Video Editor · Community Builder
            </p>
          </div>
        </div>

        {/* Horizontal Row of Three Interactive Folder Tiles */}
        <div className="grid grid-cols-3 gap-2 sm:gap-5 items-stretch pt-2">
          {HOME_CONTENT.choices.map((choice) => {
            const world = WORLDS[choice.id];
            const href = getWorldHref(choice.id, hostname);
            const isExternal = href.startsWith("http");

            return (
              <DesktopFolder
                key={choice.id}
                worldId={choice.id}
                label={choice.title}
                description={choice.description}
                accentColor={world.colors.accents[0]}
                cards={choice.pills}
                href={href}
                isExternal={isExternal}
                isActive={activeWorld === choice.id}
                onHoverStart={() => handleFolderHover(choice.id)}
                onHoverEnd={handleFolderLeave}
                onOpen={(e, folderEl, cardsEl) =>
                  handleFolderOpen(e, choice.id, href, folderEl, cardsEl)
                }
              />
            );
          })}
        </div>
      </section>
    </>
  );
}
