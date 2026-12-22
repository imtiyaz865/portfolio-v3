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
  | "blink"
  | "look"
  | "doze"
  | "wake"
  | "hop"
  | "dragged"
  | "thrown"
  | "walkBack";

export interface MascotHandle {
  triggerState: (state: MascotState) => void;
  say: (line?: string) => void;
}

export interface MascotProps {
  costume?: MascotCostume;
  size?: number;
  interactive?: boolean;
  forceReducedMotion?: boolean;
  className?: string;
  onStateChange?: (state: MascotState) => void;
}

export const Mascot = forwardRef<MascotHandle, MascotProps>(function Mascot(
  {
    costume = "none",
    size = 140,
    interactive = true,
    forceReducedMotion = false,
    className = "",
    onStateChange,
  },
  ref
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const characterRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<SVGGElement>(null);
  const eyesRef = useRef<SVGGElement>(null);
  const pupilsRef = useRef<SVGGElement>(null);
  const lidsRef = useRef<SVGGElement>(null);
  const antennaRef = useRef<SVGGElement>(null);
  const costumeRef = useRef<SVGGElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);

  const [speech, setSpeech] = useState<string | null>(null);
  const [isDozing, setIsDozing] = useState(false);
  const [prefersReduced, setPrefersReduced] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const lineIndexRef = useRef(0);
  const speechTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stateRef = useRef<MascotState>("idle");
  const draggableRef = useRef<Draggable[] | null>(null);

  const reducedMotion = forceReducedMotion || prefersReduced;
  const canDrag = interactive && !reducedMotion && !isTouch;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mq.addEventListener("change", onChange);

    const touchMq = window.matchMedia("(hover: none)");
    setIsTouch(touchMq.matches);
    const onTouchChange = (e: MediaQueryListEvent) => setIsTouch(e.matches);
    touchMq.addEventListener("change", onTouchChange);

    return () => {
      mq.removeEventListener("change", onChange);
      touchMq.removeEventListener("change", onTouchChange);
    };
  }, []);

  const setState = useCallback(
    (next: MascotState) => {
      stateRef.current = next;
      setIsDozing(next === "doze");
      onStateChange?.(next);
    },
    [onStateChange]
  );

  const showSpeech = useCallback(
    (customLine?: string) => {
      if (speechTimerRef.current) clearTimeout(speechTimerRef.current);
      const lines = MASCOT_LINES[costume];
      const line =
        customLine ?? lines[lineIndexRef.current++ % lines.length];
      setSpeech(line);
      speechTimerRef.current = setTimeout(() => {
        setSpeech(null);
      }, 2400);
    },
    [costume]
  );

  const resetIdleTimer = useCallback(() => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    if (!interactive || reducedMotion) return;

    idleTimerRef.current = setTimeout(() => {
      if (
        stateRef.current === "idle" ||
        stateRef.current === "blink" ||
        stateRef.current === "look"
      ) {
        setState("doze");
        setSpeech(MASCOT_DOZE_LINE);
        if (lidsRef.current && bodyRef.current && antennaRef.current) {
          gsap.to(lidsRef.current, { opacity: 1, duration: 0.4, ease: "power2.out" });
          gsap.to(bodyRef.current, {
            scaleY: 0.94,
            scaleX: 1.04,
            transformOrigin: "50% 90%",
            duration: 0.6,
            ease: "power2.out",
          });
          gsap.to(antennaRef.current, {
            rotation: -14,
            transformOrigin: "100px 58px",
            duration: 0.6,
            ease: "power2.out",
          });
        }
      }
    }, 12000);
  }, [interactive, reducedMotion, setState]);

  const performBlink = useCallback(() => {
    if (!lidsRef.current || stateRef.current === "doze") return;
    setState("blink");
    const tl = gsap.timeline({
      onComplete: () => {
        if (stateRef.current === "blink") setState("idle");
      },
    });
    tl.to(lidsRef.current, { opacity: 1, duration: 0.08 })
      .to(lidsRef.current, { opacity: 0, duration: 0.1, delay: 0.05 });
  }, [setState]);

  const performLookAround = useCallback(() => {
    if (!pupilsRef.current || stateRef.current === "doze") return;
    setState("look");
    const tl = gsap.timeline({
      onComplete: () => {
        if (stateRef.current === "look") setState("idle");
      },
    });
    tl.to(pupilsRef.current, { x: -5, y: -2, duration: 0.28, ease: "power2.out" })
      .to(pupilsRef.current, { x: 5, y: -1, duration: 0.4, delay: 0.25, ease: "power2.inOut" })
      .to(pupilsRef.current, { x: 0, y: 0, duration: 0.3, delay: 0.2, ease: "power2.out" });
  }, [setState]);

  const performWake = useCallback(() => {
    setState("wake");
    showSpeech(MASCOT_WAKE_LINE);
    if (lidsRef.current && bodyRef.current && antennaRef.current) {
      gsap.to(lidsRef.current, { opacity: 0, duration: 0.15 });
      gsap.fromTo(
        bodyRef.current,
        { scaleY: 0.88, scaleX: 1.1 },
        {
          scaleY: 1,
          scaleX: 1,
          duration: 0.45,
          ease: "elastic.out(1, 0.5)",
          transformOrigin: "50% 90%",
          onComplete: () => setState("idle"),
        }
      );
      gsap.to(antennaRef.current, {
        rotation: 0,
        duration: 0.5,
        ease: "elastic.out(1, 0.4)",
        transformOrigin: "100px 58px",
      });
    } else {
      setState("idle");
    }
    resetIdleTimer();
  }, [resetIdleTimer, setState, showSpeech]);

  const performHop = useCallback(() => {
    if (reducedMotion) {
      showSpeech();
      return;
    }
    if (stateRef.current === "doze") {
      performWake();
      return;
    }
    setState("hop");
    showSpeech();
    resetIdleTimer();

    if (!characterRef.current || !bodyRef.current || !antennaRef.current || !shadowRef.current) {
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        if (stateRef.current === "hop") setState("idle");
      },
    });

    tl.to(bodyRef.current, {
      scaleX: 1.14,
      scaleY: 0.84,
      transformOrigin: "50% 90%",
      duration: 0.1,
      ease: "power2.out",
    })
      .to(
        characterRef.current,
        {
          y: -28,
          duration: 0.22,
          ease: "power2.out",
        },
        "<0.05"
      )
      .to(
        bodyRef.current,
        {
          scaleX: 0.92,
          scaleY: 1.12,
          duration: 0.18,
          ease: "power2.out",
        },
        "<"
      )
      .to(
        shadowRef.current,
        {
          scaleX: 0.72,
          opacity: 0.1,
          transformOrigin: "50% 50%",
          duration: 0.2,
        },
        "<"
      )
      .to(
        antennaRef.current,
        {
          rotation: 12,
          transformOrigin: "100px 58px",
          duration: 0.2,
        },
        "<"
      )
      .to(characterRef.current, {
        y: 0,
        duration: 0.24,
        ease: "power2.in",
      })
      .to(
        shadowRef.current,
        {
          scaleX: 1,
          opacity: 0.18,
          duration: 0.24,
        },
        "<"
      )
      .to(bodyRef.current, {
        scaleX: 1.1,
        scaleY: 0.88,
        duration: 0.1,
        ease: "power2.out",
      })
      .to(bodyRef.current, {
        scaleX: 1,
        scaleY: 1,
        duration: 0.35,
        ease: "elastic.out(1, 0.45)",
      })
      .to(
        antennaRef.current,
        {
          rotation: 0,
          duration: 0.45,
          ease: "elastic.out(1, 0.35)",
        },
        "<"
      );
  }, [performWake, reducedMotion, resetIdleTimer, setState, showSpeech]);

  const performWalkBack = useCallback(() => {
    if (!rootRef.current) return;
    setState("walkBack");

    if (reducedMotion) {
      gsap.set(rootRef.current, { x: 0, y: 0, rotation: 0 });
      setState("idle");
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setState("idle");
        resetIdleTimer();
      },
    });

    tl.to(rootRef.current, {
      x: 0,
      y: 0,
      rotation: 0,
      duration: 0.75,
      ease: "power3.out",
    });

    if (characterRef.current) {
      tl.to(
        characterRef.current,
        {
          y: -10,
          duration: 0.12,
          repeat: 5,
          yoyo: true,
          ease: "power1.inOut",
        },
        0
      );
    }
  }, [reducedMotion, resetIdleTimer, setState]);

  useImperativeHandle(
    ref,
    () => ({
      triggerState: (targetState: MascotState) => {
        switch (targetState) {
          case "idle":
            if (lidsRef.current) gsap.set(lidsRef.current, { opacity: 0 });
            if (bodyRef.current) gsap.set(bodyRef.current, { scaleX: 1, scaleY: 1 });
            if (antennaRef.current) gsap.set(antennaRef.current, { rotation: 0 });
            setSpeech(null);
            setState("idle");
            resetIdleTimer();
            break;
          case "blink":
            performBlink();
            break;
          case "look":
            performLookAround();
            break;
          case "doze":
            setState("doze");
            setSpeech(MASCOT_DOZE_LINE);
            if (lidsRef.current) gsap.to(lidsRef.current, { opacity: 1, duration: 0.35 });
            if (bodyRef.current) {
              gsap.to(bodyRef.current, {
                scaleY: 0.94,
                scaleX: 1.04,
                transformOrigin: "50% 90%",
                duration: 0.4,
              });
            }
            if (antennaRef.current) {
              gsap.to(antennaRef.current, {
                rotation: -14,
                transformOrigin: "100px 58px",
                duration: 0.4,
              });
            }
            break;
          case "wake":
            performWake();
            break;
          case "hop":
            performHop();
            break;
          case "walkBack":
            performWalkBack();
            break;
          case "dragged":
            setState("dragged");
            break;
          case "thrown":
            setState("thrown");
            showSpeech(MASCOT_THROWN_LINE);
            break;
        }
      },
      say: (line?: string) => showSpeech(line),
    }),
    [
      performBlink,
      performHop,
      performLookAround,
      performWake,
      performWalkBack,
      resetIdleTimer,
      setState,
      showSpeech,
    ]
  );

  // Animate costume pop-in when costume changes
  useEffect(() => {
    if (!costumeRef.current || reducedMotion) return;
    gsap.fromTo(
      costumeRef.current,
      { scale: 0.75, opacity: 0, transformOrigin: "50% 45%" },
      { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(1.7)" }
    );
  }, [costume, reducedMotion]);

  // Main GSAP setup: breathing, periodic blink, cursor follow, Draggable + Inertia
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

      // 1. Idle breathing on body + subtle antenna sway
      if (bodyRef.current) {
        gsap.to(bodyRef.current, {
          scaleY: 1.03,
          scaleX: 0.98,
          transformOrigin: "50% 90%",
          duration: 1.8,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
      if (antennaRef.current) {
        gsap.to(antennaRef.current, {
          rotation: 5,
          transformOrigin: "100px 58px",
          duration: 2.2,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }

      // 2. Periodic blink
      const blinkInterval = setInterval(() => {
        if (stateRef.current === "idle") {
          performBlink();
        }
      }, 3400);

      // 3. Cursor tracking with quickTo (eyes fast, body & antenna spring lag)
      const pupilX = pupilsRef.current
        ? gsap.quickTo(pupilsRef.current, "x", { duration: 0.18, ease: "power2.out" })
        : null;
      const pupilY = pupilsRef.current
        ? gsap.quickTo(pupilsRef.current, "y", { duration: 0.18, ease: "power2.out" })
        : null;
      const bodyX = characterRef.current
        ? gsap.quickTo(characterRef.current, "x", { duration: 0.45, ease: "power3.out" })
        : null;
      const bodyY = characterRef.current
        ? gsap.quickTo(characterRef.current, "y", { duration: 0.45, ease: "power3.out" })
        : null;
      const antennaRot = antennaRef.current
        ? gsap.quickTo(antennaRef.current, "rotation", { duration: 0.6, ease: "power3.out" })
        : null;

      const isTouchDevice = window.matchMedia("(hover: none)").matches;

      const handlePointerMove = (e: PointerEvent) => {
        if (!rootRef.current) return;
        if (stateRef.current === "doze") {
          performWake();
        } else {
          resetIdleTimer();
        }

        if (
          stateRef.current === "dragged" ||
          stateRef.current === "thrown" ||
          stateRef.current === "walkBack"
        ) {
          return;
        }

        const rect = rootRef.current.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 360));
        const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 360));

        pupilX?.(dx * 5.5);
        pupilY?.(dy * 4.5);
        bodyX?.(dx * 6);
        bodyY?.(dy * 4);
        antennaRot?.(dx * 10);
      };

      // Touch devices keep normal page scrolling: no cursor-follow overhead, no drag
      if (!isTouchDevice) {
        window.addEventListener("pointermove", handlePointerMove, {
          passive: true,
        });
      }

      // 4. Draggable + Inertia within viewport (fine pointers only)
      if (rootRef.current && !isTouchDevice) {
        draggableRef.current = Draggable.create(rootRef.current, {
          type: "x,y",
          bounds: document.documentElement,
          inertia: true,
          edgeResistance: 0.65,
          throwResistance: 1100,
          onPress: () => {
            if (stateRef.current === "doze") {
              performWake();
            }
            resetIdleTimer();
          },
          onDragStart: () => {
            setState("dragged");
            if (bodyRef.current) {
              gsap.to(bodyRef.current, {
                scaleX: 0.94,
                scaleY: 1.08,
                duration: 0.2,
                transformOrigin: "50% 50%",
              });
            }
          },
          onDragEnd: function () {
            const vx = this.getVelocity?.("x") ?? 0;
            const vy = this.getVelocity?.("y") ?? 0;
            const speed = Math.hypot(vx, vy);

            if (speed > 260) {
              setState("thrown");
              showSpeech(MASCOT_THROWN_LINE);
            } else {
              performWalkBack();
            }
          },
          onThrowComplete: () => {
            if (bodyRef.current) {
              gsap.to(bodyRef.current, {
                scaleX: 1.12,
                scaleY: 0.88,
                duration: 0.14,
                yoyo: true,
                repeat: 1,
                transformOrigin: "50% 90%",
                onComplete: () => {
                  performWalkBack();
                },
              });
            } else {
              performWalkBack();
            }
          },
          onClick: () => {
            performHop();
          },
        });
      }

      resetIdleTimer();

      return () => {
        clearInterval(blinkInterval);
        if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
        if (speechTimerRef.current) clearTimeout(speechTimerRef.current);
        window.removeEventListener("pointermove", handlePointerMove);
        if (draggableRef.current) {
          draggableRef.current.forEach((d) => d.kill());
          draggableRef.current = null;
        }
      };
    },
    {
      scope: rootRef,
      dependencies: [
        interactive,
        reducedMotion,
        isTouch,
        performBlink,
        performHop,
        performWake,
        performWalkBack,
        resetIdleTimer,
        setState,
        showSpeech,
      ],
    }
  );

  return (
    <div
      ref={rootRef}
      className={`relative inline-flex select-none flex-col items-center ${
        canDrag
          ? "touch-none cursor-grab active:cursor-grabbing"
          : "cursor-pointer"
      } ${className}`}
      style={{ width: size, height: size }}
      onClick={
        canDrag
          ? undefined
          : reducedMotion || !interactive
            ? () => showSpeech()
            : () => performHop()
      }
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={
        isTouch
          ? "Orb mascot — tap to hear a line"
          : "Orb mascot — click to hear a line or drag to throw"
      }
      onKeyDown={(e) => {
        if (interactive && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          performHop();
        }
      }}
    >
      {/* Speech Bubble */}
      {speech && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute -top-11 right-0 z-20 w-max max-w-[min(15rem,calc(100vw-2rem))] rounded-full border-2 border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-1 text-center text-xs font-bold text-[var(--text)] shadow-md"
        >
          {speech}
        </div>
      )}

      <div ref={characterRef} className="w-full h-full">
        <svg
          width={size}
          height={size}
          viewBox="0 0 200 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="overflow-visible drop-shadow-[0_6px_14px_rgba(20,20,20,0.14)] dark:drop-shadow-[0_4px_16px_rgba(255,212,59,0.18)]"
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
            {/* Soft highlight */}
            <path
              d="M60 84 C70 70, 92 66, 110 68"
              stroke="#FFF3B0"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Smile / Doze mouth */}
            {isDozing ? (
              <circle cx="100" cy="131" r="4" fill="#141414" />
            ) : (
              <path
                d="M91 128 Q100 136 109 128"
                stroke="#141414"
                strokeWidth="4.8"
                strokeLinecap="round"
              />
            )}
          </g>

          {/* Eyes layer */}
          <g ref={eyesRef} data-layer="eyes">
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
              <circle cx="84" cy="105" r="7.5" fill="#141414" />
              <circle cx="120" cy="105" r="7.5" fill="#141414" />
              <circle cx="86" cy="101" r="2.8" fill="#FFFFFF" />
              <circle cx="122" cy="101" r="2.8" fill="#FFFFFF" />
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
                {/* Headband */}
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
                {/* Left Earcup */}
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
                {/* Right Earcup */}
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
                {/* Beret stem */}
                <path
                  d="M78 36 L82 27"
                  stroke="#141414"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                {/* Beret body */}
                <path
                  d="M44 58 C42 38, 70 32, 92 35 C114 38, 126 48, 120 60 C112 68, 52 68, 44 58 Z"
                  fill="#FF4FD8"
                  stroke="#141414"
                  strokeWidth="5"
                  strokeLinejoin="round"
                />
                {/* Beret band */}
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
                {/* Handle */}
                <rect
                  x="12"
                  y="24"
                  width="10"
                  height="18"
                  rx="4"
                  fill="#141414"
                />
                {/* Cone */}
                <path
                  d="M4 14 L38 2 L38 34 L4 22 Z"
                  fill="#FF7A3D"
                  stroke="#141414"
                  strokeWidth="4.8"
                  strokeLinejoin="round"
                />
                {/* Rim */}
                <ellipse
                  cx="38"
                  cy="18"
                  rx="5"
                  ry="16"
                  fill="#FFD43B"
                  stroke="#141414"
                  strokeWidth="4.5"
                />
                {/* Sound waves */}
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
        </svg>
      </div>
    </div>
  );
});
