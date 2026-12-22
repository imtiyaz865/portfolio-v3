"use client";

import { useEffect, useRef, useState } from "react";
import { DESIGN_CONTENT } from "@/content";
import { gsap, registerGsapPlugins, useGSAP } from "@/lib/gsap";

export function ShowreelSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [soundOn, setSoundOn] = useState(false);

  const { showreel } = DESIGN_CONTENT;

  useGSAP(
    () => {
      if (showreel.isPlaceholder) return;
      registerGsapPlugins();
      if (!frameRef.current) return;

      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap.fromTo(
            frameRef.current,
            { scale: 0.78, borderRadius: "28px" },
            {
              scale: 1,
              borderRadius: "16px",
              ease: "none",
              scrollTrigger: {
                trigger: sectionRef.current,
                start: "top 85%",
                end: "center center",
                scrub: 0.5,
              },
            }
          );
        }
      );

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  // Pause showreel if another video starts playing
  useEffect(() => {
    const onOtherPlay = (e: Event) => {
      const custom = e as CustomEvent<HTMLVideoElement | null>;
      if (videoRef.current && custom.detail !== videoRef.current) {
        videoRef.current.pause();
      }
    };
    window.addEventListener("portfolio:play-video", onOtherPlay);
    return () => window.removeEventListener("portfolio:play-video", onOtherPlay);
  }, []);

  if (showreel.isPlaceholder) {
    return null;
  }

  function toggleSound() {
    const next = !soundOn;
    setSoundOn(next);
    if (videoRef.current) {
      videoRef.current.muted = !next;
      if (next) {
        window.dispatchEvent(
          new CustomEvent("portfolio:play-video", { detail: videoRef.current })
        );
        videoRef.current.play().catch(() => {});
      }
    }
  }

  return (
    <section ref={sectionRef} className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">
          Showreel
        </h2>
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={soundOn}
          className="cursor-pointer rounded-full border border-black/20 bg-white px-4 py-1.5 text-xs font-semibold text-[#141414] transition-colors hover:bg-[#FFE14D]"
        >
          {soundOn ? "Sound: On" : "Sound: Off"}
        </button>
      </div>

      <div
        ref={frameRef}
        className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/15 bg-[#111114]"
      >
        {showreel.isPlaceholder ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
            <span className="rounded-full bg-[#FFE14D] px-3 py-1 text-xs font-bold text-black">
              SHOWREEL
            </span>
            <p className="font-display text-xl sm:text-2xl font-bold">
              {showreel.title}
            </p>
            <p className="text-xs sm:text-sm opacity-65">
              Drop compressed MP4/WebM + poster into <code>/public/design/</code>{" "}
              ({showreel.videoUrl})
            </p>
          </div>
        ) : (
          <video
            ref={videoRef}
            src={showreel.videoUrl}
            poster={showreel.posterUrl}
            muted={!soundOn}
            loop
            playsInline
            preload="none"
            autoPlay
            onPlay={() =>
              window.dispatchEvent(
                new CustomEvent("portfolio:play-video", {
                  detail: videoRef.current,
                })
              )
            }
            className="h-full w-full object-cover"
          />
        )}
      </div>
    </section>
  );
}
