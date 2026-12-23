"use client";

import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { PROFILE } from "@/content";
import { WORLDS, getWorldFromPathname } from "@/lib/config";
import { gsap } from "@/lib/gsap";
import { useMagnetic } from "@/lib/useMagnetic";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname === "/" || pathname.startsWith("/dev")) {
    return null;
  }

  return <SiteFooterInner pathname={pathname} />;
}

function SiteFooterInner({ pathname }: { pathname: string }) {
  const activeWorld = getWorldFromPathname(pathname);
  const worldTheme = WORLDS[activeWorld];

  const [copied, setCopied] = useState(false);
  const miniOrbRef = useRef<SVGSVGElement>(null);
  const copyBtnRef = useMagnetic<HTMLButtonElement>(0.25);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (!prefersReduced && miniOrbRef.current) {
        gsap.fromTo(
          miniOrbRef.current,
          { y: 0, scale: 1, rotation: 0 },
          {
            y: -14,
            scale: 1.2,
            rotation: 12,
            duration: 0.22,
            yoyo: true,
            repeat: 1,
            ease: "power2.out",
          }
        );
      }
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <footer
      id="contact"
      className="relative z-10 mt-16 border-t border-[var(--border)] bg-[var(--bg)] px-6 py-14 text-[var(--text)] sm:px-10 lg:px-16 transition-colors duration-250"
    >
      <div className="mx-auto max-w-6xl space-y-10">
        <div className="grid gap-8 md:grid-cols-2 md:items-end">
          <div className="space-y-3">
            <h2 className="type-section">Have something interesting in mind?</h2>
            <p className="type-body text-[var(--text-muted)]">
              Let&apos;s build something meaningful together. Based in{" "}
              {PROFILE.location}.
            </p>
          </div>

          <div className="flex flex-col gap-4 md:items-end">
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${PROFILE.email}`}
                data-cursor-tag="Copy"
                data-cursor-color="#FFD43B"
                className="link-underline text-base font-medium"
              >
                {PROFILE.email}
              </a>

              <button
                ref={copyBtnRef}
                type="button"
                onClick={handleCopyEmail}
                data-cursor-tag="Copy"
                data-cursor-color="#FFD43B"
                className="inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-transform active:scale-95"
                style={{
                  backgroundColor: worldTheme.colors.accents[0],
                  color: activeWorld === "dev" ? "#FFFFFF" : "#141414",
                }}
              >
                <span>{copied ? "Copied" : "Copy email"}</span>
                {/* Mini Orb celebration */}
                <svg
                  ref={miniOrbRef}
                  width="18"
                  height="18"
                  viewBox="0 0 200 200"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M40 124 C38 82, 62 56, 100 56 C138 56, 162 82, 160 124 C159 152, 146 168, 132 168 L68 168 C54 168, 41 152, 40 124 Z"
                    fill="#FFD43B"
                    stroke="#141414"
                    strokeWidth="12"
                  />
                  <circle cx="82" cy="105" r="11" fill="#141414" />
                  <circle cx="118" cy="105" r="11" fill="#141414" />
                </svg>
              </button>
            </div>

            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              LinkedIn ({PROFILE.linkedinLabel})
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-6 text-xs text-[var(--text-muted)]">
          <span>© 2026 {PROFILE.name}</span>
          <span>One person, three orbits.</span>
        </div>
      </div>
    </footer>
  );
}
