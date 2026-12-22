"use client";

import { useRef } from "react";
import { DEV_CONTENT } from "@/content";
import { WORLDS } from "@/lib/config";
import { gsap, registerGsapPlugins, useGSAP } from "@/lib/gsap";

const TOKENS: Array<
  | { type: "word"; text: string }
  | { type: "chip"; label: string; color: string }
> = [
  { type: "word", text: "No" },
  { type: "word", text: "bootcamp," },
  { type: "word", text: "no" },
  { type: "word", text: "degree" },
  { type: "word", text: "—" },
  { type: "word", text: "just" },
  { type: "word", text: "nights," },
  { type: "word", text: "weekends," },
  { type: "word", text: "and" },
  { type: "word", text: "shipping" },
  { type: "chip", label: "React + Next", color: "#3D5AFE" },
  { type: "word", text: "real" },
  { type: "word", text: "products" },
  { type: "word", text: "with" },
  { type: "word", text: "TypeScript," },
  { type: "word", text: "Node.js," },
  { type: "chip", label: "3D & Motion", color: "#C8A8FF" },
  { type: "word", text: "Three.js," },
  { type: "word", text: "and" },
  { type: "word", text: "generative" },
  { type: "word", text: "AI." },
  { type: "chip", label: "AI-First", color: "#FFB86B" },
];

export function ScrollStatement() {
  const containerRef = useRef<HTMLDivElement>(null);
  const theme = WORLDS.dev;

  useGSAP(
    () => {
      registerGsapPlugins();
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      const items =
        containerRef.current?.querySelectorAll<HTMLElement>("[data-word]");
      if (!items || items.length === 0) return;

      if (prefersReduced) {
        gsap.set(items, { opacity: 1 });
        return;
      }

      gsap.fromTo(
        items,
        { opacity: 0.55 },
        {
          opacity: 1,
          stagger: 0.04,
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 85%",
            end: "center 55%",
            scrub: 0.3,
          },
        }
      );
    },
    { scope: containerRef }
  );

  return (
    <section
      ref={containerRef}
      aria-label={DEV_CONTENT.scrollStatement}
      className="max-w-5xl py-3 sm:py-8"
    >
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1.5 font-display text-[1.375rem] font-semibold leading-[1.38] tracking-tight text-[var(--text)] sm:gap-x-2.5 sm:gap-y-2 sm:text-[2rem] lg:text-[2.5rem]">
        {TOKENS.map((token, idx) =>
          token.type === "word" ? (
            <span key={idx} data-word className="inline-block opacity-55">
              {token.text}
            </span>
          ) : (
            <span
              key={idx}
              data-word
              className="inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold leading-none sm:px-3 md:text-sm opacity-55"
              style={{
                backgroundColor: token.color,
                color: token.color === "#3D5AFE" ? "#FFFFFF" : "#141414",
                borderColor: theme.colors.border,
              }}
            >
              {token.label}
            </span>
          )
        )}
      </p>
    </section>
  );
}
