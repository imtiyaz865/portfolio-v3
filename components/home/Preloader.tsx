"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { PROFILE } from "@/content";
import { gsap, registerGsapPlugins, useGSAP } from "@/lib/gsap";

const FOLDERS = [
  { id: "dev", color: "#3D5AFE", word: "Build" },
  { id: "design", color: "#FF4FD8", word: "Design" },
  { id: "community", color: "#FF7A3D", word: "Gather" },
] as const;

// In-memory flag: resets on full page load / refresh, persists across in-app navigation
let hasPlayedThisLoad = false;

function FolderGraphic({
  color,
  flapRef,
}: {
  color: string;
  flapRef?: React.RefObject<SVGGElement | null>;
}) {
  return (
    <svg
      width="136"
      height="108"
      viewBox="0 0 136 108"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-[clamp(76px,16vw,122px)] w-auto drop-shadow-[0_10px_20px_rgba(20,20,20,0.14)]"
      aria-hidden="true"
    >
      <g data-folder="back">
        <path
          d="M10 20 C10 13, 15 8, 22 8 L48 8 C53 8, 56 11, 59 15 L63 20 L114 20 C121 20, 126 25, 126 32 L126 90 C126 97, 121 102, 114 102 L22 102 C15 102, 10 97, 10 90 Z"
          fill={color}
          stroke="var(--ink-stroke)"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      </g>
      <g data-folder="papers">
        <rect
          x="22"
          y="26"
          width="92"
          height="28"
          rx="5"
          fill="#FFFFFF"
          stroke="var(--ink-stroke)"
          strokeWidth="2.8"
        />
        <rect
          x="28"
          y="31"
          width="42"
          height="4"
          rx="2"
          fill="#141414"
          opacity="0.2"
        />
      </g>
      <g ref={flapRef} data-folder="flap">
        <path
          d="M8 40 C8 34, 13 30, 19 30 L117 30 C123 30, 128 34, 128 40 L124 92 C123.5 98, 119 102, 113 102 L23 102 C17 102, 12.5 98, 12 92 Z"
          fill={color}
          stroke="var(--ink-stroke)"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M22 40 L114 40"
          stroke="#FFFFFF"
          strokeOpacity="0.45"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export function Preloader({ onComplete }: { onComplete?: () => void }) {
  // Always false on SSR & first load; true only on in-app navigation back to /
  const [dismissed, setDismissed] = useState(() => hasPlayedThisLoad);

  const overlayRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const folder0Ref = useRef<HTMLDivElement>(null);
  const folder1Ref = useRef<HTMLDivElement>(null);
  const folder2Ref = useRef<HTMLDivElement>(null);
  const frontFlapRef = useRef<SVGGElement>(null);
  const wordRef = useRef<HTMLParagraphElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const dismissedRef = useRef(hasPlayedThisLoad);
  const completeFiredRef = useRef(false);

  const fireComplete = useCallback(() => {
    if (completeFiredRef.current) return;
    completeFiredRef.current = true;
    onComplete?.();
  }, [onComplete]);

  const unlockInput = useCallback(() => {
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    document.body.style.touchAction = "";
  }, []);

  const clearWillChange = useCallback(() => {
    const els = [
      overlayRef.current,
      orbRef.current,
      folder0Ref.current,
      folder1Ref.current,
      folder2Ref.current,
      frontFlapRef.current,
    ];
    els.forEach((el) => {
      if (el) el.style.willChange = "auto";
    });
  }, []);

  const finishPreloader = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    hasPlayedThisLoad = true;
    clearWillChange();
    unlockInput();
    fireComplete();
    setDismissed(true);
  }, [clearWillChange, fireComplete, unlockInput]);

  const skipToExit = useCallback(() => {
    if (dismissedRef.current) return;
    const tl = timelineRef.current;
    if (!tl) {
      finishPreloader();
      return;
    }
    const exitTime = tl.labels.exit ?? 2.85;
    if (tl.time() < exitTime) {
      if (counterRef.current) counterRef.current.textContent = "100";
      tl.play("exit");
    } else {
      finishPreloader();
    }
  }, [finishPreloader]);

  // If already played in this load (in-app navigation back to /), fire onComplete immediately
  useLayoutEffect(() => {
    if (hasPlayedThisLoad) {
      queueMicrotask(fireComplete);
      return;
    }

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.touchAction = "none";

    return () => {
      unlockInput();
    };
  }, [fireComplete, unlockInput]);

  // Skip to exit on any key while active
  useEffect(() => {
    if (dismissed) return;

    const onKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      skipToExit();
    };

    window.addEventListener("keydown", onKeyDown, { capture: true });
    return () => {
      window.removeEventListener("keydown", onKeyDown, { capture: true });
    };
  }, [dismissed, skipToExit]);

  // Single GSAP timeline (~4.0s total); Strict Mode safe; reduced motion uses short simple fade
  useGSAP(
    () => {
      if (dismissed || hasPlayedThisLoad || !overlayRef.current) return;
      registerGsapPlugins();

      // Preload fonts & headshot.png
      if (document.fonts?.load) {
        document.fonts.load('700 1em "Google Sans Flex"').catch(() => {});
      }
      const preloadImg = new window.Image();
      preloadImg.src = PROFILE.headshotPath;

      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      const overlay = overlayRef.current;
      overlay.style.willChange = "opacity";

      if (prefersReduced) {
        const reducedTl = gsap.timeline({
          onComplete: finishPreloader,
        });
        timelineRef.current = reducedTl;
        reducedTl
          .call(fireComplete, undefined, 0.1)
          .to(overlay, { opacity: 0, duration: 0.35, ease: "power2.out" }, 0.15);
        return;
      }

      const orb = orbRef.current;
      const f0 = folder0Ref.current;
      const f1 = folder1Ref.current;
      const f2 = folder2Ref.current;
      const flap = frontFlapRef.current;
      const wordEl = wordRef.current;

      [orb, f0, f1, f2, flap].forEach((el) => {
        if (el) el.style.willChange = "transform, opacity";
      });

      const tl = gsap.timeline({
        onComplete: finishPreloader,
      });
      timelineRef.current = tl;

      // Initial states (transform & opacity only)
      if (orb) gsap.set(orb, { y: -150, opacity: 0, scaleX: 0.9, scaleY: 1.1 });
      if (f0) gsap.set(f0, { x: -165, y: -36, rotation: -14, opacity: 0, scale: 0.82 });
      if (f1) gsap.set(f1, { x: 165, y: -36, rotation: 14, opacity: 0, scale: 0.82 });
      if (f2) gsap.set(f2, { y: -115, rotation: -6, opacity: 0, scale: 0.82 });

      // Counter 0 -> 100 driven by timeline until exit starts at 2.85s (no React state per frame)
      const counterProxy = { value: 0 };
      tl.to(
        counterProxy,
        {
          value: 100,
          duration: 2.85,
          ease: "none",
          onUpdate: () => {
            if (counterRef.current) {
              counterRef.current.textContent = String(Math.round(counterProxy.value));
            }
          },
        },
        0
      );

      // 1. Orb drops in with anticipation & squash (0.00 -> 0.55s)
      if (orb) {
        tl.to(
          orb,
          { y: 0, opacity: 1, scaleX: 0.94, scaleY: 1.08, duration: 0.3, ease: "power3.in" },
          0
        )
          .to(
            orb,
            { scaleX: 1.22, scaleY: 0.76, y: 8, duration: 0.1, ease: "power2.out" },
            0.3
          )
          .to(
            orb,
            { scaleX: 1, scaleY: 1, y: 0, duration: 0.15, ease: "back.out(2.2)" },
            0.4
          );
      }

      // 2. Folders fly in with anticipation & overshoot; Orb reacts to each (0.55 -> 2.35s)
      const bumpFolder = (
        folderEl: HTMLDivElement | null,
        at: number,
        word: string,
        finalRot: number,
        finalY: number,
        bumpDir: number
      ) => {
        if (folderEl) {
          // Slight overshoot then settle
          tl.to(
            folderEl,
            {
              x: -bumpDir * 6,
              y: finalY + 5,
              rotation: finalRot + bumpDir * 4,
              scale: 1.06,
              opacity: 1,
              duration: 0.32,
              ease: "power3.out",
            },
            at
          ).to(
            folderEl,
            {
              x: 0,
              y: finalY,
              rotation: finalRot,
              scale: 1,
              duration: 0.22,
              ease: "back.out(1.8)",
            },
            at + 0.32
          );
        }

        tl.call(
          () => {
            if (wordEl) wordEl.textContent = word;
          },
          undefined,
          at + 0.08
        );

        if (wordEl) {
          tl.fromTo(
            wordEl,
            { y: 6, opacity: 0.75 },
            { y: 0, opacity: 1, duration: 0.2, ease: "power2.out" },
            at + 0.08
          );
        }

        // Orb anticipation + bump reaction
        if (orb) {
          tl.to(
            orb,
            {
              x: -bumpDir * 6,
              scaleX: 1.06,
              scaleY: 0.92,
              duration: 0.08,
              ease: "power2.in",
            },
            at + 0.14
          )
            .to(
              orb,
              {
                x: bumpDir * 14,
                y: -12,
                scaleX: 0.94,
                scaleY: 1.08,
                duration: 0.14,
                ease: "power2.out",
              },
              at + 0.22
            )
            .to(
              orb,
              {
                x: 0,
                y: 0,
                scaleX: 1,
                scaleY: 1,
                duration: 0.2,
                ease: "back.out(1.6)",
              },
              at + 0.36
            );
        }
      };

      bumpFolder(f0, 0.55, "Build", -5, -8, -1);
      bumpFolder(f1, 1.15, "Design", 4, -4, 1);
      bumpFolder(f2, 1.75, "Gather", 0, 0, -1);

      // 3. Stack hold (2.35 -> 2.85s), then Exit (~1.15s -> 4.00s total)
      tl.addLabel("exit", 2.85);

      if (flap) {
        tl.to(
          flap,
          {
            y: 12,
            scaleY: 0.65,
            skewX: -10,
            transformOrigin: "50% 100%",
            duration: 0.35,
            ease: "power2.out",
          },
          "exit"
        );
      }

      // Exit flap & home entrance overlap by 0.3s (exit opens 2.85->3.20, home starts 3.05)
      tl.call(fireComplete, undefined, "exit+=0.2");

      if (orb) {
        tl.to(orb, { opacity: 0, scale: 0.85, duration: 0.3, ease: "power2.in" }, "exit+=0.15");
      }
      if (f0) {
        tl.to(f0, { opacity: 0, scale: 0.9, duration: 0.3, ease: "power2.in" }, "exit+=0.15");
      }
      if (f1) {
        tl.to(f1, { opacity: 0, scale: 0.9, duration: 0.3, ease: "power2.in" }, "exit+=0.15");
      }

      if (f2) {
        tl.to(
          f2,
          {
            scale: 18,
            opacity: 0,
            duration: 0.85,
            ease: "power3.in",
          },
          "exit+=0.25"
        );
      }

      tl.to(
        overlay,
        {
          opacity: 0,
          duration: 0.45,
          ease: "power2.out",
        },
        "exit+=0.7"
      );

      return () => {
        timelineRef.current = null;
        clearWillChange();
      };
    },
    { scope: overlayRef, dependencies: [dismissed] }
  );

  if (dismissed) return null;

  return (
    <div
      ref={overlayRef}
      onClick={skipToExit}
      role="dialog"
      aria-modal="true"
      aria-label="Intro animation — click or press any key to skip"
      className="fixed inset-0 z-[100] flex cursor-pointer select-none flex-col items-center justify-center overflow-hidden bg-[var(--bg)] text-[var(--text)]"
      style={{
        backgroundImage:
          "radial-gradient(var(--dot-color) 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
    >
      {/* Center stage: stacked folders + Orb + changing word */}
      <div className="relative flex flex-col items-center justify-center px-4">
        <div className="relative flex h-[clamp(140px,24vw,210px)] w-[clamp(220px,42vw,320px)] items-end justify-center">
          {/* Orb beside/behind stack */}
          <div ref={orbRef} className="relative z-40 mr-2 mb-1 shrink-0">
            <svg
              width="84"
              height="84"
              viewBox="0 0 200 200"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-[clamp(64px,13vw,92px)] w-auto"
              aria-hidden="true"
            >
              <path
                d="M100 58 C100 38, 118 32, 114 20"
                stroke="#141414"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <circle
                cx="114"
                cy="18"
                r="9.5"
                fill="#FF7A3D"
                stroke="#141414"
                strokeWidth="5"
              />
              <path
                d="M40 124 C38 82, 62 56, 100 56 C138 56, 162 82, 160 124 C159 152, 146 168, 132 168 C124 168, 122 160, 114 160 L86 160 C78 160, 76 168, 68 168 C54 168, 41 152, 40 124 Z"
                fill="#FFD43B"
                stroke="#141414"
                strokeWidth="6"
                strokeLinejoin="round"
              />
              <ellipse
                cx="82"
                cy="104"
                rx="13.5"
                ry="17.5"
                fill="#FFFFFF"
                stroke="#141414"
                strokeWidth="4.5"
              />
              <ellipse
                cx="118"
                cy="104"
                rx="13.5"
                ry="17.5"
                fill="#FFFFFF"
                stroke="#141414"
                strokeWidth="4.5"
              />
              <circle cx="84" cy="100" r="7.5" fill="#141414" />
              <circle cx="120" cy="100" r="7.5" fill="#141414" />
              <path
                d="M91 128 Q100 136 109 128"
                stroke="#141414"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Stacked Folders: Blue -> Pink -> Orange (front) */}
          <div className="relative h-[clamp(76px,16vw,122px)] w-[clamp(96px,20vw,154px)]">
            <div ref={folder0Ref} className="absolute inset-0 z-10 flex items-center justify-center">
              <FolderGraphic color={FOLDERS[0].color} />
            </div>
            <div ref={folder1Ref} className="absolute inset-0 z-20 flex items-center justify-center">
              <FolderGraphic color={FOLDERS[1].color} />
            </div>
            <div ref={folder2Ref} className="absolute inset-0 z-30 flex items-center justify-center">
              <FolderGraphic color={FOLDERS[2].color} flapRef={frontFlapRef} />
            </div>
          </div>
        </div>

        {/* Changing action word */}
        <p
          ref={wordRef}
          className="mt-5 font-display text-[clamp(1.5rem,4vw,2.5rem)] font-bold tracking-[-0.03em] text-[var(--text)]"
        >
          {FOLDERS[0].word}
        </p>
      </div>

      {/* Bottom-left big 0->100 counter */}
      <div className="pointer-events-none absolute bottom-5 left-5 sm:bottom-8 sm:left-8 flex items-baseline gap-1 font-display">
        <span
          ref={counterRef}
          className="text-[clamp(2.75rem,9vw,6rem)] font-bold leading-none tracking-[-0.04em] tabular-nums text-[var(--text)]"
        >
          0
        </span>
        <span className="text-sm sm:text-base font-semibold text-[var(--text-muted)]">
          %
        </span>
      </div>

      {/* Bottom-right skip hint */}
      <p className="pointer-events-none absolute bottom-6 right-5 sm:bottom-9 sm:right-8 font-display text-[11px] font-medium uppercase tracking-widest text-[var(--text-muted)]">
        Click or press any key
      </p>
    </div>
  );
}
