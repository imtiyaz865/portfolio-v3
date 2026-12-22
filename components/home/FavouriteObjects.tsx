"use client";

import { useRef } from "react";
import { FAVOURITES } from "@/content";
import { Draggable, registerGsapPlugins, useGSAP } from "@/lib/gsap";

export function FavouriteObjects({
  boundsRef,
  onCursorLabel,
}: {
  boundsRef: React.RefObject<HTMLElement | null>;
  onCursorLabel: (label: "Open" | "Drag" | null) => void;
}) {
  const groupRef = useRef<HTMLDivElement>(null);

  const hasMusic = FAVOURITES.music.trim().length > 0;
  const hasMovie = FAVOURITES.movie.trim().length > 0;
  const hasSport = FAVOURITES.sport.trim().length > 0;
  const hasOther = FAVOURITES.otherHobbies.trim().length > 0;

  const hasAny = hasMusic || hasMovie || hasSport || hasOther;

  useGSAP(
    () => {
      if (!hasAny || !groupRef.current || !boundsRef.current) return;
      registerGsapPlugins();

      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const isTouch = window.matchMedia("(hover: none)").matches;
      if (prefersReduced || isTouch) return;

      const items = groupRef.current.querySelectorAll<HTMLElement>("[data-fav-obj]");
      if (items.length === 0) return;

      const draggables = Draggable.create(items, {
        type: "x,y",
        bounds: boundsRef.current,
        inertia: true,
        edgeResistance: 0.7,
        onDragStart: () => onCursorLabel("Drag"),
        onDragEnd: () => onCursorLabel(null),
      });

      return () => {
        draggables.forEach((d) => d.kill());
      };
    },
    { scope: groupRef, dependencies: [hasAny] }
  );

  if (!hasAny) return null;

  return (
    <div
      ref={groupRef}
      className="pointer-events-auto flex flex-wrap items-center gap-3"
    >
      {hasMusic && (
        <div
          data-fav-obj
          title={FAVOURITES.music}
          className="group cursor-grab active:cursor-grabbing select-none rounded-2xl border-2 border-[#141414] bg-white p-2 shadow-sm transition-transform hover:-translate-y-1"
        >
          {/* Original spinning vinyl SVG (no album cover, no audio) */}
          <svg
            width="52"
            height="52"
            viewBox="0 0 64 64"
            fill="none"
            className="transition-transform duration-700 group-hover:rotate-180"
            aria-label={`Music: ${FAVOURITES.music}`}
          >
            <circle cx="32" cy="32" r="28" fill="#141414" />
            <circle cx="32" cy="32" r="20" stroke="#FFFFFF" strokeOpacity="0.2" strokeWidth="1.5" />
            <circle cx="32" cy="32" r="14" stroke="#FFFFFF" strokeOpacity="0.2" strokeWidth="1.5" />
            <circle cx="32" cy="32" r="9" fill="#FFD43B" />
            <circle cx="32" cy="32" r="3" fill="#141414" />
          </svg>
        </div>
      )}

      {hasMovie && (
        <div
          data-fav-obj
          title={FAVOURITES.movie}
          className="group cursor-grab active:cursor-grabbing select-none transition-transform hover:rotate-3 hover:-translate-y-1"
        >
          {/* Original movie ticket SVG (no poster) */}
          <svg
            width="76"
            height="44"
            viewBox="0 0 76 44"
            fill="none"
            aria-label={`Movie: ${FAVOURITES.movie}`}
          >
            <path
              d="M6 4 H70 V16 A5 5 0 0 0 70 28 V40 H6 V28 A5 5 0 0 0 6 16 Z"
              fill="#FF4FD8"
              stroke="#141414"
              strokeWidth="2.5"
            />
            <line
              x1="22"
              y1="6"
              x2="22"
              y2="38"
              stroke="#141414"
              strokeWidth="2"
              strokeDasharray="3 3"
            />
            <text
              x="46"
              y="26"
              textAnchor="middle"
              fill="#141414"
              fontSize="10"
              fontWeight="700"
            >
              CINEMA
            </text>
          </svg>
        </div>
      )}

      {hasSport && (
        <div
          data-fav-obj
          title={FAVOURITES.sport}
          className="group cursor-grab active:cursor-grabbing select-none transition-transform hover:scale-110 hover:-translate-y-1"
        >
          {/* Original sport ball SVG */}
          <svg
            width="48"
            height="48"
            viewBox="0 0 48 48"
            fill="none"
            aria-label={`Sport: ${FAVOURITES.sport}`}
          >
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="#FF7A3D"
              stroke="#141414"
              strokeWidth="2.5"
            />
            <path
              d="M8 14 C16 20, 16 28, 8 34 M40 14 C32 20, 32 28, 40 34 M24 4 V44"
              stroke="#141414"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      )}

      {hasOther && (
        <span
          data-fav-obj
          className="cursor-grab active:cursor-grabbing select-none rounded-full border-2 border-[#141414] bg-[#F6F6F4] px-3 py-1 text-xs font-semibold text-[#141414]"
        >
          {FAVOURITES.otherHobbies}
        </span>
      )}
    </div>
  );
}
