"use client";

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import {
  MASCOT_DOZE_LINE,
  MASCOT_LINES,
  MASCOT_THROWN_LINE,
  MASCOT_WAKE_LINE,
  type MascotCostume,
} from "@/content";
import { Draggable, gsap, registerGsapPlugins, useGSAP } from "@/lib/gsap";

export type MascotState =
  | "idle"
  | "look"
  | "sleep"
  | "wake"
  | "hop"
  | "drag"
  | "throw"
  | "return";

export interface MascotHandle {
  triggerState: (state: MascotState) => void;
  say: (line?: string) => void;
}

export interface MascotProps {
  costume?: MascotCostume;
  size?: number;
  interactive?: boolean;
  forceReducedMotion?: boolean;
  boundsRef?: React.RefObject<HTMLElement | null>;
  className?: string;
  onStateChange?: (state: MascotState) => void;
}

export const Mascot = forwardRef<MascotHandle, MascotProps>(function Mascot(
  {
    costume = "none",
    size = 140,
    interactive = true,
    forceReducedMotion = false,
    boundsRef,
    className = "",
    onStateChange,
  },
  ref
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const magnetRef = useRef<HTMLDivElement>(null);
  const characterRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<SVGGElement>(null);
  const pupilsRef = useRef<SVGGElement>(null);
  const lidsRef = useRef<SVGGElement>(null);
  const antennaRef = useRef<SVGGElement>(null);
  const costumeRef = useRef<SVGGElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);

  const [speech, setSpeech] = useState<string | null>(null);
  const [isSleeping, setIsSleeping] = useState(false);
  const [prefersReduced, setPrefersReduced] = useState(false);

  const lineIndexRef = useRef(0);
  const speechTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sleepTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stateRef = useRef<MascotState>("idle");
  const draggableRef = useRef<Draggable[] | null>(null);

  const reducedMotion = forceReducedMotion || prefersReduced;
  const canDrag = interactive && !reducedMotion;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const sync = () => {
      setPrefersReduced(mq.matches);
    };
    const raf = requestAnimationFrame(sync);

    mq.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(raf);
      mq.removeEventListener("change", sync);
    };
  }, []);

  const killBodyTweens = useCallback(() => {
    gsap.killTweensOf([
      characterRef.current,
      bodyRef.current,
      antennaRef.current,
      lidsRef.current,
      shadowRef.current,
    ]);
  }, []);

  const updateBubblePosition = useCallback(() => {
    const root = rootRef.current;
    const bubble = bubbleRef.current;
    if (!root || !bubble) return;

    const rect = root.getBoundingClientRect();
    // Flip below Orb if near top of viewport / nav
    if (rect.top < 110) {
      bubble.style.bottom = "auto";
      bubble.style.top = "100%";
      bubble.style.marginTop = "8px";
      bubble.style.marginBottom = "0px";
    } else {
      bubble.style.top = "auto";
      bubble.style.bottom = "100%";
      bubble.style.marginBottom = "8px";
      bubble.style.marginTop = "0px";
    }

    // Clamp horizontally inside viewport [8px, innerWidth - 8px]
    bubble.style.marginLeft = "0px";
    const bRect = bubble.getBoundingClientRect();
    if (bRect.left < 8) {
      bubble.style.marginLeft = `${8 - bRect.left}px`;
    } else if (bRect.right > window.innerWidth - 8) {
      bubble.style.marginLeft = `${window.innerWidth - 8 - bRect.right}px`;
    }
  }, []);

  useEffect(() => {
    if (!speech) return;
    const raf = requestAnimationFrame(updateBubblePosition);
    return () => cancelAnimationFrame(raf);
  }, [speech, updateBubblePosition]);

  const showSpeech = useCallback(
    (customLine?: string) => {
      if (speechTimerRef.current) clearTimeout(speechTimerRef.current);
      const lines = MASCOT_LINES[costume];
      const line = customLine ?? lines[lineIndexRef.current++ % lines.length];
      setSpeech(line);
      speechTimerRef.current = setTimeout(() => {
        setSpeech(null);
      }, 2400);
    },
    [costume]
  );

  const startIdleLoop = useCallback(() => {
    if (reducedMotion || !bodyRef.current || !antennaRef.current) return;
    gsap.to(bodyRef.current, {
      scaleY: 1.03,
      scaleX: 0.98,
      transformOrigin: "50% 90%",
      duration: 1.8,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });
    gsap.to(antennaRef.current, {
      rotation: 5,
      transformOrigin: "100px 58px",
      duration: 2.2,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });
  }, [reducedMotion]);

  const scheduleSleep = useCallback(() => {
    if (sleepTimerRef.current) clearTimeout(sleepTimerRef.current);
    if (!interactive || reducedMotion) return;

    sleepTimerRef.current = setTimeout(() => {
      if (stateRef.current !== "idle" && stateRef.current !== "look") return;
      stateRef.current = "sleep";
      setIsSleeping(true);
      onStateChange?.("sleep");
      setSpeech(MASCOT_DOZE_LINE);

      killBodyTweens();
      if (lidsRef.current) {
        gsap.to(lidsRef.current, { opacity: 1, duration: 0.35, ease: "power2.out" });
      }
      if (bodyRef.current) {
        gsap.to(bodyRef.current, {
          scaleY: 0.94,
          scaleX: 1.04,
          transformOrigin: "50% 90%",
          duration: 0.55,
          ease: "power2.out",
        });
      }
      if (antennaRef.current) {
        gsap.to(antennaRef.current, {
          rotation: -14,
          transformOrigin: "100px 58px",
          duration: 0.55,
          ease: "power2.out",
        });
      }
    }, 12000);
  }, [interactive, killBodyTweens, onStateChange, reducedMotion]);

  const transitionTo = useCallback(
    (next: MascotState) => {
      stateRef.current = next;
      setIsSleeping(next === "sleep");
      onStateChange?.(next);

      if (next !== "sleep" && speech === MASCOT_DOZE_LINE) {
        setSpeech(null);
      }

      if (reducedMotion) {
        if (next === "hop" || next === "wake") showSpeech();
        return;
      }

      if (next === "idle") {
        killBodyTweens();
        if (lidsRef.current) gsap.set(lidsRef.current, { opacity: 0 });
        if (characterRef.current) gsap.set(characterRef.current, { y: 0 });
        if (bodyRef.current) gsap.set(bodyRef.current, { scaleX: 1, scaleY: 1 });
        if (antennaRef.current) gsap.set(antennaRef.current, { rotation: 0 });
        if (shadowRef.current) gsap.set(shadowRef.current, { scaleX: 1, opacity: 0.18 });
        startIdleLoop();
        scheduleSleep();
        return;
      }

      if (next === "look") {
        scheduleSleep();
        if (!pupilsRef.current) return;
        gsap
          .timeline({ onComplete: () => transitionTo("idle") })
          .to(pupilsRef.current, { x: -4, y: -1.5, duration: 0.25, ease: "power2.out" })
          .to(pupilsRef.current, { x: 4, y: -1, duration: 0.35, delay: 0.2, ease: "power2.inOut" })
          .to(pupilsRef.current, { x: 0, y: 0, duration: 0.25, delay: 0.15, ease: "power2.out" });
        return;
      }

      if (next === "wake") {
        killBodyTweens();
        showSpeech(MASCOT_WAKE_LINE);
        if (lidsRef.current) gsap.to(lidsRef.current, { opacity: 0, duration: 0.15 });
        if (antennaRef.current) {
          gsap.to(antennaRef.current, {
            rotation: 0,
            duration: 0.4,
            ease: "elastic.out(1, 0.45)",
            transformOrigin: "100px 58px",
          });
        }
        if (bodyRef.current) {
          gsap.fromTo(
            bodyRef.current,
            { scaleY: 0.88, scaleX: 1.08 },
            {
              scaleY: 1,
              scaleX: 1,
              duration: 0.4,
              ease: "elastic.out(1, 0.5)",
              transformOrigin: "50% 90%",
              onComplete: () => transitionTo("idle"),
            }
          );
        } else {
          transitionTo("idle");
        }
        return;
      }

      if (next === "hop") {
        killBodyTweens();
        showSpeech();
        if (!characterRef.current || !bodyRef.current || !shadowRef.current || !antennaRef.current) {
          transitionTo("idle");
          return;
        }
        if (lidsRef.current) gsap.set(lidsRef.current, { opacity: 0 });
        gsap
          .timeline({ onComplete: () => transitionTo("idle") })
          .to(bodyRef.current, {
            scaleX: 1.12,
            scaleY: 0.86,
            transformOrigin: "50% 90%",
            duration: 0.1,
            ease: "power2.out",
          })
          .to(characterRef.current, { y: -26, duration: 0.2, ease: "power2.out" }, "<0.04")
          .to(bodyRef.current, { scaleX: 0.93, scaleY: 1.1, duration: 0.18, ease: "power2.out" }, "<")
          .to(shadowRef.current, { scaleX: 0.72, opacity: 0.1, duration: 0.2 }, "<")
          .to(antennaRef.current, { rotation: 10, transformOrigin: "100px 58px", duration: 0.18 }, "<")
          .to(characterRef.current, { y: 0, duration: 0.22, ease: "power2.in" })
          .to(shadowRef.current, { scaleX: 1, opacity: 0.18, duration: 0.22 }, "<")
          .to(bodyRef.current, {
            scaleX: 1,
            scaleY: 1,
            duration: 0.35,
            ease: "elastic.out(1, 0.45)",
          })
          .to(antennaRef.current, { rotation: 0, duration: 0.4, ease: "elastic.out(1, 0.4)" }, "<");
        return;
      }

      if (next === "drag") {
        killBodyTweens();
        if (lidsRef.current) gsap.set(lidsRef.current, { opacity: 0 });
        if (bodyRef.current) {
          gsap.to(bodyRef.current, {
            scaleX: 0.94,
            scaleY: 1.08,
            duration: 0.18,
            transformOrigin: "50% 50%",
          });
        }
        return;
      }

      if (next === "throw") {
        showSpeech(MASCOT_THROWN_LINE);
        return;
      }

      if (next === "return") {
        killBodyTweens();
        if (!rootRef.current) {
          transitionTo("idle");
          return;
        }
        const tl = gsap.timeline({ onComplete: () => transitionTo("idle") });
        tl.to(rootRef.current, { x: 0, y: 0, rotation: 0, duration: 0.65, ease: "power3.out" });
        if (characterRef.current) {
          tl.to(
            characterRef.current,
            { y: -9, duration: 0.12, repeat: 3, yoyo: true, ease: "power1.inOut" },
            0
          );
        }
      }
    },
    [killBodyTweens, onStateChange, reducedMotion, scheduleSleep, showSpeech, speech, startIdleLoop]
  );

  useImperativeHandle(
    ref,
    () => ({
      triggerState: (target: MascotState) => transitionTo(target),
      say: (line?: string) => showSpeech(line),
    }),
    [showSpeech, transitionTo]
  );

  // Costume pop-in: animate ONLY opacity + small scale around SVG head center (no % transformOrigin)
  useEffect(() => {
    const el = costumeRef.current;
    if (!el) return;

    gsap.killTweensOf(el);

    if (costume === "none" || reducedMotion) {
      gsap.set(el, { clearProps: "transform,opacity" });
      return;
    }

    gsap.fromTo(
      el,
      { opacity: 0, scale: 0.86, svgOrigin: "100 95" },
      {
        opacity: 1,
        scale: 1,
        svgOrigin: "100 95",
        duration: 0.24,
        ease: "back.out(1.6)",
        overwrite: "auto",
        onComplete: () => {
          gsap.set(el, { clearProps: "transform" });
        },
      }
    );
  }, [costume, reducedMotion]);

  // Main GSAP setup: idle loop, blink, clamped eye tracking, Draggable + Inertia, resize reset
  useGSAP(
    () => {
      registerGsapPlugins();

      if (reducedMotion || !interactive) {
        if (draggableRef.current) {
          draggableRef.current.forEach((d) => d.kill());
          draggableRef.current = null;
        }
        return;
      }

      startIdleLoop();
      scheduleSleep();

      const blinkInterval = setInterval(() => {
        if (stateRef.current === "idle" && lidsRef.current) {
          gsap
            .timeline()
            .to(lidsRef.current, { opacity: 1, duration: 0.08 })
            .to(lidsRef.current, { opacity: 0, duration: 0.1, delay: 0.05 });
        }
      }, 3600);

      const pupilX = pupilsRef.current
        ? gsap.quickTo(pupilsRef.current, "x", { duration: 0.16, ease: "power2.out" })
        : null;
      const pupilY = pupilsRef.current
        ? gsap.quickTo(pupilsRef.current, "y", { duration: 0.16, ease: "power2.out" })
        : null;
      const bodyX = characterRef.current
        ? gsap.quickTo(characterRef.current, "x", { duration: 0.42, ease: "power3.out" })
        : null;
      const bodyY = characterRef.current
        ? gsap.quickTo(characterRef.current, "y", { duration: 0.42, ease: "power3.out" })
        : null;
      const antennaRot = antennaRef.current
        ? gsap.quickTo(antennaRef.current, "rotation", { duration: 0.55, ease: "power3.out" })
        : null;
      const magX = magnetRef.current
        ? gsap.quickTo(magnetRef.current, "x", { duration: 0.32, ease: "power3.out" })
        : null;
      const magY = magnetRef.current
        ? gsap.quickTo(magnetRef.current, "y", { duration: 0.32, ease: "power3.out" })
        : null;
      const magRot = magnetRef.current
        ? gsap.quickTo(magnetRef.current, "rotation", { duration: 0.32, ease: "power3.out" })
        : null;

      const isMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

      const handlePointerMove = (e: PointerEvent) => {
        if (!rootRef.current) return;
        if (stateRef.current === "sleep") {
          transitionTo("wake");
        } else {
          scheduleSleep();
        }

        if (
          stateRef.current === "drag" ||
          stateRef.current === "throw" ||
          stateRef.current === "return"
        ) {
          magX?.(0);
          magY?.(0);
          magRot?.(0);
          return;
        }

        const rect = rootRef.current.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const rawDx = e.clientX - cx;
        const rawDy = e.clientY - cy;
        const dist = Math.hypot(rawDx, rawDy);

        const dx = Math.max(-1, Math.min(1, rawDx / 360));
        const dy = Math.max(-1, Math.min(1, rawDy / 360));

        // Clamped so pupils never leave eye whites
        pupilX?.(dx * 4);
        pupilY?.(dy * 3.5);
        bodyX?.(dx * 5);
        bodyY?.(dy * 3.5);
        antennaRot?.(dx * 9);

        // Mouse-only magnetism within 180px (max 40px pull, stronger when closer)
        if (isMouse && e.pointerType === "mouse" && dist > 1 && dist < 180) {
          const strength = (1 - dist / 180) * 40;
          magX?.((rawDx / dist) * strength);
          magY?.((rawDy / dist) * strength);
          magRot?.((rawDx / 180) * 10);
        } else {
          magX?.(0);
          magY?.(0);
          magRot?.(0);
        }
      };

      const handleWindowLeave = () => {
        magX?.(0);
        magY?.(0);
        magRot?.(0);
      };

      const handleResize = () => {
        const boundsEl = boundsRef?.current ?? document.documentElement;
        draggableRef.current?.forEach((d) => {
          d.applyBounds(boundsEl);
        });
      };

      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      document.documentElement.addEventListener("mouseleave", handleWindowLeave);
      window.addEventListener("resize", handleResize, { passive: true });
      window.addEventListener("orientationchange", handleResize);

      if (rootRef.current && canDrag) {
        const boundsEl = boundsRef?.current ?? document.documentElement;
        draggableRef.current = Draggable.create(rootRef.current, {
          type: "x,y",
          bounds: boundsEl,
          inertia: true,
          edgeResistance: 0.65,
          throwResistance: 1100,
          allowNativeTouchScrolling: false,
          cursor: "none",
          activeCursor: "none",
          onPress: () => {
            if (stateRef.current === "sleep") transitionTo("wake");
            scheduleSleep();
          },
          onDragStart: () => {
            magX?.(0);
            magY?.(0);
            magRot?.(0);
            transitionTo("drag");
            updateBubblePosition();
          },
          onDrag: updateBubblePosition,
          onThrowUpdate: updateBubblePosition,
          onDragEnd: function () {
            const vx = this.getVelocity?.("x") ?? 0;
            const vy = this.getVelocity?.("y") ?? 0;
            if (Math.hypot(vx, vy) > 260) {
              transitionTo("throw");
            } else {
              transitionTo("idle");
            }
          },
          onThrowComplete: () => transitionTo("idle"),
          onClick: () => transitionTo("hop"),
        });
      }

      return () => {
        clearInterval(blinkInterval);
        if (sleepTimerRef.current) clearTimeout(sleepTimerRef.current);
        if (speechTimerRef.current) clearTimeout(speechTimerRef.current);
        window.removeEventListener("pointermove", handlePointerMove);
        document.documentElement.removeEventListener("mouseleave", handleWindowLeave);
        window.removeEventListener("resize", handleResize);
        window.removeEventListener("orientationchange", handleResize);
        if (draggableRef.current) {
          draggableRef.current.forEach((d) => d.kill());
          draggableRef.current = null;
        }
      };
    },
    {
      scope: rootRef,
      dependencies: [boundsRef, canDrag, interactive, reducedMotion, scheduleSleep, startIdleLoop, transitionTo],
    }
  );

  return (
    <div
      ref={rootRef}
      data-cursor-tag={canDrag ? "Drag" : undefined}
      data-cursor-color="#FFD43B"
      className={`relative inline-flex select-none flex-col items-center ${
        canDrag ? "cursor-grab touch-none active:cursor-grabbing" : "cursor-pointer"
      } ${className}`}
      style={{ width: size, height: size }}
      onClick={
        canDrag
          ? undefined
          : reducedMotion || !interactive
            ? () => showSpeech()
            : () => transitionTo("hop")
      }
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={
        canDrag
          ? "Orb mascot — click to hop or drag to throw"
          : "Orb mascot — tap to hear a line"
      }
      onKeyDown={(e) => {
        if (interactive && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          transitionTo("hop");
        }
      }}
    >
      {/* Speech Bubble: above Orb by default, flips below/inward to stay fully visible */}
      {speech && (
        <div
          ref={bubbleRef}
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute bottom-full mb-2 left-1/2 z-30 -translate-x-1/2 w-max max-w-[min(14rem,calc(100vw-2rem))] rounded-full border-2 border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-1 text-center text-xs font-bold text-[var(--text)] shadow-md"
        >
          {speech}
        </div>
      )}

      <div ref={magnetRef} className="w-full h-full">
        <div ref={characterRef} className="w-full h-full">
        <svg
          width={size}
          height={size}
          viewBox="0 0 200 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="overflow-visible drop-shadow-[0_6px_14px_rgba(20,20,20,0.14)] dark:drop-shadow-[0_0_12px_rgba(255,212,59,0.28)]"
        >
          {/* Ground shadow */}
          <ellipse
            ref={shadowRef}
            cx="100"
            cy="176"
            rx="46"
            ry="8"
            fill="var(--text)"
            opacity="0.16"
          />

          {/* Antenna layer */}
          <g ref={antennaRef} data-layer="antenna">
            <path
              d="M100 58 C100 38, 118 32, 114 20"
              stroke="var(--ink-stroke)"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <circle
              cx="114"
              cy="18"
              r="9.5"
              fill="#FF7A3D"
              stroke="#141414"
              strokeWidth="4.8"
            />
          </g>

          {/* Body layer */}
          <g ref={bodyRef} data-layer="body">
            <path
              d="M40 124 C38 82, 62 56, 100 56 C138 56, 162 82, 160 124 C159 152, 146 168, 132 168 C124 168, 122 160, 114 160 L86 160 C78 160, 76 168, 68 168 C54 168, 41 152, 40 124 Z"
              fill="#FFD43B"
              stroke="#141414"
              strokeWidth="5.5"
              strokeLinejoin="round"
            />
            <path
              d="M60 84 C70 70, 92 66, 110 68"
              stroke="#FFF3B0"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {isSleeping ? (
              <circle cx="100" cy="131" r="4" fill="#141414" />
            ) : (
              <path
                d="M91 128 Q100 136 109 128"
                stroke="#141414"
                strokeWidth="4.8"
                strokeLinecap="round"
              />
            )}

          {/* Eyes layer */}
          <g data-layer="eyes">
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
            <g ref={pupilsRef}>
              <circle cx="84" cy="105" r="7" fill="#141414" />
              <circle cx="120" cy="105" r="7" fill="#141414" />
              <circle cx="86" cy="101" r="2.6" fill="#FFFFFF" />
              <circle cx="122" cy="101" r="2.6" fill="#FFFFFF" />
            </g>
          </g>

          {/* Lids layer */}
          <g ref={lidsRef} data-layer="lids" opacity="0">
            <ellipse
              cx="82"
              cy="104"
              rx="13.5"
              ry="17.5"
              fill="#FFD43B"
              stroke="#141414"
              strokeWidth="4.5"
            />
            <path
              d="M71 106 Q82 114 93 106"
              stroke="#141414"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <ellipse
              cx="118"
              cy="104"
              rx="13.5"
              ry="17.5"
              fill="#FFD43B"
              stroke="#141414"
              strokeWidth="4.5"
            />
            <path
              d="M107 106 Q118 114 129 106"
              stroke="#141414"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>

          {/* Costume layer */}
          <g ref={costumeRef} data-layer="costume">
            {costume === "dev" && (
              <g>
                <path
                  d="M36 106 C36 58, 164 58, 164 106"
                  stroke="#141414"
                  strokeWidth="12"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M36 106 C36 58, 164 58, 164 106"
                  stroke="#3D5AFE"
                  strokeWidth="6"
                  strokeLinecap="round"
                  fill="none"
                />
                <rect
                  x="22"
                  y="92"
                  width="20"
                  height="34"
                  rx="10"
                  fill="#3D5AFE"
                  stroke="#141414"
                  strokeWidth="4.8"
                />
                <rect x="29" y="99" width="7" height="20" rx="3.5" fill="#C8A8FF" />
                <rect
                  x="158"
                  y="92"
                  width="20"
                  height="34"
                  rx="10"
                  fill="#3D5AFE"
                  stroke="#141414"
                  strokeWidth="4.8"
                />
                <rect x="164" y="99" width="7" height="20" rx="3.5" fill="#C8A8FF" />
              </g>
            )}

            {costume === "design" && (
              <g transform="translate(-14, -8) rotate(-14 85 56)">
                <path
                  d="M78 36 L82 27"
                  stroke="#141414"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M44 58 C42 38, 70 32, 92 35 C114 38, 126 48, 120 60 C112 68, 52 68, 44 58 Z"
                  fill="#FF4FD8"
                  stroke="#141414"
                  strokeWidth="5"
                  strokeLinejoin="round"
                />
                <path
                  d="M48 61 Q82 68 116 61"
                  stroke="#141414"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </g>
            )}

            {costume === "community" && (
              <g transform="translate(132, 108) rotate(-12)">
                <rect x="12" y="24" width="10" height="18" rx="4" fill="#141414" />
                <path
                  d="M4 14 L38 2 L38 34 L4 22 Z"
                  fill="#FF7A3D"
                  stroke="#141414"
                  strokeWidth="4.8"
                  strokeLinejoin="round"
                />
                <ellipse
                  cx="38"
                  cy="18"
                  rx="5"
                  ry="16"
                  fill="#FFD43B"
                  stroke="#141414"
                  strokeWidth="4.5"
                />
                <path
                  d="M48 10 Q55 18 48 26"
                  stroke="#35C77B"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            )}
          </g>
          </g>
        </svg>
        </div>
      </div>
    </div>
  );
});
