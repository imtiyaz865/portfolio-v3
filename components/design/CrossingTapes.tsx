"use client";

import { useRef } from "react";
import { DESIGN_CONTENT } from "@/content";
import { ScrollTrigger, gsap, registerGsapPlugins, useGSAP } from "@/lib/gsap";

export function CrossingTapes() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const track1Ref = useRef<HTMLDivElement>(null);
  const track2Ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerGsapPlugins();
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReduced || !track1Ref.current || !track2Ref.current) return;

      const tween1 = gsap.to(track1Ref.current, {
        xPercent: -50,
        repeat: -1,
        duration: 18,
        ease: "none",
      });

      const tween2 = gsap.fromTo(
        track2Ref.current,
        { xPercent: -50 },
        {
          xPercent: 0,
          repeat: -1,
          duration: 20,
          ease: "none",
        }
      );

      let resetTimer: ReturnType<typeof setTimeout> | null = null;

      const st = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const velocity = Math.abs(self.getVelocity());
          const boost = Math.min(2.6, 1 + velocity / 1200);
          tween1.timeScale(boost);
          tween2.timeScale(boost);

          if (resetTimer) clearTimeout(resetTimer);
          resetTimer = setTimeout(() => {
            gsap.to([tween1, tween2], { timeScale: 1, duration: 0.4 });
          }, 150);
        },
      });

      return () => {
        if (resetTimer) clearTimeout(resetTimer);
        st.kill();
        tween1.kill();
        tween2.kill();
      };
    },
    { scope: sectionRef }
  );

  const items = [
    ...DESIGN_CONTENT.marqueeTags,
    ...DESIGN_CONTENT.marqueeTags,
    ...DESIGN_CONTENT.marqueeTags,
    ...DESIGN_CONTENT.marqueeTags,
  ];

  return (
    <div
      ref={sectionRef}
      aria-label="Design disciplines"
      className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden py-7 space-y-3 sm:py-10"
    >
      {/* Tape 1 — over-wide so rotated ends always bleed past both viewport edges */}
      <div className="-ml-[5vw] w-[110vw] -rotate-2 bg-[#FFE14D] text-[#141414] py-3 border-y-2 border-[#141414] overflow-hidden">
        <div
          ref={track1Ref}
          className="flex w-max items-center gap-6 whitespace-nowrap font-display text-base sm:gap-8 sm:text-2xl font-bold uppercase tracking-wider"
        >
          {items.map((tag, i) => (
            <span key={`t1-${i}`} className="flex items-center gap-6 sm:gap-8">
              <span>{tag}</span>
              <span aria-hidden="true">·</span>
            </span>
          ))}
        </div>
      </div>

      {/* Tape 2 */}
      <div className="rotate-2 -ml-[5vw] w-[110vw] bg-[#FF4FD8] text-[#141414] py-3 border-y-2 border-[#141414] overflow-hidden">
        <div
          ref={track2Ref}
          className="flex w-max items-center gap-6 whitespace-nowrap font-display text-base sm:gap-8 sm:text-2xl font-bold uppercase tracking-wider"
        >
          {items.map((tag, i) => (
            <span key={`t2-${i}`} className="flex items-center gap-6 sm:gap-8">
              <span>{tag}</span>
              <span aria-hidden="true">·</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
