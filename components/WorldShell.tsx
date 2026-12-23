"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type MouseEvent,
} from "react";
import { WORLDS, getWorldFromPathname, type WorldId } from "@/lib/config";
import { gsap } from "@/lib/gsap";

interface WorldTransitionContextValue {
  navigateWithFolder: (
    e: MouseEvent<HTMLAnchorElement>,
    worldId: WorldId | "about",
    href: string,
    isExternal: boolean
  ) => void;
}

const WorldTransitionContext = createContext<WorldTransitionContextValue>({
  navigateWithFolder: () => {},
});

export function useWorldTransition() {
  return useContext(WorldTransitionContext);
}

export function WorldShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const worldId = getWorldFromPathname(pathname);
  const sweepRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.dataset.world = worldId;
  }, [worldId]);

  // Wipe away folder accent curtain on destination arrival (~0.36s)
  useEffect(() => {
    const accent = sessionStorage.getItem("imtiyaz_wipe_accent");
    if (!accent || !sweepRef.current) return;
    sessionStorage.removeItem("imtiyaz_wipe_accent");

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      gsap.set(sweepRef.current, { display: "none" });
      return;
    }

    const el = sweepRef.current;
    gsap.set(el, {
      display: "flex",
      backgroundColor: accent,
      yPercent: 0,
      opacity: 1,
    });

    gsap.to(el, {
      yPercent: -100,
      duration: 0.38,
      ease: "power3.inOut",
      onComplete: () => {
        gsap.set(el, { display: "none", yPercent: 0 });
      },
    });
  }, [pathname]);

  const navigateWithFolder = useCallback(
    (
      e: MouseEvent<HTMLAnchorElement>,
      targetWorldId: WorldId | "about",
      href: string,
      isExternal: boolean
    ) => {
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        e.button !== 0
      ) {
        return;
      }

      const isSameRoute =
        !isExternal &&
        ((targetWorldId === "about" && pathname === "/about") ||
          (targetWorldId !== "about" &&
            pathname !== "/about" &&
            targetWorldId === worldId));
      if (isSameRoute) {
        return;
      }

      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (prefersReduced || !sweepRef.current) return;

      e.preventDefault();
      const accent =
        targetWorldId === "about"
          ? WORLDS.home.colors.accents[0]
          : WORLDS[targetWorldId].colors.accents[0];
      sessionStorage.setItem("imtiyaz_wipe_accent", accent);

      const el = sweepRef.current;
      gsap.set(el, {
        display: "flex",
        backgroundColor: accent,
        yPercent: 100,
        opacity: 1,
      });

      // Sweep up (~0.38s), navigate, then destination wipes out (~0.38s) -> ~0.76s total
      gsap.to(el, {
        yPercent: 0,
        duration: 0.38,
        ease: "power3.inOut",
        onComplete: () => {
          if (isExternal) {
            window.location.assign(href);
          } else {
            router.push(href);
          }
        },
      });
    },
    [pathname, router, worldId]
  );

  return (
    <WorldTransitionContext.Provider value={{ navigateWithFolder }}>
      <div
        data-world={worldId}
        className={`${pathname === "/" ? "min-h-dvh" : "min-h-screen"} overflow-x-clip ${
          pathname.startsWith("/dev")
            ? "bg-[#0F1724] text-[#E6EDF7]"
            : "bg-[var(--bg)] text-[var(--text)] transition-colors duration-250"
        }`}
      >
        {/* Folder-shaped sweep curtain */}
        <div
          ref={sweepRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[95] hidden items-start justify-center"
        >
          {/* Folder tab silhouette along the top edge */}
          <div className="h-6 w-44 -mt-5 rounded-t-2xl bg-inherit" />
        </div>
        {pathname.startsWith("/dev") ? (
          <div className="min-h-screen">{children}</div>
        ) : (
          <main className="pt-20">{children}</main>
        )}
      </div>
    </WorldTransitionContext.Provider>
  );
}
