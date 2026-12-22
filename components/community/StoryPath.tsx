"use client";

import { useRef } from "react";
import { JOURNEY, PROFILE } from "@/content";
import { WORLDS } from "@/lib/config";
import { gsap, registerGsapPlugins, useGSAP } from "@/lib/gsap";

const PATH_D =
  "M60 0 C 96 90, 24 180, 60 270 C 96 360, 24 450, 60 540 C 96 630, 24 720, 60 810 C 96 900, 24 950, 60 1000";

export function StoryPath() {
  const sectionRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const theme = WORLDS.community;

  useGSAP(
    () => {
      registerGsapPlugins();
      const pathEl = pathRef.current;
      if (!pathEl) return;

      const length = pathEl.getTotalLength();
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReduced) {
        gsap.set(pathEl, { strokeDasharray: length, strokeDashoffset: 0 });
        return;
      }

      gsap.set(pathEl, { strokeDasharray: length, strokeDashoffset: length });

      gsap.to(pathEl, {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          end: "bottom 80%",
          scrub: 0.4,
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="space-y-7 sm:space-y-10">
      <div className="max-w-2xl space-y-3">
        <h2 className="type-section">The non-traditional path</h2>
        <p className="type-body opacity-80">{PROFILE.coreStory}</p>
      </div>

      {/* Continuous SVG path on desktop; clean connected vertical line on mobile */}
      <div className="relative">
        <svg
          aria-hidden="true"
          viewBox="0 0 120 1000"
          preserveAspectRatio="none"
          className="pointer-events-none absolute top-0 left-1/2 hidden h-full w-24 -translate-x-1/2 md:block"
        >
          {/* Faint full route so the path always reads as one continuous thread */}
          <path
            d={PATH_D}
            fill="none"
            stroke="#FF7A3D"
            strokeOpacity="0.2"
            strokeWidth="3.5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          {/* Scroll-drawn accent over the route */}
          <path
            ref={pathRef}
            d={PATH_D}
            fill="none"
            stroke="#FF7A3D"
            strokeWidth="3.5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Continuous vertical line on mobile */}
        <div
          aria-hidden="true"
          className="absolute top-3 bottom-3 left-[11px] w-[3px] rounded-full bg-[#FF7A3D] md:hidden"
        />

        <ol className="relative space-y-4 md:space-y-7">
          {JOURNEY.map((entry, idx) => {
            const isLeft = idx % 2 === 0;
            return (
              <li
                key={entry.id}
                className={`relative pl-8 md:flex md:pl-0 ${
                  isLeft ? "md:justify-start" : "md:justify-end"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="absolute top-5 left-[5px] h-3.5 w-3.5 rounded-full border-2 border-white bg-[#FF7A3D] shadow-[0_0_0_2px_rgba(255,122,61,0.25)] md:hidden"
                />

                <div className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] p-4 shadow-xs sm:p-5 md:w-[44%]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--text-muted)]">
                      {entry.period}
                    </span>
                    <span className="whitespace-nowrap rounded-full bg-[var(--surface-community)] px-2.5 py-1 text-xs font-medium leading-none">
                      {entry.location}
                    </span>
                  </div>
                  <h3 className="mt-2 type-card">{entry.organization}</h3>
                  <p className="text-sm font-semibold text-[#C84E14] dark:text-[#FF7A3D]">
                    {entry.role}
                  </p>
                  {entry.highlights[0] && (
                    <p className="mt-1.5 type-small leading-relaxed text-[var(--text-muted)]">
                      {entry.highlights[0]}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
