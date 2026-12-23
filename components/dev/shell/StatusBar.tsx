"use client";

import { useEffect, useState } from "react";
import type { RepoFileMeta } from "@/content/dev";

interface StatusBarProps {
  activeFile: RepoFileMeta;
  lineNumber: number;
  columnNumber: number;
}

function getHyderabadTime(): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
}

export function StatusBar({
  activeFile,
  lineNumber,
  columnNumber,
}: StatusBarProps) {
  const [hydTime, setHydTime] = useState("--:--");

  useEffect(() => {
    const sync = () => setHydTime(getHyderabadTime());
    const raf = requestAnimationFrame(sync);
    const id = setInterval(sync, 30000);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(id);
    };
  }, []);

  return (
    <footer
      aria-label="Workspace status bar"
      className="dev-repo-code fixed inset-x-0 bottom-0 z-40 hidden h-8 items-center justify-between border-t border-[var(--repo-line)] bg-[var(--repo-panel)] px-3 text-[13px] text-[var(--repo-muted)] md:flex sm:px-4"
    >
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <span className="inline-flex shrink-0 items-center gap-1.5 text-[var(--repo-cobalt)]">
          <svg
            width="13"
            height="13"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="4" cy="3.5" r="1.75" stroke="currentColor" strokeWidth="1.4" />
            <circle cx="12" cy="3.5" r="1.75" stroke="currentColor" strokeWidth="1.4" />
            <circle cx="4" cy="12.5" r="1.75" stroke="currentColor" strokeWidth="1.4" />
            <path d="M4 5.25v5.5M12 5.25c0 3-8 2-8 5.5" stroke="currentColor" strokeWidth="1.4" />
          </svg>
          <span>main</span>
        </span>

        <span
          className="hidden h-3 w-px bg-[var(--repo-line)] sm:inline-block"
          aria-hidden="true"
        />

        <span className="truncate text-[var(--repo-text)]">
          {activeFile.name}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-3 sm:gap-4">
        <span className="tabular-nums">
          Ln {lineNumber}, Col {columnNumber}
        </span>
        <span
          className="hidden h-3 w-px bg-[var(--repo-line)] sm:inline-block"
          aria-hidden="true"
        />
        <span className="hidden tabular-nums sm:inline">
          HYD {hydTime} IST
        </span>
      </div>
    </footer>
  );
}
