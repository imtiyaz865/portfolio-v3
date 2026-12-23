"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PROFILE } from "@/content";

interface TerminalEntry {
  cmd: string;
  output: string;
  tone?: "default" | "success" | "warn";
}

export function ContactSection({
  homeHref,
  onCopyEmail,
  emailCopied,
}: {
  homeHref: string;
  onCopyEmail: () => void;
  emailCopied: boolean;
}) {
  const [input, setInput] = useState("");
  const logRef = useRef<HTMLDivElement>(null);
  const [history, setHistory] = useState<TerminalEntry[]>([
    {
      cmd: "help",
      output: "Commands: help, email, linkedin, resume, clear",
    },
  ]);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [history]);

  function runCommand(raw: string) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === "clear") {
      setHistory([]);
      return;
    }

    if (cmd === "help") {
      setHistory((prev) => [
        ...prev,
        {
          cmd,
          output: "Commands: help, email, linkedin, resume, clear",
        },
      ]);
      return;
    }

    if (cmd === "email") {
      onCopyEmail();
      setHistory((prev) => [
        ...prev,
        {
          cmd,
          output: `${PROFILE.email} (copied)`,
          tone: "success",
        },
      ]);
      return;
    }

    if (cmd === "linkedin") {
      setHistory((prev) => [
        ...prev,
        {
          cmd,
          output: `${PROFILE.linkedin} — opening`,
          tone: "success",
        },
      ]);
      window.open(PROFILE.linkedin, "_blank", "noopener,noreferrer");
      return;
    }

    if (cmd === "resume") {
      setHistory((prev) => [
        ...prev,
        {
          cmd,
          output: "resume: no PDF file in repository.",
          tone: "warn",
        },
      ]);
      return;
    }

    setHistory((prev) => [
      ...prev,
      {
        cmd,
        output: `command not found: ${cmd}`,
        tone: "warn",
      },
    ]);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    runCommand(input);
    setInput("");
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-14 py-10 pb-16 md:py-20 md:pb-24"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-8">
        <div className="flex flex-col gap-6 lg:col-span-6">
          <div>
            <p className="dev-repo-code text-[13px] text-[var(--repo-amber)]">
              contact.sh
            </p>
            <h2
              id="contact-heading"
              className="dev-repo-display mt-3 text-[32px] font-bold leading-[1.04] text-[var(--repo-text)] md:text-[clamp(2rem,3.6vw,3rem)]"
            >
              Got a hard problem?
              <br />
              <span style={{ color: "var(--repo-cobalt)" }}>
                Let&apos;s build it.
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onCopyEmail}
              className="dev-repo-code min-h-[44px] cursor-pointer rounded-[4px] border border-[var(--repo-cobalt)] bg-[var(--repo-cobalt)] px-4 py-2.5 text-[13px] font-semibold text-[var(--repo-cobalt-ink)] hover:opacity-90 active:scale-[0.98]"
            >
              {emailCopied ? "Email copied ✓" : "Copy email"}
            </button>
            <a
              href={`mailto:${PROFILE.email}`}
              className="dev-repo-code inline-flex min-h-[44px] items-center rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-panel)] px-4 py-2.5 text-[13px] font-medium text-[var(--repo-text)] hover:border-[var(--repo-cobalt)]"
            >
              Send email
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="dev-repo-code inline-flex min-h-[44px] items-center rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-panel)] px-4 py-2.5 text-[13px] font-medium text-[var(--repo-text)] hover:border-[var(--repo-teal)]"
            >
              Open LinkedIn ↗
            </a>
          </div>
        </div>

        {/* Interactive Terminal (desktop only, compact height fitting content) */}
        <div className="hidden overflow-hidden rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-panel)] md:block lg:col-span-6">
          <div className="dev-repo-code flex items-center justify-between border-b border-[var(--repo-line)] bg-[var(--repo-panel-alt)] px-4 py-2 text-[13px]">
            <span className="text-[var(--repo-text)]">bash — contact.sh</span>
          </div>

          <div
            ref={logRef}
            className="dev-repo-code max-h-[200px] space-y-2.5 overflow-y-auto bg-[var(--repo-bg)] p-4 text-[13px] leading-[1.55]"
            aria-live="polite"
          >
            {history.map((entry, idx) => (
              <div key={idx} className="space-y-0.5">
                <p className="text-[var(--repo-text)]">
                  <span style={{ color: "var(--repo-cobalt)" }}>$ </span>
                  {entry.cmd}
                </p>
                <p
                  className="pl-4"
                  style={{
                    color:
                      entry.tone === "success"
                        ? "var(--repo-teal)"
                        : entry.tone === "warn"
                          ? "var(--repo-amber)"
                          : "var(--repo-muted)",
                  }}
                >
                  {entry.output}
                </p>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSubmit}
            className="dev-repo-code flex items-center gap-2 border-t border-[var(--repo-line)] bg-[var(--repo-panel-alt)] px-4 py-2.5 text-[13px]"
          >
            <label htmlFor="contact-shell-input" className="sr-only">
              Run terminal command
            </label>
            <span style={{ color: "var(--repo-cobalt)" }} aria-hidden="true">
              $
            </span>
            <input
              id="contact-shell-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="help, email, linkedin, resume, clear"
              autoComplete="off"
              className="w-full bg-transparent text-[13px] text-[var(--repo-text)] placeholder:text-[var(--repo-muted)] focus:outline-none"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-bg)] px-2.5 py-1 text-[13px] text-[var(--repo-text)] hover:border-[var(--repo-cobalt)]"
            >
              Run
            </button>
          </form>
        </div>
      </div>

      {/* Repo footer line */}
      <div className="dev-repo-code mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--repo-line)] pt-5 text-[13px] text-[var(--repo-muted)] md:mt-14">
        <span>© 2026 {PROFILE.name} · {PROFILE.location}</span>
        <Link href={homeHref} className="hover:text-[var(--repo-text)]">
          ← Back to Home
        </Link>
      </div>
    </section>
  );
}
