"use client";

import Link from "next/link";
import type { RepoFileMeta } from "@/content/dev";

interface TopTabBarProps {
  activeFile: RepoFileMeta;
  buddyHidden: boolean;
  onToggleBuddy: () => void;
  onOpenPalette: () => void;
  onOpenMobileExplorer: () => void;
  homeHref: string;
  aboutHref: string;
}

export function TopTabBar({
  activeFile,
  buddyHidden,
  onToggleBuddy,
  onOpenPalette,
  onOpenMobileExplorer,
  homeHref,
  aboutHref,
}: TopTabBarProps) {
  const accentColor =
    activeFile.accent === "teal"
      ? "var(--repo-teal)"
      : activeFile.accent === "amber"
        ? "var(--repo-amber)"
        : "var(--repo-cobalt)";

  return (
    <header className="sticky top-0 z-40 flex h-12 items-center justify-between border-b border-[var(--repo-line)] bg-[var(--repo-panel)]">
      {/* Left: Mobile explorer button + Active File Tab */}
      <div className="flex h-full min-w-0 items-center">
        <button
          type="button"
          onClick={onOpenMobileExplorer}
          aria-label="Open file explorer"
          className="dev-repo-code flex h-full shrink-0 cursor-pointer items-center gap-2 border-r border-[var(--repo-line)] px-3 text-[13px] text-[var(--repo-muted)] hover:bg-[var(--repo-panel-alt)] hover:text-[var(--repo-text)] lg:hidden"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2 3.5h4l1.2 1.5H14v7.5H2V3.5Z"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
          <span className="sr-only sm:not-sr-only">Files</span>
        </button>

        {/* Active file tab */}
        <div
          className="dev-repo-code flex h-full min-w-0 items-center gap-2 border-r border-[var(--repo-line)] bg-[var(--repo-bg)] px-3.5 text-[13px] text-[var(--repo-text)] sm:px-4"
          style={{ borderTop: `2px solid ${accentColor}` }}
        >
          <span
            className="h-2 w-2 shrink-0 rounded-[2px]"
            style={{ backgroundColor: accentColor }}
            aria-hidden="true"
          />
          <span className="truncate font-medium">{activeFile.name}</span>
          <span className="hidden text-[var(--repo-muted)] sm:inline">
            · {activeFile.badge}
          </span>
        </div>

        {/* Route tabs: Home & About */}
        <nav
          aria-label="Portfolio navigation"
          className="hidden h-full items-center sm:flex"
        >
          <Link
            href={homeHref}
            className="dev-repo-code flex h-full items-center border-r border-[var(--repo-line)] px-4 text-[13px] text-[var(--repo-muted)] transition-colors hover:bg-[var(--repo-panel-alt)] hover:text-[var(--repo-text)]"
          >
            Home
          </Link>
          <Link
            href={aboutHref}
            className="dev-repo-code flex h-full items-center border-r border-[var(--repo-line)] px-4 text-[13px] text-[var(--repo-muted)] transition-colors hover:bg-[var(--repo-panel-alt)] hover:text-[var(--repo-text)]"
          >
            About
          </Link>
        </nav>
      </div>

      {/* Right: Hide buddy + Command Palette + Theme Toggle */}
      <div className="flex h-full shrink-0 items-center">
        <button
          type="button"
          onClick={onToggleBuddy}
          aria-pressed={buddyHidden}
          aria-label={buddyHidden ? "Show buddy" : "Hide buddy"}
          className="dev-repo-code hidden h-full cursor-pointer items-center gap-1.5 border-l border-[var(--repo-line)] px-3 text-[13px] text-[var(--repo-muted)] transition-colors hover:bg-[var(--repo-panel-alt)] hover:text-[var(--repo-text)] md:flex"
        >
          <span>{buddyHidden ? "Show buddy" : "Hide buddy"}</span>
        </button>

        <button
          type="button"
          onClick={onOpenPalette}
          aria-label="Open command palette"
          className="dev-repo-code flex h-full cursor-pointer items-center gap-2 border-l border-[var(--repo-line)] px-3 text-[13px] text-[var(--repo-muted)] transition-colors hover:bg-[var(--repo-panel-alt)] hover:text-[var(--repo-text)] sm:px-4"
        >
          <span className="hidden md:inline">Commands</span>
          <kbd className="rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-bg)] px-1.5 py-0.5 text-[13px] leading-none text-[var(--repo-text)]">
            ⌘K
          </kbd>
        </button>
      </div>
    </header>
  );
}
