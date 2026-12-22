"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { getWorldFromPathname } from "@/lib/config";
import { gsap } from "@/lib/gsap";

export function WorldShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const worldId = getWorldFromPathname(pathname);
  const wipeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.dataset.world = worldId;
  }, [worldId]);

  // Wipe away folder accent curtain on destination arrival (~0.34s)
  useEffect(() => {
    const accent = sessionStorage.getItem("imtiyaz_wipe_accent");
    if (!accent || !wipeRef.current) return;
    sessionStorage.removeItem("imtiyaz_wipe_accent");

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const el = wipeRef.current;
    gsap.set(el, {
      display: "block",
      backgroundColor: accent,
      scaleY: 1,
      transformOrigin: "50% 0%",
    });

    gsap.to(el, {
      scaleY: 0,
      duration: 0.34,
      ease: "power3.inOut",
      onComplete: () => {
        gsap.set(el, { display: "none" });
      },
    });
  }, [pathname]);

  return (
    <div
      data-world={worldId}
      className="min-h-screen overflow-x-clip bg-[var(--bg)] text-[var(--text)] transition-colors duration-250"
    >
      <div
        ref={wipeRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[90] hidden"
      />
      <main className="pt-20">{children}</main>
    </div>
  );
}
