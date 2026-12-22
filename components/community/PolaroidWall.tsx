"use client";

import { useRef, useState } from "react";
import { COMMUNITY_CONTENT, type PolaroidPhoto } from "@/content";
import { WORLDS } from "@/lib/config";
import { Draggable, registerGsapPlugins, useGSAP } from "@/lib/gsap";

const TILT_CLASSES = ["-rotate-2", "rotate-2", "-rotate-1"];

export function PolaroidWall() {
  const wallRef = useRef<HTMLDivElement>(null);
  const didDragMap = useRef<Record<string, boolean>>({});
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const theme = WORLDS.community;
  const visiblePolaroids = COMMUNITY_CONTENT.polaroids.filter(
    (p) => !p.isPlaceholder
  );

  useGSAP(
    () => {
      registerGsapPlugins();

      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const isTouch = window.matchMedia("(hover: none)").matches;

      // Never block page scroll on touch devices, and keep calm under reduced motion
      if (prefersReduced || isTouch || !wallRef.current) return;

      const cards = wallRef.current.querySelectorAll<HTMLElement>("[data-polaroid]");
      if (cards.length === 0) return;

      const draggables = Array.from(cards).map((card) => {
        const id = card.dataset.polaroid ?? "";
        return Draggable.create(card, {
          type: "x,y",
          bounds: wallRef.current!,
          inertia: true,
          edgeResistance: 0.65,
          onDragStart: () => {
            didDragMap.current[id] = true;
          },
          onRelease: () => {
            setTimeout(() => {
              didDragMap.current[id] = false;
            }, 60);
          },
        })[0];
      });

      return () => {
        draggables.forEach((d) => d?.kill());
      };
    },
    { scope: wallRef }
  );

  function toggleFlip(id: string) {
    if (didDragMap.current[id]) return;
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  if (visiblePolaroids.length === 0) {
    return null;
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">
          Photo Wall
        </h2>
        <span className="text-xs font-medium opacity-65">
          Click or press Enter to flip · Drag on desktop
        </span>
      </div>

      <div
        ref={wallRef}
        className="grid gap-6 sm:grid-cols-3 rounded-3xl border p-6 sm:p-10"
        style={{
          borderColor: theme.colors.border,
          backgroundColor: theme.colors.surface,
        }}
      >
        {visiblePolaroids.map((photo, idx) => (
          <PolaroidCard
            key={photo.id}
            photo={photo}
            tiltClass={TILT_CLASSES[idx % TILT_CLASSES.length]}
            isFlipped={Boolean(flippedIds[photo.id])}
            onToggle={() => toggleFlip(photo.id)}
          />
        ))}
      </div>
    </section>
  );
}

function PolaroidCard({
  photo,
  tiltClass,
  isFlipped,
  onToggle,
}: {
  photo: PolaroidPhoto;
  tiltClass: string;
  isFlipped: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      data-polaroid={photo.id}
      className={`relative select-none ${tiltClass}`}
      style={{ perspective: "1000px" }}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={isFlipped}
        aria-label={
          isFlipped
            ? `Show front of ${photo.caption}`
            : `Flip polaroid to read caption`
        }
        className="relative block w-full cursor-pointer text-left rounded-xl focus-visible:outline-2"
        style={{
          transformStyle: "preserve-3d",
          transition: "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
          transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
        }}
      >
        {/* Front */}
        <div
          className="relative rounded-xl border border-black/15 bg-white p-3.5 pb-8 shadow-md"
          style={{ backfaceVisibility: "hidden" }}
        >
          {/* Tape accent */}
          <span
            aria-hidden="true"
            className="absolute -top-2.5 left-1/2 -translate-x-1/2 h-4 w-14 bg-[#FFD43B]/80 rotate-1"
          />
          <div className="aspect-square w-full overflow-hidden rounded-lg border border-black/10 bg-[#F3EDE0] flex items-center justify-center p-4 text-center">
            {photo.isPlaceholder ? (
              <span className="text-xs font-medium opacity-70">
                {photo.imageUrl}
              </span>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photo.imageUrl}
                alt={photo.caption}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            )}
          </div>
          <p className="mt-3 text-center text-xs font-medium opacity-60">
            Tap to flip ↻
          </p>
        </div>

        {/* Back */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center rounded-xl border border-black/15 bg-[#FFFDF7] p-6 text-center shadow-md"
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          <span className="mb-2 inline-block h-2.5 w-2.5 rounded-full bg-[#FF7A3D]" />
          <p className="font-display text-base font-bold text-[#1C1B19]">
            {photo.caption}
          </p>
          <span className="mt-4 text-xs opacity-55">Tap to flip back ↺</span>
        </div>
      </button>
    </div>
  );
}
