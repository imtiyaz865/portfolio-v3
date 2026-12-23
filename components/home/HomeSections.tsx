"use client";

import { useEffect, useRef, useState } from "react";
import { ABOUT_ME, JOURNEY, PROFILE } from "@/content";
import { gsap, ScrollTrigger, registerGsapPlugins, useGSAP } from "@/lib/gsap";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { useTheme } from "@/components/ThemeProvider";
import { useMagnetic } from "@/lib/useMagnetic";
import { OnRepeatPlayer } from "./OnRepeatPlayer";

const ABOUT_WORDS = ABOUT_ME.story.split(" ");

export function HomeSections() {
  const rootRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLElement>(null);
  const routeRef = useRef<HTMLOListElement>(null);
  const journeySectionRef = useRef<HTMLElement>(null);
  const journeyViewportRef = useRef<HTMLDivElement>(null);
  const journeyTrackRef = useRef<HTMLOListElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const [isPinnedMode, setIsPinnedMode] = useState(false);

  const { scrollToPosition } = useSmoothScroll();
  const { theme } = useTheme();

  const prevArrowRef = useMagnetic<HTMLButtonElement>(0.22);
  const nextArrowRef = useMagnetic<HTMLButtonElement>(0.22);
  const linkedinRef = useMagnetic<HTMLAnchorElement>(0.18);
  const emailRef = useMagnetic<HTMLAnchorElement>(0.18);
  const orbitRef = useMagnetic<HTMLAnchorElement>(0.18);

  // Masked section headings + About scroll light-up + Location pills one-by-one
  useGSAP(
    () => {
      registerGsapPlugins();
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (prefersReduced) return;

      const headings = rootRef.current?.querySelectorAll<HTMLElement>(
        "[data-mask-heading]"
      );
      headings?.forEach((h) => {
        gsap.fromTo(
          h,
          { yPercent: 100, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.55,
            ease: "power3.out",
            scrollTrigger: {
              trigger: h,
              start: "top 88%",
              once: true,
            },
          }
        );
      });

      const aboutWords = aboutRef.current?.querySelectorAll<HTMLElement>(
        "[data-about-word]"
      );
      if (aboutWords && aboutWords.length > 0) {
        gsap.fromTo(
          aboutWords,
          { opacity: 0.45 },
          {
            opacity: 1,
            stagger: 0.03,
            ease: "none",
            scrollTrigger: {
              trigger: aboutRef.current,
              start: "top 80%",
              end: "center 50%",
              scrub: 0.35,
            },
          }
        );
      }

      const routeItems = routeRef.current?.querySelectorAll<HTMLElement>(
        "[data-route-item]"
      );
      if (routeItems && routeItems.length > 0) {
        gsap.fromTo(
          routeItems,
          { opacity: 0, y: 10, scale: 0.94 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.35,
            stagger: 0.09,
            ease: "power3.out",
            scrollTrigger: {
              trigger: routeRef.current,
              start: "top 86%",
              once: true,
            },
          }
        );
      }
    },
    { scope: rootRef }
  );

  // Refresh ScrollTrigger on theme change, resize, fonts ready, and image load
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [theme]);

  // Pinned horizontal Journey on desktop + mobile; vertical list on reduced motion or short screens
  useGSAP(
    () => {
      registerGsapPlugins();
      const section = journeySectionRef.current;
      const viewport = journeyViewportRef.current;
      const track = journeyTrackRef.current;
      if (!section || !viewport || !track) return;

      const mm = gsap.matchMedia();

      mm.add(
        "(min-height: 580px) and (prefers-reduced-motion: no-preference)",
        () => {
          setIsPinnedMode(true);

          const getMaxScroll = () =>
            Math.max(0, track.scrollWidth - viewport.clientWidth);

          const tween = gsap.to(track, {
            x: () => -getMaxScroll(),
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 80px",
              end: () => `+=${Math.max(1, getMaxScroll())}`,
              pin: true,
              scrub: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                scrollTriggerRef.current = self;
                if (progressBarRef.current) {
                  gsap.set(progressBarRef.current, {
                    scaleX: self.progress,
                    transformOrigin: "0% 50%",
                  });
                }
                const idx = Math.min(
                  JOURNEY.length - 1,
                  Math.round(self.progress * (JOURNEY.length - 1))
                );
                setActiveCardIdx(idx);
              },
            },
          });

          scrollTriggerRef.current = tween.scrollTrigger ?? null;

          const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
          const onResize = () => ScrollTrigger.refresh();
          window.addEventListener("resize", onResize, { passive: true });
          window.addEventListener("load", onResize);

          return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", onResize);
            window.removeEventListener("load", onResize);
            scrollTriggerRef.current = null;
            setIsPinnedMode(false);
          };
        }
      );

      mm.add("(max-height: 579px), (prefers-reduced-motion: reduce)", () => {
        setIsPinnedMode(false);
        scrollTriggerRef.current = null;
      });

      return () => mm.revert();
    },
    { scope: journeySectionRef }
  );

  function scrollToCard(targetIdx: number) {
    const clamped = Math.max(0, Math.min(JOURNEY.length - 1, targetIdx));
    const st = scrollTriggerRef.current;
    if (!st) {
      setActiveCardIdx(clamped);
      return;
    }
    const progress = clamped / Math.max(1, JOURNEY.length - 1);
    const targetY = st.start + (st.end - st.start) * progress;
    scrollToPosition(targetY);
  }

  return (
    <div
      ref={rootRef}
      className="mx-auto max-w-6xl px-6 py-16 sm:px-10 lg:px-16 space-y-24 sm:space-y-32"
    >
      {/* 2. Editorial About Me Section */}
      <section
        ref={aboutRef}
        aria-labelledby="about-me-heading"
        className="space-y-10"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--border)] pb-5">
          <div className="overflow-hidden">
            <h2
              id="about-me-heading"
              data-mask-heading
              className="font-display text-[clamp(2.5rem,6vw,5rem)] font-bold leading-[1.04] tracking-[-0.03em]"
            >
              {ABOUT_ME.heading}
            </h2>
          </div>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            {PROFILE.location}
          </span>
        </div>

        <p className="max-w-4xl font-display text-xl sm:text-[1.95rem] font-medium leading-[1.42] tracking-tight text-[var(--text)]">
          {ABOUT_WORDS.map((word, idx) => (
            <span
              key={idx}
              data-about-word
              className="inline-block mr-[0.28em]"
            >
              {word}
            </span>
          ))}
        </p>

        {/* Horizontal Location Trail */}
        <ol
          ref={routeRef}
          aria-label="Geographic journey"
          className="flex flex-wrap items-center gap-y-3 gap-x-2 sm:gap-x-3 pt-2"
        >
          {ABOUT_ME.route.map((place, idx) => {
            const isCurrent = place === "Hyderabad";
            return (
              <li
                key={place}
                data-route-item
                className="flex items-center gap-2 sm:gap-3"
              >
                <span
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold ${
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

      {/* 3. Music Section */}
      <OnRepeatPlayer />

      {/* 4. My Journey — Pinned Horizontal Timeline */}
      <section
        id="journey"
        ref={journeySectionRef}
        aria-labelledby="journey-heading"
        tabIndex={0}
        onKeyDown={(e) => {
          if (!isPinnedMode) return;
          if (e.key === "ArrowRight") {
            e.preventDefault();
            scrollToCard(activeCardIdx + 1);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            scrollToCard(activeCardIdx - 1);
          }
        }}
        className="space-y-5 focus:outline-none"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="overflow-hidden">
              <h2
                id="journey-heading"
                data-mask-heading
                className="type-section"
              >
                My Journey
              </h2>
            </div>
            <p className="type-body text-[var(--text-muted)]">
              Currently{" "}
              <strong className="font-semibold text-[var(--text)]">
                Founder &amp; Creative Director — Mark Icon
              </strong>
              .
            </p>
          </div>

          {isPinnedMode && (
            <div className="flex items-center gap-2">
              <button
                ref={prevArrowRef}
                type="button"
                onClick={() => scrollToCard(activeCardIdx - 1)}
                disabled={activeCardIdx === 0}
                aria-label="Previous journey milestone"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text)] transition-colors hover:border-[var(--text)] active:scale-95 disabled:opacity-40"
              >
                ←
              </button>
              <span className="font-mono text-xs text-[var(--text-muted)] min-w-[3.5rem] text-center">
                {String(activeCardIdx + 1).padStart(2, "0")} /{" "}
                {String(JOURNEY.length).padStart(2, "0")}
              </span>
              <button
                ref={nextArrowRef}
                type="button"
                onClick={() => scrollToCard(activeCardIdx + 1)}
                disabled={activeCardIdx === JOURNEY.length - 1}
                aria-label="Next journey milestone"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text)] transition-colors hover:border-[var(--text)] active:scale-95 disabled:opacity-40"
              >
                →
              </button>
            </div>
          )}
        </div>

        {/* Progress Bar + Interactive Timeline Dots */}
        {isPinnedMode && (
          <div className="space-y-2.5">
            <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--border)]">
              <div
                ref={progressBarRef}
                className="h-full w-full rounded-full bg-[#FFD43B] scale-x-0"
              />
            </div>
            <div className="flex items-center justify-between gap-1">
              {JOURNEY.map((entry, idx) => {
                const isActive = activeCardIdx === idx;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => scrollToCard(idx)}
                    aria-label={`Jump to ${entry.organization}`}
                    className={`h-2.5 rounded-full transition-all cursor-pointer ${
                      isActive
                        ? "w-6 bg-[#FFD43B]"
                        : "w-2.5 bg-[var(--border)] hover:bg-[var(--text-muted)]"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Horizontal Track (Pinned) or Vertical Fallback */}
        <div
          ref={journeyViewportRef}
          className={isPinnedMode ? "overflow-x-clip py-2" : ""}
        >
          <ol
            ref={journeyTrackRef}
            className={
              isPinnedMode
                ? "flex w-max flex-nowrap gap-4 sm:gap-6 will-change-transform"
                : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            }
          >
            {JOURNEY.map((entry, idx) => {
              const isCurrent = entry.id === "mark-icon";
              const isActive = isPinnedMode && activeCardIdx === idx;
              return (
                <li
                  key={entry.id}
                  className={`${
                    isPinnedMode
                      ? "w-[calc(100vw-3rem)] sm:w-[400px] shrink-0"
                      : ""
                  } flex flex-col justify-between rounded-3xl border p-6 transition-transform duration-300 ${
                    isActive ? "-translate-y-1.5 shadow-md" : ""
                  } ${
                    isCurrent
                      ? "border-2 border-[#FF4FD8] bg-[var(--bg-elevated)]"
                      : "border-[var(--border)] bg-[var(--bg-secondary)]"
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--text-muted)]">
                        {entry.period}
                      </span>
                      {isCurrent ? (
                        <span className="rounded-full bg-[#FF4FD8] px-3 py-0.5 text-[11px] font-bold text-[#141414]">
                          Current Role
                        </span>
                      ) : (
                        <span className="text-xs text-[var(--text-muted)]">
                          {entry.location}
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-2xl font-bold leading-snug text-[var(--text)]">
                      {entry.organization}
                    </h3>

                    <p
                      className="text-sm font-semibold leading-[1.45] pb-1"
                      style={{
                        color: isCurrent
                          ? "var(--accent-design-text)"
                          : "var(--accent-dev-text)",
                      }}
                    >
                      {entry.role}
                    </p>

                    {entry.highlights[0] && (
                      <p className="type-small leading-relaxed text-[var(--text-muted)]">
                        {entry.highlights[0]}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs font-mono text-[var(--text-muted)]">
                    <span>{String(idx + 1).padStart(2, "0")}</span>
                    <span>{entry.location}</span>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* 5. Find Me Around the Internet — Magnetic Social Links */}
      <section aria-labelledby="social-heading" className="space-y-8">
        <div className="overflow-hidden">
          <h2 id="social-heading" data-mask-heading className="type-section">
            Find me around the internet.
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <a
            ref={linkedinRef}
            href={PROFILE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Imtiyaz Alam on LinkedIn"
            className="group flex min-h-[52px] items-center gap-3.5 rounded-full border border-[var(--border)] bg-[var(--bg-secondary)] px-6 py-3.5 transition-colors duration-200 hover:border-[#3D5AFE] active:scale-95"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="text-[#3D5AFE] transition-transform duration-300 group-hover:scale-125 group-hover:-rotate-6"
              aria-hidden="true"
            >
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
            </svg>
            <span className="font-display text-base font-semibold">
              LinkedIn
            </span>
          </a>

          <a
            ref={emailRef}
            href={`mailto:${PROFILE.email}`}
            aria-label={`Email ${PROFILE.email}`}
            className="group flex min-h-[52px] items-center gap-3.5 rounded-full border border-[var(--border)] bg-[var(--bg-secondary)] px-6 py-3.5 transition-colors duration-200 hover:border-[#FF4FD8] active:scale-95"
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
              className="text-[#FF4FD8] transition-transform duration-300 group-hover:scale-125 group-hover:rotate-6"
              aria-hidden="true"
            >
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
            <span className="font-display text-base font-semibold">Email</span>
          </a>

          <a
            ref={orbitRef}
            href={PROFILE.orbitUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="The Orbit Community"
            className="group flex min-h-[52px] items-center gap-3.5 rounded-full border border-[var(--border)] bg-[var(--bg-secondary)] px-6 py-3.5 transition-colors duration-200 hover:border-[#FF7A3D] active:scale-95"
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
              className="text-[#FF7A3D] transition-transform duration-300 group-hover:scale-125 group-hover:rotate-45"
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
