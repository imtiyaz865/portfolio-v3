"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { JOURNEY } from "@/content";
import { gsap, registerGsapPlugins, useGSAP } from "@/lib/gsap";

const YEARS = [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];

const MARK_ICON_HIGHLIGHTS = [
  "Co-run a content and branding studio.",
  "Built e-commerce and web apps with MERN, React and Node.js.",
];

const TECH_TAGS: Record<string, string[]> = {
  "mark-icon": ["MERN", "React", "Node.js"],
  fiverr: ["E-Commerce", "Web Dev"],
};

const YEAR_RANGE: Record<string, { start: number; end: number }> = {
  "u-mobile": { start: 2018.2, end: 2019.7 },
  fiverr: { start: 2020.3, end: 2026.5 },
  "mark-icon": { start: 2023.9, end: 2026.95 },
};

export function JourneySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const mainPathRef = useRef<SVGPathElement>(null);
  const branchPathRef = useRef<SVGPathElement>(null);

  const entries = JOURNEY.filter(
    (entry) => entry.category === "tech" || entry.id === "mark-icon"
  ).reverse();

  // HEAD (Mark Icon) selected by default on desktop
  const [selectedId, setSelectedId] = useState<string>("mark-icon");
  const [mobileOpenId, setMobileOpenId] = useState<string | null>(null);

  const selectedEntry =
    entries.find((e) => e.id === selectedId) ?? entries[0];

  useGSAP(
    () => {
      registerGsapPlugins();
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const paths = [mainPathRef.current, branchPathRef.current].filter(
        (p): p is SVGPathElement => Boolean(p)
      );

      paths.forEach((path) => {
        const len = path.getTotalLength();
        if (prefersReduced) {
          gsap.set(path, { strokeDasharray: len, strokeDashoffset: 0 });
        } else {
          gsap.fromTo(
            path,
            { strokeDasharray: len, strokeDashoffset: len },
            {
              strokeDashoffset: 0,
              ease: "none",
              scrollTrigger: {
                trigger: sectionRef.current,
                start: "top 75%",
                end: "center 55%",
                scrub: 0.4,
              },
            }
          );
        }
      });
    },
    { scope: sectionRef }
  );

  function handleKeyDown(e: React.KeyboardEvent, idx: number) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = entries[(idx + 1) % entries.length];
      setSelectedId(next.id);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = entries[(idx - 1 + entries.length) % entries.length];
      setSelectedId(prev.id);
    }
  }

  const getSpanPct = (id: string) => {
    const r = YEAR_RANGE[id] ?? { start: 2018, end: 2026 };
    const total = 2027 - 2018;
    const left = ((r.start - 2018) / total) * 100;
    const width = Math.max(4, ((r.end - r.start) / total) * 100);
    return { left: `${left}%`, width: `${width}%` };
  };

  return (
    <section
      ref={sectionRef}
      id="journey"
      aria-labelledby="journey-heading"
      className="scroll-mt-14 border-b border-[var(--repo-line)] py-10 md:py-20"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="dev-repo-code text-[13px] text-[var(--repo-cobalt)]">
            journey.log
          </p>
          <h2
            id="journey-heading"
            className="dev-repo-display mt-3 text-[32px] font-bold leading-[1.08] text-[var(--repo-text)] md:text-[clamp(1.75rem,3vw,2.5rem)]"
          >
            Where I&apos;ve shipped.
          </h2>
        </div>

        <Link
          href="/about#journey"
          className="dev-repo-code inline-flex min-h-[44px] items-center rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-panel)] px-3.5 text-[13px] text-[var(--repo-text)] hover:border-[var(--repo-cobalt)]"
        >
          Full timeline →
        </Link>
      </div>

      {/* Desktop: Year Ruler + SVG Branch Graph (left) + `git show` detail panel (right) */}
      <div className="mt-8 hidden space-y-6 md:block">
        {/* Year ruler 2018 → 2026 */}
        <div className="rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-panel)] p-4">
          <div className="dev-repo-code mb-3 flex justify-between text-[13px] text-[var(--repo-muted)]">
            {YEARS.map((y) => (
              <span key={y}>{y}</span>
            ))}
          </div>
          <div className="space-y-2">
            {entries.map((entry) => {
              const span = getSpanPct(entry.id);
              const isHead = entry.id === "mark-icon";
              return (
                <div
                  key={entry.id}
                  className="relative h-5 w-full rounded-[4px] bg-[var(--repo-bg)]"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(entry.id)}
                    aria-label={`${entry.organization}: ${entry.period}`}
                    className="absolute top-0 h-full cursor-pointer rounded-[4px] transition-opacity hover:opacity-100"
                    style={{
                      ...span,
                      backgroundColor: isHead
                        ? "var(--repo-teal)"
                        : "var(--repo-cobalt)",
                      opacity: selectedId === entry.id ? 1 : 0.45,
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Left: SVG Branch Graph + Selectable Commits */}
          <div className="col-span-5 grid grid-cols-[56px_minmax(0,1fr)] gap-3 rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-panel)] p-4">
            <svg
              viewBox="0 0 56 260"
              className="h-full w-full"
              aria-hidden="true"
            >
              <path
                ref={mainPathRef}
                d="M 18 32 L 18 228"
                fill="none"
                stroke="var(--repo-cobalt)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                ref={branchPathRef}
                d="M 18 130 C 18 90, 42 82, 42 42 L 42 32"
                fill="none"
                stroke="var(--repo-teal)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="42" cy="40" r="6" fill="var(--repo-teal)" />
              <circle cx="18" cy="130" r="5.5" fill="var(--repo-bg)" stroke="var(--repo-cobalt)" strokeWidth="2.5" />
              <circle cx="18" cy="220" r="5.5" fill="var(--repo-bg)" stroke="var(--repo-cobalt)" strokeWidth="2.5" />
            </svg>

            <ul className="flex flex-col justify-between gap-3" role="listbox" aria-label="Career commits">
              {entries.map((entry, idx) => {
                const isSelected = selectedId === entry.id;
                const isHead = entry.id === "mark-icon";
                return (
                  <li key={entry.id} role="presentation">
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => setSelectedId(entry.id)}
                      onKeyDown={(e) => handleKeyDown(e, idx)}
                      className={`w-full cursor-pointer rounded-[4px] border p-3 text-left transition-colors ${
                        isSelected
                          ? "border-[var(--repo-cobalt)] bg-[var(--repo-bg)]"
                          : "border-[var(--repo-line)] bg-transparent hover:bg-[var(--repo-panel-alt)]"
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="dev-repo-display text-[16px] font-bold text-[var(--repo-text)]">
                          {entry.organization}
                        </span>
                        {isHead && (
                          <span
                            className="dev-repo-code rounded-[4px] px-1.5 py-0.5 text-[13px] font-semibold"
                            style={{
                              backgroundColor: "var(--repo-teal-soft)",
                              color: "var(--repo-teal)",
                            }}
                          >
                            HEAD
                          </span>
                        )}
                      </div>
                      <p className="dev-repo-code mt-1 text-[13px] text-[var(--repo-muted)]">
                        {entry.period}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Right: `git show` commit detail panel */}
          <div className="col-span-7 overflow-hidden rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-panel)]">
            <div className="dev-repo-code flex items-center justify-between border-b border-[var(--repo-line)] bg-[var(--repo-panel-alt)] px-4 py-2.5 text-[13px]">
              <span className="text-[var(--repo-text)]">
                git show {selectedEntry.id}
              </span>
              <span style={{ color: "var(--repo-teal)" }}>
                {selectedEntry.location}
              </span>
            </div>

            <div className="p-6">
              <h3 className="dev-repo-display text-[24px] font-bold text-[var(--repo-text)]">
                {selectedEntry.organization}
              </h3>
              <p className="dev-repo-body mt-1 text-[17px] text-[var(--repo-muted)]">
                {selectedEntry.role} · {selectedEntry.period}
              </p>

              <ul className="mt-5 space-y-2.5 border-t border-[var(--repo-line)] pt-5">
                {(selectedEntry.id === "mark-icon"
                  ? MARK_ICON_HIGHLIGHTS
                  : selectedEntry.highlights
                ).map((line) => (
                  <li
                    key={line}
                    className="dev-repo-body flex gap-3 text-[16px] leading-[1.6] text-[var(--repo-text)]"
                  >
                    <span
                      aria-hidden="true"
                      className="dev-repo-code shrink-0 font-bold"
                      style={{ color: "var(--repo-teal)" }}
                    >
                      +
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              {TECH_TAGS[selectedEntry.id] && (
                <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--repo-line)] pt-4">
                  {TECH_TAGS[selectedEntry.id].map((tag) => (
                    <span
                      key={tag}
                      className="dev-repo-code rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-bg)] px-2.5 py-1 text-[13px] text-[var(--repo-text)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile: Single rail with coloured branch lines; tap to expand */}
      <ol className="mt-6 space-y-2.5 md:hidden">
        {entries.map((entry) => {
          const isHead = entry.id === "mark-icon";
          const isOpen = mobileOpenId === entry.id;
          const highlights = isHead ? MARK_ICON_HIGHLIGHTS : entry.highlights;
          return (
            <li
              key={entry.id}
              className="overflow-hidden rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-panel)]"
              style={{
                borderLeft: `3px solid ${
                  isHead ? "var(--repo-teal)" : "var(--repo-cobalt)"
                }`,
              }}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setMobileOpenId(isOpen ? null : entry.id)}
                className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="dev-repo-display text-[17px] font-bold text-[var(--repo-text)]">
                      {entry.organization}
                    </h3>
                    {isHead && (
                      <span
                        className="dev-repo-code rounded-[4px] px-1.5 py-0.5 text-[13px] font-semibold"
                        style={{
                          backgroundColor: "var(--repo-teal-soft)",
                          color: "var(--repo-teal)",
                        }}
                      >
                        HEAD
                      </span>
                    )}
                  </div>
                  <p className="dev-repo-code mt-0.5 text-[13px] text-[var(--repo-muted)]">
                    {entry.role} · {entry.period}
                  </p>
                </div>
                <span className="dev-repo-code text-[14px] text-[var(--repo-muted)]">
                  {isOpen ? "−" : "+"}
                </span>
              </button>

              {isOpen && (
                <ul className="space-y-2 border-t border-[var(--repo-line)] bg-[var(--repo-bg)] px-4 py-3">
                  {highlights.map((line) => (
                    <li
                      key={line}
                      className="dev-repo-body flex gap-2.5 text-[16px] text-[var(--repo-text)]"
                    >
                      <span
                        className="dev-repo-code font-bold"
                        style={{ color: "var(--repo-teal)" }}
                        aria-hidden="true"
                      >
                        +
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
