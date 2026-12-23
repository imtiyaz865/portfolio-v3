"use client";

import Link from "next/link";
import { useRef, type MouseEvent } from "react";
import type { WorldId } from "@/lib/config";
import { gsap, registerGsapPlugins, useGSAP } from "@/lib/gsap";

export interface DesktopFolderProps {
  worldId: Exclude<WorldId, "home">;
  label: string;
  accentColor: string;
  cards: readonly string[];
  href: string;
  isExternal: boolean;
  isActive: boolean;
  onHoverStart: (el: HTMLElement | null) => void;
  onHoverEnd: () => void;
  onOpen: (
    e: MouseEvent<HTMLAnchorElement>,
    folderEl: HTMLElement | null,
    cardsEl: HTMLElement | null
  ) => void;
}

export function DesktopFolder({
  worldId,
  label,
  accentColor,
  cards,
  href,
  isExternal,
  isActive,
  onHoverStart,
  onHoverEnd,
  onOpen,
}: DesktopFolderProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const flapRef = useRef<SVGGElement>(null);
  const cardsGroupRef = useRef<HTMLDivElement>(null);

  // Animate flap + fanned arc of peeking cards on hover/focus
  useGSAP(
    () => {
      registerGsapPlugins();
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (cardsGroupRef.current) {
        gsap.set(cardsGroupRef.current, { xPercent: -50 });
      }

      if (prefersReduced) return;

      if (flapRef.current) {
        gsap.to(flapRef.current, {
          y: isActive ? 4 : 0,
          skewX: isActive ? -6 : 0,
          scaleY: isActive ? 0.88 : 1,
          transformOrigin: "50% 100%",
          duration: 0.28,
          ease: "power3.out",
        });
      }

      if (cardsGroupRef.current) {
        const cardEls =
          cardsGroupRef.current.querySelectorAll<HTMLElement>("[data-peek-card]");
        gsap.to(cardEls, {
          y: (i) => (isActive ? (i === 1 ? -6 : 0) : 10),
          rotation: (i) => (isActive ? (i - 1) * 8 : 0),
          opacity: isActive ? 1 : 0,
          duration: 0.28,
          stagger: 0.03,
          ease: "power3.out",
        });
      }

      if (wrapperRef.current) {
        gsap.to(wrapperRef.current, {
          y: isActive ? -6 : 0,
          duration: 0.25,
          ease: "power3.out",
        });
      }
    },
    { scope: wrapperRef, dependencies: [isActive] }
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isActive || !cardsGroupRef.current || !wrapperRef.current) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const rect = wrapperRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    gsap.to(cardsGroupRef.current, {
      x: nx * 10,
      y: ny * 6,
      duration: 0.25,
      ease: "power2.out",
    });
  };

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onOpen(e, wrapperRef.current, cardsGroupRef.current);
  };

  const inner = (
    <div
      ref={wrapperRef}
      data-cursor-tag="Open"
      data-cursor-color={accentColor}
      onPointerMove={handlePointerMove}
      onMouseEnter={() => onHoverStart(wrapperRef.current)}
      onMouseLeave={onHoverEnd}
      className="relative flex h-full w-full flex-col items-center justify-end rounded-2xl px-1.5 py-1 sm:px-3 sm:py-1 select-none"
    >
      {/* Folder Illustration + Peeking Skill Cards (no description tooltip) */}
      <div className="relative flex items-center justify-center">
        <div
          ref={cardsGroupRef}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-full mb-2.5 left-1/2 z-10 flex items-center justify-center gap-2 max-w-[calc(100vw-24px)]"
        >
          {cards.slice(0, 3).map((cardTitle, idx) => (
            <div
              key={cardTitle}
              data-peek-card
              className="rounded-md border border-[var(--ink-stroke)] bg-[var(--bg-elevated)] px-2 py-0.5 text-center text-[10px] font-semibold text-[var(--text)] shadow-sm opacity-0 whitespace-nowrap"
              style={{ zIndex: idx + 1 }}
            >
              {cardTitle}
            </div>
          ))}
        </div>

        <svg
          width="136"
          height="108"
          viewBox="0 0 136 108"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative z-20 h-[clamp(44px,7.5dvh,64px)] w-auto sm:h-[clamp(60px,11dvh,104px)] drop-shadow-[0_6px_12px_rgba(20,20,20,0.12)]"
          aria-hidden="true"
        >
          <g data-folder="back">
            <path
              d="M10 20 C10 13, 15 8, 22 8 L48 8 C53 8, 56 11, 59 15 L63 20 L114 20 C121 20, 126 25, 126 32 L126 90 C126 97, 121 102, 114 102 L22 102 C15 102, 10 97, 10 90 Z"
              fill={accentColor}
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
              fill={accentColor}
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
      </div>

      {/* Label underneath */}
      <span className="mt-1.5 text-center font-display text-xs sm:text-sm lg:text-base font-semibold leading-tight tracking-tight text-[var(--text)]">
        {label}
      </span>
    </div>
  );

  const linkClass = `block h-full w-full rounded-2xl focus-visible:outline-2 focus-visible:outline-[var(--text)] ${
    isActive ? "relative z-30" : "relative z-20"
  }`;

  if (isExternal) {
    return (
      <a
        href={href}
        data-folder-id={worldId}
        onFocus={() => onHoverStart(wrapperRef.current)}
        onBlur={onHoverEnd}
        onClick={handleClick}
        className={linkClass}
      >
        {inner}
      </a>
    );
  }

  return (
    <Link
      href={href}
      data-folder-id={worldId}
      onFocus={() => onHoverStart(wrapperRef.current)}
      onBlur={onHoverEnd}
      onClick={handleClick}
      className={linkClass}
    >
      {inner}
    </Link>
  );
}
