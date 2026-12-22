"use client";

import Link from "next/link";
import { useRef, type MouseEvent } from "react";
import type { WorldId } from "@/lib/config";
import { Draggable, gsap, registerGsapPlugins, useGSAP } from "@/lib/gsap";

export interface DesktopFolderProps {
  worldId: Exclude<WorldId, "home">;
  label: string;
  description: string;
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
  description,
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
  const didDragRef = useRef(false);

  // Draggable folder on desktop pointers; springs back cleanly; drag never counts as click
  useGSAP(
    () => {
      registerGsapPlugins();
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const isTouch = window.matchMedia("(hover: none)").matches;

      if (prefersReduced || isTouch || !wrapperRef.current) return;

      const d = Draggable.create(wrapperRef.current, {
        type: "x,y",
        edgeResistance: 0.75,
        onPress: () => {
          didDragRef.current = false;
        },
        onDragStart: () => {
          didDragRef.current = true;
        },
        onDragEnd: () => {
          gsap.to(wrapperRef.current, {
            x: 0,
            y: 0,
            duration: 0.65,
            ease: "elastic.out(1, 0.55)",
          });
          setTimeout(() => {
            didDragRef.current = false;
          }, 80);
        },
      });

      return () => {
        d.forEach((inst) => inst.kill());
      };
    },
    { scope: wrapperRef }
  );

  // Animate flap + peeking cards on hover/focus
  useGSAP(
    () => {
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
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
          y: (i) => (isActive ? -20 - i * 5 : 6),
          rotation: (i) => (isActive ? (i - 1) * 8 : 0),
          opacity: isActive ? 1 : 0,
          duration: 0.28,
          stagger: 0.03,
          ease: "power3.out",
        });
      }

      if (wrapperRef.current && !didDragRef.current) {
        gsap.to(wrapperRef.current, {
          y: isActive ? -4 : 0,
          duration: 0.25,
          ease: "power3.out",
        });
      }
    },
    { dependencies: [isActive] }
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
    if (didDragRef.current) {
      e.preventDefault();
      return;
    }
    onOpen(e, wrapperRef.current, cardsGroupRef.current);
  };

  const inner = (
    <div
      ref={wrapperRef}
      onPointerMove={handlePointerMove}
      onMouseEnter={() => onHoverStart(wrapperRef.current)}
      onMouseLeave={onHoverEnd}
      className="relative flex w-full flex-col items-center rounded-2xl border p-2.5 sm:flex-row sm:items-center sm:gap-4 sm:p-4 transition-colors duration-200 select-none bg-[var(--bg-secondary)]"
      style={{
        borderColor: isActive ? accentColor : "var(--border)",
      }}
    >
      {/* Folder Illustration + 3 Peeking Cards */}
      <div className="relative shrink-0">
        <div
          ref={cardsGroupRef}
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 z-10 flex items-center justify-center"
        >
          {cards.slice(0, 3).map((cardTitle, idx) => (
            <div
              key={cardTitle}
              data-peek-card
              className="absolute w-[92px] rounded-md border border-[var(--ink-stroke)] bg-[var(--bg-elevated)] px-1.5 py-1 text-center text-[10px] font-semibold text-[var(--text)] shadow-sm opacity-0 whitespace-nowrap"
              style={{
                zIndex: idx + 1,
                left: `${(idx - 1) * 20 - 46}px`,
              }}
            >
              {cardTitle}
            </div>
          ))}
        </div>

        <svg
          width="96"
          height="76"
          viewBox="0 0 136 108"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative z-20 h-[48px] w-[60px] sm:h-[68px] sm:w-[86px] drop-shadow-[0_4px_10px_rgba(20,20,20,0.08)]"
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

      {/* Label & compact descriptor */}
      <div className="mt-1.5 sm:mt-0 text-center sm:text-left min-w-0">
        <span className="block font-display text-xs sm:text-base font-semibold leading-tight tracking-tight text-[var(--text)]">
          {label}
        </span>
        <span className="mt-0.5 hidden md:block text-xs leading-snug text-[var(--text-muted)] line-clamp-2">
          {description}
        </span>
      </div>
    </div>
  );

  const linkClass = `block w-full rounded-2xl focus-visible:outline-2 focus-visible:outline-[var(--text)] ${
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
