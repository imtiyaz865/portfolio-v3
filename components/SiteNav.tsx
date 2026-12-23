"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import {
  WORLDS,
  getAboutHref,
  getWorldFromPathname,
  getWorldHref,
} from "@/lib/config";
import { gsap, MOTION } from "@/lib/gsap";
import { useTheme } from "@/components/ThemeProvider";
import { useWorldTransition } from "@/components/WorldShell";

export function SiteNav() {
  const pathname = usePathname();
  const activeWorld = getWorldFromPathname(pathname);
  const isAbout = pathname.startsWith("/about");
  const activeKey: "home" | "about" | null = isAbout
    ? "about"
    : pathname === "/"
      ? "home"
      : null;

  const worldTheme = WORLDS[activeWorld];
  const { theme, toggleTheme } = useTheme();
  const { navigateWithFolder } = useWorldTransition();

  const pillRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Record<"home" | "about", HTMLAnchorElement | null>>({
    home: null,
    about: null,
  });
  const hostname = useSyncExternalStore(
    () => () => {},
    () => window.location.hostname,
    () => ""
  );

  useEffect(() => {
    const updateIndicator = () => {
      const indicator = indicatorRef.current;
      const pill = pillRef.current;
      if (!indicator || !pill) return;

      if (!activeKey) {
        gsap.set(indicator, { opacity: 0 });
        return;
      }

      const activeEl = itemRefs.current[activeKey];
      if (!activeEl) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      const pillRect = pill.getBoundingClientRect();
      const elRect = activeEl.getBoundingClientRect();
      const targetX = elRect.left - pillRect.left;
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
  }, [activeKey]);

  function handleCircularThemeToggle() {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const btn = toggleBtnRef.current;
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };

    if (prefersReduced || !btn || !doc.startViewTransition) {
      toggleTheme();
      return;
    }

    const rect = btn.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = doc.startViewTransition(() => {
      toggleTheme();
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 420,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {});
  }

  const homeHref = getWorldHref("home", hostname);
  const aboutHref = getAboutHref(hostname);
  const homeExternal = homeHref.startsWith("http");
  const aboutExternal = aboutHref.startsWith("http");

  const activePillBg = worldTheme.colors.accents[0];
  const activePillText = activeWorld === "dev" ? "#FFFFFF" : "#141414";

  if (pathname.startsWith("/dev")) {
    return null;
  }

  const linkClass =
    "relative z-10 inline-flex min-h-[44px] sm:min-h-0 items-center rounded-full px-4 py-2 sm:px-6 sm:py-2 text-sm font-semibold whitespace-nowrap transition-colors duration-200 active:scale-95";

  return (
    <header className="pointer-events-none fixed top-0 inset-x-0 z-50 mx-auto flex max-w-[1600px] items-center justify-center gap-2 px-[clamp(16px,4vw,72px)] py-3 sm:py-4">
      {/* Center: Home + About Pill & Theme Toggle */}
      <div className="pointer-events-auto flex items-center gap-2">
        <nav aria-label="Primary navigation">
          <div
            ref={pillRef}
            className="relative flex items-center gap-1 rounded-full p-1 sm:p-1.5 backdrop-blur-md shadow-sm border border-[var(--border)] bg-[var(--surface-nav)] text-[var(--text)]"
          >
            <span
              ref={indicatorRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-1 sm:top-1.5 left-0 h-[calc(100%-0.5rem)] sm:h-[calc(100%-0.75rem)] rounded-full opacity-0"
              style={{ backgroundColor: activePillBg }}
            />

            {homeExternal ? (
              <a
                ref={(el) => {
                  itemRefs.current.home = el;
                }}
                href={homeHref}
                aria-current={activeKey === "home" ? "page" : undefined}
                onClick={(e) => navigateWithFolder(e, "home", homeHref, true)}
                className={linkClass}
                style={
                  activeKey === "home" ? { color: activePillText } : undefined
                }
              >
                Home
              </a>
            ) : (
              <Link
                ref={(el) => {
                  itemRefs.current.home = el;
                }}
                href={homeHref}
                aria-current={activeKey === "home" ? "page" : undefined}
                onClick={(e) => navigateWithFolder(e, "home", homeHref, false)}
                className={linkClass}
                style={
                  activeKey === "home" ? { color: activePillText } : undefined
                }
              >
                Home
              </Link>
            )}

            {aboutExternal ? (
              <a
                ref={(el) => {
                  itemRefs.current.about = el;
                }}
                href={aboutHref}
                aria-current={activeKey === "about" ? "page" : undefined}
                onClick={(e) =>
                  navigateWithFolder(e, "about", aboutHref, true)
                }
                className={linkClass}
                style={
                  activeKey === "about" ? { color: activePillText } : undefined
                }
              >
                About
              </a>
            ) : (
              <Link
                ref={(el) => {
                  itemRefs.current.about = el;
                }}
                href={aboutHref}
                aria-current={activeKey === "about" ? "page" : undefined}
                onClick={(e) =>
                  navigateWithFolder(e, "about", aboutHref, false)
                }
                className={linkClass}
                style={
                  activeKey === "about" ? { color: activePillText } : undefined
                }
              >
                About
              </Link>
            )}
          </div>
        </nav>

        {/* Separate Theme Toggle Button */}
        <button
          ref={toggleBtnRef}
          type="button"
          onClick={handleCircularThemeToggle}
          aria-label={
            theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
          }
          title={theme === "dark" ? "Light mode" : "Dark mode"}
          className="relative flex h-11 w-11 sm:h-10 sm:w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-nav)] backdrop-blur-md text-[var(--text)] shadow-sm transition-transform active:scale-90 overflow-hidden"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={`absolute transition-all duration-300 ${
              theme === "dark"
                ? "rotate-0 scale-100 opacity-100"
                : "-rotate-90 scale-0 opacity-0"
            }`}
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={`absolute transition-all duration-300 ${
              theme === "light"
                ? "rotate-0 scale-100 opacity-100"
                : "rotate-90 scale-0 opacity-0"
            }`}
          >
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        </button>
      </div>
    </header>
  );
}
