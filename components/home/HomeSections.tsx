"use client";

import { useRef } from "react";
import { ABOUT_ME, JOURNEY, PROFILE } from "@/content";
import { gsap, registerGsapPlugins, useGSAP } from "@/lib/gsap";
import { OnRepeatPlayer } from "./OnRepeatPlayer";

export function HomeSections() {
  const timelineRef = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      registerGsapPlugins();
      if (!timelineRef.current) return;

      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (prefersReduced) return;

      const items = timelineRef.current.querySelectorAll<HTMLElement>(
        "[data-timeline-item]"
      );
      if (items.length === 0) return;

      gsap.fromTo(
        items,
        { opacity: 0.4, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.06,
          ease: "power3.out",
          scrollTrigger: {
            trigger: timelineRef.current,
            start: "top 82%",
            once: true,
          },
        }
      );
    },
    { scope: timelineRef }
  );

  return (
    <div className="mx-auto max-w-6xl px-6 py-16 sm:px-10 lg:px-16 space-y-24 sm:space-y-32">
      {/* 2. Editorial About Me Section */}
      <section aria-labelledby="about-me-heading" className="space-y-10">
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--border)] pb-5">
          <h2
            id="about-me-heading"
            className="font-display text-[clamp(2.5rem,6vw,5rem)] font-bold leading-[0.98] tracking-[-0.03em]"
          >
            {ABOUT_ME.heading}
          </h2>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            {PROFILE.location}
          </span>
        </div>

        <p className="max-w-4xl font-display text-xl sm:text-[1.95rem] font-medium leading-[1.38] tracking-tight text-[var(--text)]">
          {ABOUT_ME.story}
        </p>

        {/* Horizontal Location Trail: West Bengal → Delhi → Mumbai → Hyderabad → Global */}
        <ol
          aria-label="Geographic journey"
          className="flex flex-wrap items-center gap-y-3 gap-x-2 sm:gap-x-3 pt-2"
        >
          {ABOUT_ME.route.map((place, idx) => {
            const isCurrent = place === "Hyderabad";
            return (
              <li key={place} className="flex items-center gap-2 sm:gap-3">
                <span
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold transition-transform hover:-translate-y-0.5 ${
                    isCurrent
                      ? "border-[#FFD43B] bg-[#FFD43B] text-[#141414]"
                      : "border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text)]"
                  }`}
                >
                  {isCurrent && (
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#141414]"
                    />
                  )}
                  {place}
                </span>
                {idx < ABOUT_ME.route.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="text-sm font-semibold text-[var(--text-muted)]"
                  >
                    →
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      {/* 3. Real Spotify-Integrated Music Section */}
      <OnRepeatPlayer />

      {/* 4. My Journey — Visual Timeline */}
      <section aria-labelledby="journey-heading" className="space-y-10">
        <div className="space-y-2">
          <h2 id="journey-heading" className="type-section">
            My Journey
          </h2>
          <p className="type-body text-[var(--text-muted)]">
            Every step from technical support and fashion design to leading Mark
            Icon and building developer communities.
          </p>
        </div>

        {/* Highlighted Current Role */}
        <div className="rounded-3xl border-2 border-[#FF4FD8] bg-[var(--surface-design)] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FF4FD8] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#141414]">
              Current Position
            </span>
            <span className="text-xs font-semibold text-[var(--text-muted)]">
              Dec 2023 – Present · Hyderabad / Mumbai, India
            </span>
          </div>
          <h3 className="mt-4 font-display text-2xl sm:text-3xl font-bold">
            Founder &amp; Creative Director — Mark Icon
          </h3>
          <p className="mt-2 type-body text-[var(--text-muted)]">
            Co-running a content and branding studio serving clients like
            Starborn, Peaches &amp; Pastels, Tic-Tac-Toe, and
            Goingfrom9tothrive, alongside building web applications.
          </p>
        </div>

        {/* Continuous Vertical Timeline */}
        <ol
          ref={timelineRef}
          className="relative space-y-6 border-l-2 border-[var(--border)] pl-6 sm:pl-8"
        >
          {JOURNEY.map((entry) => {
            const isCurrent = entry.id === "mark-icon";
            return (
              <li
                key={entry.id}
                data-timeline-item
                className="relative"
              >
                <span
                  aria-hidden="true"
                  className={`absolute -left-[31px] sm:-left-[39px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-[var(--bg)] ${
                    isCurrent ? "bg-[#FF4FD8]" : "bg-[#3D5AFE]"
                  }`}
                />

                <div className="grid gap-1 sm:grid-cols-[220px_1fr] sm:gap-6 pb-4 border-b border-[var(--border)]/60">
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-[var(--text-muted)]">
                      {entry.period}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {entry.location}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="type-card">{entry.organization}</h3>
                      {isCurrent && (
                        <span className="rounded-full bg-[#FF4FD8] px-2.5 py-0.5 text-[11px] font-bold text-[#141414]">
                          Current
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-[#3D5AFE] dark:text-[#8CA2FF]">
                      {entry.role}
                    </p>
                    {entry.highlights[0] && (
                      <p className="type-small text-[var(--text-muted)]">
                        {entry.highlights[0]}
                      </p>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* 5. Find Me Around the Internet — Verified Social Icons */}
      <section aria-labelledby="social-heading" className="space-y-8">
        <h2 id="social-heading" className="type-section">
          Find me around the internet.
        </h2>

        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Imtiyaz Alam on LinkedIn"
            className="group flex items-center gap-3.5 rounded-full border border-[var(--border)] bg-[var(--bg-secondary)] px-6 py-4 transition-transform duration-200 hover:-translate-y-1 hover:border-[#3D5AFE]"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="text-[#3D5AFE] transition-transform duration-200 group-hover:scale-110"
              aria-hidden="true"
            >
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
            </svg>
            <span className="font-display text-base font-semibold">
              LinkedIn
            </span>
          </a>

          <a
            href={`mailto:${PROFILE.email}`}
            aria-label={`Email ${PROFILE.email}`}
            className="group flex items-center gap-3.5 rounded-full border border-[var(--border)] bg-[var(--bg-secondary)] px-6 py-4 transition-transform duration-200 hover:-translate-y-1 hover:border-[#FF4FD8]"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-[#FF4FD8] transition-transform duration-200 group-hover:scale-110"
              aria-hidden="true"
            >
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
            <span className="font-display text-base font-semibold">Email</span>
          </a>

          <a
            href={PROFILE.orbitUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="The Orbit Community"
            className="group flex items-center gap-3.5 rounded-full border border-[var(--border)] bg-[var(--bg-secondary)] px-6 py-4 transition-transform duration-200 hover:-translate-y-1 hover:border-[#FF7A3D]"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-[#FF7A3D] transition-transform duration-200 group-hover:scale-110"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-25 12 12)" />
            </svg>
            <span className="font-display text-base font-semibold">
              The Orbit Community
            </span>
          </a>
        </div>
      </section>
    </div>
  );
}
