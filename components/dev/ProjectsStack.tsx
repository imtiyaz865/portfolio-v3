"use client";

import { useRef } from "react";
import { DEV_CONTENT } from "@/content";
import { WORLDS } from "@/lib/config";
import { gsap, registerGsapPlugins, useGSAP } from "@/lib/gsap";

export function ProjectsStack() {
  const sectionRef = useRef<HTMLElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const theme = WORLDS.dev;
  const visibleProjects = DEV_CONTENT.projects.filter((p) => !p.isPlaceholder);

  useGSAP(
    () => {
      if (visibleProjects.length === 0) return;
      registerGsapPlugins();
      const stackEl = stackRef.current;
      if (!stackEl) return;

      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          const cards = Array.from(
            stackEl.querySelectorAll<HTMLElement>("[data-project-card]")
          );
          if (cards.length <= 1) return;

          cards.forEach((card, i) => {
            if (i > 0) {
              gsap.set(card, { yPercent: 115 });
            }
          });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: stackEl,
              start: "top 100px",
              end: `+=${(cards.length - 1) * 420}`,
              pin: true,
              scrub: 0.6,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          cards.forEach((card, i) => {
            if (i === 0) return;
            tl.to(
              card,
              {
                yPercent: i * 4,
                ease: "none",
                duration: 1,
              },
              i - 1
            );
          });
        }
      );

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  if (visibleProjects.length === 0) {
    return null;
  }

  return (
    <section ref={sectionRef} className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">
          Selected Projects
        </h2>
        <span className="text-xs font-medium uppercase tracking-widest opacity-60">
          {visibleProjects.length} projects
        </span>
      </div>

      {/* Desktop: pinned stacked deck; Mobile / Reduced motion: vertical list */}
      <div
        ref={stackRef}
        className="relative space-y-6 md:space-y-0 md:min-h-[460px]"
      >
        {visibleProjects.map((project, idx) => {
          const accent =
            theme.colors.accents[idx % theme.colors.accents.length];

          return (
            <article
              key={project.id}
              data-project-card
              className="md:absolute md:inset-x-0 md:top-0 rounded-3xl border bg-white p-6 sm:p-8 shadow-md"
              style={{
                borderColor: theme.colors.border,
                zIndex: idx + 1,
              }}
            >
              <div className="grid gap-6 md:grid-cols-[1.2fr_1fr] md:items-center">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold"
                      style={{
                        backgroundColor: accent,
                        color: accent === "#3D5AFE" ? "#FFFFFF" : "#171A21",
                      }}
                    >
                      0{idx + 1}
                    </span>
                    <h3 className="font-display text-2xl font-bold">
                      {project.title}
                    </h3>
                  </div>

                  <div className="space-y-2 text-sm">
                    <p>
                      <strong className="font-semibold">Problem:</strong>{" "}
                      <span className="opacity-80">{project.problem}</span>
                    </p>
                    <p>
                      <strong className="font-semibold">My role:</strong>{" "}
                      <span className="opacity-80">{project.role}</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border px-3 py-1 text-xs font-medium"
                        style={{
                          borderColor: theme.colors.border,
                          backgroundColor: theme.colors.surface,
                        }}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="pt-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed px-4 py-1.5 text-xs font-semibold opacity-75">
                      {project.liveUrl}
                    </span>
                  </div>
                </div>

                {/* Screenshot slot */}
                <div
                  className="flex aspect-[16/10] items-center justify-center rounded-2xl border border-dashed p-6 text-center text-xs font-medium opacity-70"
                  style={{
                    borderColor: theme.colors.border,
                    backgroundColor: theme.colors.surface,
                  }}
                >
                  {project.screenshot}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
