"use client";

import Link from "next/link";
import type { RepoFileMeta } from "@/content/dev";

interface FileExplorerProps {
  files: RepoFileMeta[];
  activeId: string;
  onSelect: (id: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  homeHref: string;
  aboutHref: string;
}

function getAccentVar(accent: RepoFileMeta["accent"]): string {
  if (accent === "teal") return "var(--repo-teal)";
  if (accent === "amber") return "var(--repo-amber)";
  return "var(--repo-cobalt)";
}

export function FileExplorer({
  files,
  activeId,
  onSelect,
  mobileOpen,
  onCloseMobile,
  homeHref,
  aboutHref,
}: FileExplorerProps) {
  const renderList = (closeAfterClick: boolean) => (
    <ul className="space-y-1">
      {files.map((file) => {
        const isActive = activeId === file.id;
        return (
          <li key={file.id}>
            <button
              type="button"
              onClick={() => {
                onSelect(file.id);
                if (closeAfterClick) onCloseMobile();
              }}
              aria-current={isActive ? "true" : undefined}
              className={`dev-repo-code flex w-full cursor-pointer items-center justify-between gap-2 rounded-[4px] border px-2.5 py-2 text-left text-[13px] transition-colors ${
                isActive
                  ? "border-[var(--repo-line)] bg-[var(--repo-bg)] text-[var(--repo-text)]"
                  : "border-transparent text-[var(--repo-muted)] hover:bg-[var(--repo-panel-alt)] hover:text-[var(--repo-text)]"
              }`}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2 w-2 shrink-0 rounded-[2px]"
                  style={{ backgroundColor: getAccentVar(file.accent) }}
                  aria-hidden="true"
                />
                <span className="truncate">{file.name}</span>
              </span>
              <span className="shrink-0 text-[13px] opacity-65">
                {file.badge}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      {/* Desktop slim sticky rail */}
      <aside
        aria-label="Repository file explorer"
        className="hidden shrink-0 border-r border-[var(--repo-line)] bg-[var(--repo-panel)] lg:block lg:w-60"
      >
        <div className="sticky top-12 flex max-h-[calc(100vh-5rem)] flex-col overflow-y-auto p-4">
          <div className="dev-repo-code mb-3 flex items-center justify-between border-b border-[var(--repo-line)] pb-2 text-[13px] text-[var(--repo-muted)]">
            <span>EXPLORER</span>
            <span className="text-[var(--repo-teal)]">main</span>
          </div>

          <p className="dev-repo-code mb-2 px-1 text-[13px] font-medium text-[var(--repo-text)]">
            ▾ imtiyaz-dev/
          </p>

          {renderList(false)}
        </div>
      </aside>

      {/* Mobile bottom sheet */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Repository file explorer"
        >
          <button
            type="button"
            aria-label="Close file explorer"
            onClick={onCloseMobile}
            className="absolute inset-0 cursor-pointer bg-black/55"
          />
          <div className="absolute inset-x-0 bottom-0 rounded-t-[4px] border-t border-[var(--repo-line)] bg-[var(--repo-panel)] p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <div className="mb-3 flex items-center justify-between border-b border-[var(--repo-line)] pb-3">
              <span className="dev-repo-code text-[13px] font-semibold text-[var(--repo-text)]">
                EXPLORER — imtiyaz-dev/
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="dev-repo-code cursor-pointer rounded-[4px] border border-[var(--repo-line)] px-2.5 py-1 text-[13px] text-[var(--repo-muted)] hover:text-[var(--repo-text)]"
              >
                Close
              </button>
            </div>

            {renderList(true)}

            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[var(--repo-line)] pt-4 sm:hidden">
              <Link
                href={homeHref}
                onClick={onCloseMobile}
                className="dev-repo-code rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-bg)] px-3 py-2 text-center text-[13px] text-[var(--repo-text)]"
              >
                Home
              </Link>
              <Link
                href={aboutHref}
                onClick={onCloseMobile}
                className="dev-repo-code rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-bg)] px-3 py-2 text-center text-[13px] text-[var(--repo-text)]"
              >
                About
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
