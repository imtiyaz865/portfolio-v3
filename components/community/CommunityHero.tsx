"use client";

import { COMMUNITY_CONTENT } from "@/content";
import { Mascot } from "@/components/mascot/Mascot";

export function CommunityHero() {
  return (
    <section
      className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface-hero-community)] px-6 py-10 sm:px-12 sm:py-14"
      style={{
        backgroundImage:
          "repeating-linear-gradient(to bottom, transparent 0px, transparent 31px, var(--notebook-line) 31px, var(--notebook-line) 32px)",
      }}
    >
      {/* Subtle notebook margin line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 bottom-0 left-8 sm:left-14 w-px bg-[#FF7A3D]/40"
      />

      <div className="relative z-10 pl-4 sm:pl-8 flex flex-col justify-between gap-8 md:flex-row md:items-center">
        <div className="max-w-2xl space-y-5">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Handmade sticker with peel on hover */}
            <span className="inline-block -rotate-2 cursor-default rounded-lg border-2 border-[#141414] bg-[#FFD43B] px-3 py-1 text-xs font-bold text-[#141414] shadow-xs transition-transform duration-300 ease-out hover:-rotate-6 hover:-translate-y-1 hover:shadow-md">
              Hyderabad
            </span>
          </div>

          <h1 className="type-hero">{COMMUNITY_CONTENT.headline}</h1>

          {/* Taped mini-note with peel on hover */}
          <div className="relative inline-block rotate-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm font-medium text-[var(--text)] shadow-xs transition-transform duration-300 ease-out hover:rotate-3 hover:-translate-y-0.5 hover:shadow-md">
            <span
              aria-hidden="true"
              className="absolute -top-2 left-1/2 -translate-x-1/2 h-3.5 w-12 bg-[#35C77B]/70 rotate-2"
            />
            Events, speakers, logistics &amp; international hackathons.
          </div>
        </div>

        {/* Non-overlapping Orb dock with megaphone */}
        <div className="shrink-0 self-end md:self-center">
          <div className="sm:hidden">
            <Mascot costume="community" size={88} />
          </div>
          <div className="hidden sm:block">
            <Mascot costume="community" size={120} />
          </div>
        </div>
      </div>
    </section>
  );
}
