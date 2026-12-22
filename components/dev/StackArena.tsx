"use client";

import { useRef, useSyncExternalStore } from "react";
import { DEV_CONTENT } from "@/content";
import { WORLDS } from "@/lib/config";
import { Draggable, registerGsapPlugins, useGSAP } from "@/lib/gsap";

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

export function StackArena() {
  const arenaRef = useRef<HTMLDivElement>(null);
  const theme = WORLDS.dev;
  const canDrag = useSyncExternalStore(
    () => () => {},
    () => window.matchMedia(FINE_POINTER_QUERY).matches,
    () => false
  );

  useGSAP(
    () => {
      registerGsapPlugins();
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const isFinePointer = window.matchMedia(FINE_POINTER_QUERY).matches;

      // On touch devices the pills stay as static chips so page scrolling is never blocked
      if (prefersReduced || !isFinePointer || !arenaRef.current) return;

      const pills = arenaRef.current.querySelectorAll<HTMLElement>("[data-stack-pill]");
      if (pills.length === 0) return;

      const draggables = Draggable.create(pills, {
        type: "x,y",
        bounds: arenaRef.current,
        inertia: true,
        edgeResistance: 0.7,
      });

      return () => {
        draggables.forEach((d) => d.kill());
      };
    },
    { scope: arenaRef }
  );

  return (
    <section className="space-y-3 sm:space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">
          Tools &amp; Stack
        </h2>
        {canDrag && (
          <span className="hidden text-xs font-medium uppercase tracking-widest opacity-60 sm:inline">
            Drag the pills
          </span>
        )}
      </div>

      <div
        ref={arenaRef}
        className="flex min-h-[112px] flex-wrap items-center gap-2.5 rounded-3xl border border-[var(--border)] bg-[var(--surface-dev)] p-4 sm:min-h-[120px] sm:gap-3 sm:p-8"
      >
        {DEV_CONTENT.stack.map((tech, idx) => (
          <span
            key={tech}
            data-stack-pill
            className={`select-none whitespace-nowrap rounded-full border border-[var(--border)] px-3.5 py-2 text-[13px] font-semibold shadow-xs transition-shadow sm:px-4 sm:text-sm ${
              canDrag ? "cursor-grab hover:shadow-md active:cursor-grabbing" : ""
            }`}
            style={{
              backgroundColor:
                idx % 3 === 0
                  ? "var(--bg)"
                  : theme.colors.accents[idx % theme.colors.accents.length],
              color:
                idx % 3 === 0
                  ? "var(--text)"
                  : theme.colors.accents[idx % theme.colors.accents.length] ===
                      "#3D5AFE"
                    ? "#FFFFFF"
                    : "#141414",
            }}
          >
            {tech}
          </span>
        ))}
      </div>
    </section>
  );
}
