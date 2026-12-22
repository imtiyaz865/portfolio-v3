"use client";

import Image from "next/image";
import { PROFILE } from "@/content";
import { Mascot } from "@/components/mascot/Mascot";

const TOOL_STICKERS = [
  { label: "Adobe Illustrator", color: "#FFE14D" },
  { label: "Premiere Pro", color: "#FF4FD8" },
  { label: "Motion", color: "#52E0FF" },
  { label: "Packaging", color: "#FFE14D" },
];

export function DesignHero() {
  const [illustrator, premiere, motion, packaging] = TOOL_STICKERS;

  return (
    <section className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden px-4 py-5 sm:px-8 sm:py-8 lg:px-16">
      <div className="relative mx-auto max-w-[1440px]">
        {/* Corner stickers + designer cursor in the empty space around the headline (desktop) */}
        <div aria-hidden="true" className="pointer-events-none hidden lg:block">
          <span
            className="absolute top-0 left-0 z-30 -rotate-3 rounded-full border-2 border-[#141414] px-3.5 py-1 text-xs font-bold text-[#141414] shadow-sm"
            style={{ backgroundColor: illustrator.color }}
          >
            {illustrator.label}
          </span>

          <span
            className="absolute bottom-0 left-4 z-30 rotate-2 rounded-full border-2 border-[#141414] px-3.5 py-1 text-xs font-bold text-[#141414] shadow-sm"
            style={{ backgroundColor: packaging.color }}
          >
            {packaging.label}
          </span>

          {/* Designer cursor arrow 1 */}
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            className="absolute bottom-1 left-[42%] z-30"
          >
            <path
              d="M4 3L19 11L12 13L9 20L4 3Z"
              fill="#FF4FD8"
              stroke="#141414"
              strokeWidth="2"
            />
          </svg>
        </div>

        {/* Headline + portrait; portrait frame sizes from its width so handles, label and Orb stay aligned */}
        <div className="relative grid gap-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-center lg:gap-6">
          <div className="relative z-10 space-y-4 lg:space-y-5">
            <h1 className="font-display text-[clamp(3rem,15vw,9rem)] leading-[0.88] font-bold tracking-[-0.04em] text-[var(--text)] select-none lg:text-[clamp(4rem,10.5vw,10rem)]">
              <span className="block whitespace-nowrap">Design</span>
              <span className="block whitespace-nowrap text-[#FF4FD8]">
                that moves
              </span>
            </h1>

            {/* Mobile/tablet tool stickers */}
            <div className="flex flex-wrap gap-2 pt-1 lg:hidden">
              {TOOL_STICKERS.map((tag) => (
                <span
                  key={tag.label}
                  className="rounded-full border-2 border-[#141414] px-3 py-1.5 text-xs font-bold text-[#141414]"
                  style={{ backgroundColor: tag.color }}
                >
                  {tag.label}
                </span>
              ))}
            </div>
          </div>

          {/* Portrait inside selection-box frame + Orb beret */}
          <div className="relative z-20 flex flex-col items-center justify-center pb-7 lg:items-end lg:pb-8">
            <div className="relative aspect-[4/5] w-full max-w-[300px] border-2 border-[#FF4FD8] bg-[var(--bg)] p-1.5 shadow-md sm:max-w-[350px] lg:max-w-[380px]">
              {/* 4 selection-box corner handles */}
              <span className="absolute -top-1.5 -left-1.5 h-3.5 w-3.5 border border-[#141414] bg-[#FF4FD8]" />
              <span className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 border border-[#141414] bg-[#FF4FD8]" />
              <span className="absolute -bottom-1.5 -left-1.5 h-3.5 w-3.5 border border-[#141414] bg-[#FF4FD8]" />
              <span className="absolute -bottom-1.5 -right-1.5 h-3.5 w-3.5 border border-[#141414] bg-[#FF4FD8]" />

              <div className="relative h-full w-full overflow-hidden bg-[var(--surface-design)]">
                <Image
                  src={PROFILE.headshotPath}
                  alt={PROFILE.name}
                  fill
                  priority
                  sizes="(max-width: 640px) 300px, (max-width: 1024px) 350px, 380px"
                  className="object-cover object-top"
                />
              </div>

              {/* Desktop stickers pinned to the frame edges, clear of the face */}
              <div
                aria-hidden="true"
                className="pointer-events-none hidden lg:block"
              >
                <span
                  className="absolute top-2 -left-4 z-30 -rotate-3 rounded-full border-2 border-[#141414] px-3.5 py-1 text-xs font-bold text-[#141414] shadow-sm"
                  style={{ backgroundColor: premiere.color }}
                >
                  {premiere.label}
                </span>
                <span
                  className="absolute bottom-16 -left-5 z-30 rotate-2 rounded-full border-2 border-[#141414] px-3.5 py-1 text-xs font-bold text-[#141414] shadow-sm"
                  style={{ backgroundColor: motion.color }}
                >
                  {motion.label}
                </span>
                {/* Designer cursor arrow 2 */}
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="absolute -top-4 -right-3 z-30 -rotate-12"
                >
                  <path
                    d="M4 3L19 11L12 13L9 20L4 3Z"
                    fill="#52E0FF"
                    stroke="#141414"
                    strokeWidth="2"
                  />
                </svg>
              </div>

              <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-[#141414] px-2.5 py-0.5 text-xs font-bold text-white">
                380 × 60vh
              </span>

              {/* Orb with beret docked cleanly at bottom-right outside face */}
              <div className="absolute -bottom-5 -right-3 z-30 flex sm:-bottom-6 sm:-right-5">
                <div className="flex sm:hidden">
                  <Mascot costume="design" size={84} />
                </div>
                <div className="hidden sm:flex">
                  <Mascot costume="design" size={96} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
