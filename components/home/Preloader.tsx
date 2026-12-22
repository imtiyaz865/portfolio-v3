"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, registerGsapPlugins, useGSAP } from "@/lib/gsap";

const STORAGE_KEY = "imtiyaz_preloader_seen";

export function Preloader({ onComplete }: { onComplete?: () => void }) {
  const [visible, setVisible] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const ball1Ref = useRef<HTMLSpanElement>(null);
  const ball2Ref = useRef<HTMLSpanElement>(null);
  const ball3Ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const alreadySeen = sessionStorage.getItem(STORAGE_KEY) === "1";

    if (prefersReduced || alreadySeen) {
      onComplete?.();
      return;
    }

    const raf = requestAnimationFrame(() => {
      setVisible(true);
    });
    return () => cancelAnimationFrame(raf);
  }, [onComplete]);

  const dismiss = () => {
    sessionStorage.setItem(STORAGE_KEY, "1");
    setVisible(false);
    onComplete?.();
  };

  useGSAP(
    () => {
      if (!visible || !overlayRef.current) return;
      registerGsapPlugins();

      const balls = [ball1Ref.current, ball2Ref.current, ball3Ref.current];
      const tl = gsap.timeline({
        onComplete: dismiss,
      });

      // Quick juggle (approx 1.1s)
      balls.forEach((ball, idx) => {
        if (!ball) return;
        tl.to(
          ball,
          {
            y: -48,
            x: (idx - 1) * 18,
            duration: 0.28,
            repeat: 2,
            yoyo: true,
            ease: "power2.inOut",
          },
          idx * 0.1
        );
      });

      // Fly out toward the three world positions (approx 0.45s)
      tl.to(
        ball1Ref.current,
        { x: -240, y: 120, scale: 2.2, opacity: 0, duration: 0.45, ease: "power3.in" },
        1.15
      )
        .to(
          ball2Ref.current,
          { x: 240, y: 120, scale: 2.2, opacity: 0, duration: 0.45, ease: "power3.in" },
          1.15
        )
        .to(
          ball3Ref.current,
          { x: 0, y: 200, scale: 2.2, opacity: 0, duration: 0.45, ease: "power3.in" },
          1.15
        )
        .to(
          overlayRef.current,
          {
            opacity: 0,
            duration: 0.3,
            ease: "power2.out",
          },
          1.55
        );

      // Hard cap at 2s
      const maxTimer = setTimeout(dismiss, 2000);

      return () => {
        clearTimeout(maxTimer);
        tl.kill();
      };
    },
    { scope: overlayRef, dependencies: [visible] }
  );

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      onClick={dismiss}
      role="button"
      tabIndex={0}
      aria-label="Skip intro animation"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
          dismiss();
        }
      }}
      className="fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-[var(--bg)] text-[var(--text)]"
    >
      <div className="relative flex flex-col items-center">
        {/* Three juggling balls */}
        <div className="relative mb-3 flex items-center justify-center gap-4 h-12">
          <span
            ref={ball1Ref}
            className="h-5 w-5 rounded-full border-2 border-[#141414] bg-[#3D5AFE]"
          />
          <span
            ref={ball2Ref}
            className="h-5 w-5 rounded-full border-2 border-[#141414] bg-[#FF4FD8]"
          />
          <span
            ref={ball3Ref}
            className="h-5 w-5 rounded-full border-2 border-[#141414] bg-[#FF7A3D]"
          />
        </div>

        {/* Mini Orb */}
        <div ref={orbRef}>
          <svg
            width="96"
            height="96"
            viewBox="0 0 200 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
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

        <p className="mt-4 text-xs font-medium uppercase tracking-widest opacity-55">
          Click anywhere to skip
        </p>
      </div>
    </div>
  );
}
