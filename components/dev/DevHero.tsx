"use client";

import { useRef } from "react";
import { DEV_CONTENT } from "@/content";
import { WORLDS } from "@/lib/config";
import { gsap, registerGsapPlugins, useGSAP } from "@/lib/gsap";
import { Mascot } from "@/components/mascot/Mascot";

export function DevHero() {
  const heroRef = useRef<HTMLElement>(null);
  const blob1Ref = useRef<HTMLDivElement>(null);
  const blob2Ref = useRef<HTMLDivElement>(null);
  const blob3Ref = useRef<HTMLDivElement>(null);

  const theme = WORLDS.dev;

  useGSAP(
    () => {
      registerGsapPlugins();
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReduced || !heroRef.current) return;

      const x1 = blob1Ref.current
        ? gsap.quickTo(blob1Ref.current, "x", { duration: 0.8, ease: "power3.out" })
        : null;
      const y1 = blob1Ref.current
        ? gsap.quickTo(blob1Ref.current, "y", { duration: 0.8, ease: "power3.out" })
        : null;
      const x2 = blob2Ref.current
        ? gsap.quickTo(blob2Ref.current, "x", { duration: 1.0, ease: "power3.out" })
        : null;
      const y2 = blob2Ref.current
        ? gsap.quickTo(blob2Ref.current, "y", { duration: 1.0, ease: "power3.out" })
        : null;
      const x3 = blob3Ref.current
        ? gsap.quickTo(blob3Ref.current, "x", { duration: 1.15, ease: "power3.out" })
        : null;
      const y3 = blob3Ref.current
        ? gsap.quickTo(blob3Ref.current, "y", { duration: 1.15, ease: "power3.out" })
        : null;

      const onPointerMove = (e: PointerEvent) => {
        if (!heroRef.current) return;
        const rect = heroRef.current.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;

        x1?.(nx * 90);
        y1?.(ny * 70);
        x2?.(-nx * 70);
        y2?.(-ny * 60);
        x3?.(nx * 50);
        y3?.(-ny * 50);
      };

      const el = heroRef.current;
      el.addEventListener("pointermove", onPointerMove, { passive: true });
      return () => {
        el.removeEventListener("pointermove", onPointerMove);
      };
    },
    { scope: heroRef }
  );

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface-hero-dev)] px-5 py-8 sm:px-12 sm:py-12 lg:py-14"
    >
      {/* Editor top bar */}
      <div className="relative z-10 mb-6 flex items-center justify-between border-b border-[var(--border)] pb-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF7A3D]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#FFD43B]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#35C77B]" />
          <span className="ml-2 font-mono text-xs text-[var(--text-muted)]">
            portfolio/dev.tsx
          </span>
        </div>
        <span className="font-mono text-xs text-[var(--text-muted)]">
          TypeScript · Next.js
        </span>
      </div>
      {/* Soft pastel cursor-reactive light field */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          ref={blob1Ref}
          className="absolute -top-24 -left-20 h-80 w-80 rounded-full opacity-35 blur-3xl"
          style={{ backgroundColor: theme.colors.accents[0] }}
        />
        <div
          ref={blob2Ref}
          className="absolute -bottom-24 right-10 h-80 w-80 rounded-full opacity-45 blur-3xl"
          style={{ backgroundColor: theme.colors.accents[1] }}
        />
        <div
          ref={blob3Ref}
          className="absolute top-1/3 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full opacity-45 blur-3xl"
          style={{ backgroundColor: theme.colors.accents[2] }}
        />
      </div>

      <div className="relative z-10 flex flex-col justify-between gap-5 sm:gap-8 md:flex-row md:items-center md:gap-10">
        <div className="max-w-3xl space-y-4">
          <h1 className="type-hero">{DEV_CONTENT.headline}</h1>
        </div>

        {/* Non-overlapping Orb dock with dev headphones */}
        <div className="flex shrink-0 self-end md:self-center">
          <div className="flex sm:hidden">
            <Mascot costume="dev" size={76} />
          </div>
          <div className="hidden sm:flex">
            <Mascot costume="dev" size={112} />
          </div>
        </div>
      </div>
    </section>
  );
}
