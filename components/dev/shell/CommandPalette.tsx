"use client";

import { useEffect, useRef, useState } from "react";
import { PROFILE } from "@/content";
import type { RepoFileMeta } from "@/content/dev";

interface CommandItem {
  id: string;
  label: string;
  hint: string;
  group: "Sections" | "Actions";
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  files: RepoFileMeta[];
  onJump: (id: string) => void;
  onCopyEmail: () => void;
}

export function CommandPalette({
  open,
  onClose,
  files,
  onJump,
  onCopyEmail,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items: CommandItem[] = [
    ...files.map((f) => ({
      id: `jump-${f.id}`,
      label: `Go to ${f.name}`,
      hint: f.label,
      group: "Sections" as const,
      run: () => {
        onJump(f.id);
        onClose();
      },
    })),
    {
      id: "action-copy-email",
      label: "Copy email address",
      hint: PROFILE.email,
      group: "Actions",
      run: () => {
        onCopyEmail();
        onClose();
      },
    },
    {
      id: "action-linkedin",
      label: "Open LinkedIn profile",
      hint: PROFILE.linkedinLabel,
      group: "Actions",
      run: () => {
        window.open(PROFILE.linkedin, "_blank", "noopener,noreferrer");
        onClose();
      },
    },
  ];

  const q = query.trim().toLowerCase();
  const filtered = q
    ? items.filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.hint.toLowerCase().includes(q)
      )
    : items;

  const clampedIndex =
    filtered.length > 0 ? Math.min(selectedIndex, filtered.length - 1) : 0;

  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(raf);
  }, [open]);

  if (!open) return null;

  function handleClose() {
    setQuery("");
    setSelectedIndex(0);
    onClose();
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault();
      handleClose();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filtered.length > 0 ? (prev + 1) % filtered.length : 0
      );
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filtered.length > 0
          ? (prev - 1 + filtered.length) % filtered.length
          : 0
      );
      return;
    }
    if (e.key === "Enter" && filtered[clampedIndex]) {
      e.preventDefault();
      filtered[clampedIndex].run();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[14vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onKeyDown={handleKeyDown}
    >
      <button
        type="button"
        aria-label="Close command palette"
        onClick={handleClose}
        className="absolute inset-0 cursor-pointer bg-black/60"
      />

      <div className="relative w-full max-w-xl overflow-hidden rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-panel)]">
        <div className="flex items-center gap-3 border-b border-[var(--repo-line)] px-4 py-3">
          <span
            aria-hidden="true"
            className="dev-repo-code text-[14px] text-[var(--repo-cobalt)]"
          >
            &gt;
          </span>
          <input
            ref={inputRef}
            id="command-palette-search"
            name="command-palette-search"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Jump to file or run a command..."
            aria-label="Search commands"
            className="dev-repo-code w-full bg-transparent text-[14px] text-[var(--repo-text)] placeholder:text-[var(--repo-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleClose}
            className="dev-repo-code cursor-pointer rounded-[4px] border border-[var(--repo-line)] px-2 py-0.5 text-[13px] text-[var(--repo-muted)] hover:text-[var(--repo-text)]"
          >
            Esc
          </button>
        </div>

        <ul className="max-h-[55vh] overflow-y-auto p-2" role="listbox">
          {filtered.length === 0 ? (
            <li className="dev-repo-code px-3 py-6 text-center text-[13px] text-[var(--repo-muted)]">
              No matching commands.
            </li>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === clampedIndex;
              return (
                <li key={item.id} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={item.run}
                    className={`flex w-full cursor-pointer items-center justify-between gap-4 rounded-[4px] border px-3 py-2.5 text-left transition-colors ${
                      isSelected
                        ? "border-[var(--repo-cobalt)] bg-[var(--repo-bg)] text-[var(--repo-text)]"
                        : "border-transparent text-[var(--repo-muted)] hover:text-[var(--repo-text)]"
                    }`}
                  >
                    <span className="dev-repo-code text-[13px] font-medium">
                      {item.label}
                    </span>
                    <span className="dev-repo-code truncate text-[13px] opacity-75">
                      {item.hint}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}
