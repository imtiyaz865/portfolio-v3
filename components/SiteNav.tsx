"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import {
  WORLD_LIST,
  WORLDS,
  getWorldFromPathname,
  getWorldHref,
  type WorldId,
} from "@/lib/config";
import { gsap, MOTION } from "@/lib/gsap";
import { useTheme } from "@/components/ThemeProvider";

export function SiteNav() {
  const pathname = usePathname();
  const activeWorld = getWorldFromPathname(pathname);
  const worldTheme = WORLDS[activeWorld];
  const { theme, toggleTheme } = useTheme();

  const navRef = useRef<HTMLElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const hostname = useSyncExternalStore(
    () => () => {},
    () => window.location.hostname,
    () => ""
  );

  useEffect(() => {
    const updateIndicator = () => {
      const activeEl = itemRefs.current[activeWorld];
      const indicator = indicatorRef.current;
      const nav = navRef.current;
      if (!activeEl || !indicator || !nav) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      const navRect = nav.getBoundingClientRect();
      const elRect = activeEl.getBoundingClientRect();
      const targetX = elRect.left - navRect.left;
      const targetWidth = elRect.width;

      if (prefersReducedMotion) {
        gsap.set(indicator, { x: targetX, width: targetWidth, opacity: 1 });
      } else {
        gsap.to(indicator, {
          x: targetX,
          width: targetWidth,
          opacity: 1,
          duration: MOTION.uiDuration,
          ease: MOTION.ease,
        });
      }
    };

    updateIndicator();
    window.addEventListener("resize", updateIndicator, { passive: true });
    return () => window.removeEventListener("resize", updateIndicator);
  }, [activeWorld]);

  const activePillBg = worldTheme.colors.accents[0];
  const activePillText = activeWorld === "dev" ? "#FFFFFF" : "#141414";

  return (
    <header className="fixed top-4 left-1/2 z-50 -translate-x-1/2 max-w-[calc(100vw-0.75rem)]">
      <nav
        ref={navRef}
        aria-label="Primary navigation"
        className="relative flex items-center gap-0.5 sm:gap-1 rounded-full p-1 sm:p-1.5 backdrop-blur-md shadow-sm border border-[var(--border)] bg-[var(--surface-nav)] text-[var(--text)]"
      >
        <span
          ref={indicatorRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-1 sm:top-1.5 left-0 h-[calc(100%-0.5rem)] sm:h-[calc(100%-0.75rem)] rounded-full opacity-0"
          style={{ backgroundColor: activePillBg }}
        />

        {WORLD_LIST.map((world) => {
          const isActive = world.id === activeWorld;
          const href = getWorldHref(world.id as WorldId, hostname);
          const isExternal = href.startsWith("http");

          const className =
            "relative z-10 rounded-full px-2 py-1.5 sm:px-3.5 sm:py-1.5 text-[11px] sm:text-sm font-medium whitespace-nowrap transition-colors duration-200 active:scale-95";

          const style = isActive ? { color: activePillText } : undefined;

          if (isExternal) {
            return (
              <a
                key={world.id}
                ref={(el) => {
                  itemRefs.current[world.id] = el;
                }}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={className}
                style={style}
              >
                {world.navLabel}
              </a>
            );
          }

          return (
            <Link
              key={world.id}
              ref={(el) => {
                itemRefs.current[world.id] = el;
              }}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={className}
              style={style}
            >
              {world.navLabel}
            </Link>
          );
        })}

        <a
          href="#contact"
          className="relative z-10 rounded-full px-2 py-1.5 sm:px-3.5 sm:py-1.5 text-[11px] sm:text-sm font-medium whitespace-nowrap opacity-80 hover:opacity-100 transition-opacity active:scale-95"
        >
          Contact
        </a>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
          }
          title={theme === "dark" ? "Light mode" : "Dark mode"}
          className="relative z-10 ml-0.5 flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text)] transition-transform active:scale-90"
        >
          {theme === "dark" ? (
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </svg>
          ) : (
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          )}
        </button>
      </nav>
    </header>
  );
}
