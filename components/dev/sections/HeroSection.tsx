"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { PROFILE } from "@/content";

type SandboxTab = "hero.tsx" | "stack.ts" | "ship.log";

const TAB_SOURCES: Record<SandboxTab, string> = {
  "hero.tsx": `import { developer } from "./imtiyaz";

export const profile = developer({
  name: "${PROFILE.name}",
  role: "Full-stack Developer",
  location: "${PROFILE.location}",
  path: "self-taught",
  frontend: ["React", "Next.js", "TypeScript"],
  backend: ["Node.js", "Express", "MongoDB"],
  creative: ["Three.js", "GSAP"],
  ai: ["Claude Code", "Generative AI"],
  status: "shipping",
});`,
  "stack.ts": `export const pipeline = {
  idea: "real problems, not syllabi",
  ai: ["Claude Code", "Generative AI"],
  frontend: [
    "React",
    "Next.js",
    "TypeScript",
    "JavaScript",
    "Tailwind CSS",
  ],
  creative: ["Three.js", "GSAP"],
  backend: ["Node.js", "Express.js", "MongoDB"],
  ship: ["Docker", "Git", "GitHub", "Postman"],
} as const;`,
  "ship.log": `$ whoami
imtiyaz — self-taught developer, Hyderabad

$ cat principles.txt
- Curiosity first
- Design is engineering
- Ship, then sharpen

$ npm run build
✓ Compiled successfully
✓ Ready to ship`,
};

const TABS: SandboxTab[] = ["hero.tsx", "stack.ts", "ship.log"];

function highlightLine(line: string, tab: SandboxTab): React.ReactNode {
  if (tab === "ship.log") {
    if (line.startsWith("$")) {
      return (
        <>
          <span style={{ color: "var(--repo-cobalt)" }}>$</span>
          {line.slice(1)}
        </>
      );
    }
    if (line.startsWith("✓")) {
      return <span style={{ color: "var(--repo-teal)" }}>{line}</span>;
    }
    return <span style={{ color: "var(--repo-muted)" }}>{line}</span>;
  }

  const parts = line.split(
    /(".*?"|\b(?:import|from|export|const|as|developer)\b)/g
  );
  return parts.map((part, idx) => {
    if (part.startsWith('"') && part.endsWith('"')) {
      return (
        <span key={idx} style={{ color: "var(--repo-teal)" }}>
          {part}
        </span>
      );
    }
    if (/^(import|from|export|const|as)$/.test(part)) {
      return (
        <span key={idx} style={{ color: "var(--repo-cobalt)" }}>
          {part}
        </span>
      );
    }
    if (part === "developer") {
      return (
        <span key={idx} style={{ color: "var(--repo-amber)" }}>
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

interface HeroSectionProps {
  onCopyEmail: () => void;
  emailCopied: boolean;
  onBuddyReact?: (kind: "run" | "success" | "copy") => void;
}

export function HeroSection({
  onCopyEmail,
  emailCopied,
  onBuddyReact,
}: HeroSectionProps) {
  const [activeTab, setActiveTab] = useState<SandboxTab>("hero.tsx");
  const [typedCount, setTypedCount] = useState(0);
  const [isSplit, setIsSplit] = useState(false);
  const [isCompiling, setIsCompiling] = useState(false);
  const [mobilePane, setMobilePane] = useState<"code" | "preview">("code");
  const [consoleLines, setConsoleLines] = useState<string[]>([
    "sandbox ready — click Run to compile hero.tsx",
  ]);

  const source = TAB_SOURCES[activeTab];

  // Type hero.tsx once on mount (instant under prefers-reduced-motion)
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const fullLen = TAB_SOURCES["hero.tsx"].length;
    if (prefersReduced) {
      const raf = requestAnimationFrame(() => setTypedCount(fullLen));
      return () => cancelAnimationFrame(raf);
    }

    let cursor = 0;
    const id = window.setInterval(() => {
      cursor += 8;
      if (cursor >= fullLen) {
        setTypedCount(fullLen);
        window.clearInterval(id);
      } else {
        setTypedCount(cursor);
      }
    }, 16);

    return () => window.clearInterval(id);
  }, []);

  function handleRun() {
    if (isCompiling) return;
    setTypedCount(TAB_SOURCES["hero.tsx"].length);
    setIsCompiling(true);
    setIsSplit(true);
    setMobilePane("preview");
    setConsoleLines(["$ tsc --noEmit && next build", "Compiling hero.tsx..."]);
    onBuddyReact?.("run");

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    window.setTimeout(
      () => {
        setIsCompiling(false);
        setConsoleLines([
          "$ tsc --noEmit && next build",
          "✓ Compiled hero.tsx cleanly",
          `✓ Rendered profile for ${PROFILE.name} (${PROFILE.location})`,
        ]);
        onBuddyReact?.("success");
      },
      prefersReduced ? 100 : 550
    );
  }

  function handleCopyEmail() {
    onCopyEmail();
    onBuddyReact?.("copy");
  }

  const displayedSource =
    activeTab === "hero.tsx" ? source.slice(0, typedCount) : source;
  const lines = displayedSource.split("\n");

  return (
    <section
      id="hero"
      aria-label="Interactive developer code sandbox"
      className="flex min-h-[calc(100vh-5.5rem)] items-center justify-center border-b border-[var(--repo-line)] py-8 md:py-12"
    >
      <h1 className="sr-only">Imtiyaz Alam, full-stack developer</h1>

      {/* One large centered sandbox (max 1100px, ~75vh on desktop) */}
      <div className="flex w-full max-w-[1100px] flex-col overflow-hidden rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-panel)] md:min-h-[min(75vh,680px)]">
        {/* Toolbar: Tabs left + Run & Copy email right */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--repo-line)] bg-[var(--repo-panel-alt)] px-3 py-2 md:px-4">
          <div
            role="tablist"
            aria-label="Sandbox files"
            className="flex items-center gap-1 overflow-x-auto"
          >
            {TABS.map((tab) => {
              const selected = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setActiveTab(tab);
                    if (tab !== "hero.tsx") setMobilePane("code");
                  }}
                  className={`dev-repo-code min-h-[38px] shrink-0 cursor-pointer rounded-[4px] border px-3 text-[13px] transition-colors ${
                    selected
                      ? "border-[var(--repo-line)] bg-[var(--repo-bg)] font-medium text-[var(--repo-text)]"
                      : "border-transparent text-[var(--repo-muted)] hover:text-[var(--repo-text)]"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="dev-repo-code min-h-[40px] cursor-pointer rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-bg)] px-3 text-[13px] text-[var(--repo-text)] hover:border-[var(--repo-cobalt)]"
            >
              {emailCopied ? "Copied ✓" : "Copy email"}
            </button>
            <button
              type="button"
              onClick={handleRun}
              className="dev-repo-code min-h-[40px] cursor-pointer rounded-[4px] border border-[var(--repo-cobalt)] bg-[var(--repo-cobalt)] px-4 text-[13px] font-semibold text-[var(--repo-cobalt-ink)] hover:opacity-90"
            >
              {isCompiling ? "Running..." : "▶ Run"}
            </button>
          </div>
        </div>

        {/* Mobile Code / Preview toggle */}
        <div
          role="tablist"
          aria-label="Mobile sandbox view"
          className="grid grid-cols-2 border-b border-[var(--repo-line)] bg-[var(--repo-panel-alt)] md:hidden"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobilePane === "code"}
            onClick={() => setMobilePane("code")}
            className={`dev-repo-code min-h-[44px] cursor-pointer text-[13px] ${
              mobilePane === "code"
                ? "border-b-2 border-[var(--repo-cobalt)] bg-[var(--repo-bg)] font-semibold text-[var(--repo-text)]"
                : "text-[var(--repo-muted)]"
            }`}
          >
            Code
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobilePane === "preview"}
            onClick={() => setMobilePane("preview")}
            className={`dev-repo-code min-h-[44px] cursor-pointer border-l border-[var(--repo-line)] text-[13px] ${
              mobilePane === "preview"
                ? "border-b-2 border-[var(--repo-cobalt)] bg-[var(--repo-bg)] font-semibold text-[var(--repo-text)]"
                : "text-[var(--repo-muted)]"
            }`}
          >
            Preview
          </button>
        </div>

        {/* Sandbox Main Area: splits on Run (desktop); toggles Code/Preview on mobile */}
        <div
          className={`grid flex-1 grid-cols-1 ${
            isSplit ? "md:grid-cols-2" : "md:grid-cols-1"
          }`}
        >
          {/* Code Pane */}
          <div
            className={`overflow-x-auto bg-[var(--repo-bg)] p-4 sm:p-6 ${
              mobilePane === "preview" ? "hidden md:block" : "block"
            } ${isSplit ? "md:border-r md:border-[var(--repo-line)]" : ""}`}
          >
            <pre className="dev-repo-code text-[13px] leading-[1.8] text-[var(--repo-text)] sm:text-[14px]">
              {lines.map((line, i) => (
                <div key={`${activeTab}-${i}`} className="flex gap-4">
                  <span className="w-6 shrink-0 select-none text-right text-[var(--repo-muted)] opacity-55">
                    {i + 1}
                  </span>
                  <span className="whitespace-pre-wrap break-words md:whitespace-pre">
                    {highlightLine(line, activeTab)}
                    {activeTab === "hero.tsx" &&
                      i === lines.length - 1 &&
                      typedCount < source.length && (
                        <span
                          className="ml-0.5 inline-block h-[1em] w-[7px] align-middle"
                          style={{ backgroundColor: "var(--repo-cobalt)" }}
                          aria-hidden="true"
                        />
                      )}
                  </span>
                </div>
              ))}
            </pre>
          </div>

          {/* Live Rendered Profile Preview Pane */}
          <div
            aria-live="polite"
            className={`flex flex-col justify-center bg-[var(--repo-panel)] p-6 sm:p-8 ${
              mobilePane === "preview"
                ? "block"
                : isSplit
                  ? "hidden md:flex"
                  : "hidden"
            }`}
          >
            {isCompiling ? (
              <p
                className="dev-repo-code text-[14px]"
                style={{ color: "var(--repo-amber)" }}
              >
                Compiling profile...
              </p>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center gap-4 border-b border-[var(--repo-line)] pb-5">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-bg)]">
                    <Image
                      src={PROFILE.headshotPath}
                      alt={PROFILE.name}
                      fill
                      sizes="80px"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0">
                    <p
                      className="dev-repo-code text-[13px]"
                      style={{ color: "var(--repo-teal)" }}
                    >
                      ✓ live preview
                    </p>
                    <h2 className="dev-repo-display mt-1 text-[22px] font-bold text-[var(--repo-text)]">
                      {PROFILE.name}
                    </h2>
                    <p className="dev-repo-body text-[16px] text-[var(--repo-muted)]">
                      Full-stack developer · {PROFILE.location}
                    </p>
                  </div>
                </div>

                <p className="dev-repo-body text-[17px] leading-[1.6] text-[var(--repo-text)]">
                  Self-taught engineer building full-stack products and
                  interactive web experiences. I design it, build it and ship
                  it.
                </p>

                <div className="flex flex-wrap gap-2">
                  {[
                    "Claude Code",
                    "Generative AI",
                    "React",
                    "Next.js",
                    "TypeScript",
                    "Node.js",
                    "MongoDB",
                    "Three.js",
                    "GSAP",
                    "Docker",
                  ].map((item) => (
                    <span
                      key={item}
                      className="dev-repo-code rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-bg)] px-2.5 py-1 text-[13px] text-[var(--repo-text)]"
                    >
                      {item}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="dev-repo-code inline-flex min-h-[44px] items-center rounded-[4px] border border-[var(--repo-cobalt)] bg-[var(--repo-cobalt)] px-4 text-[13px] font-semibold text-[var(--repo-cobalt-ink)]"
                  >
                    Email me
                  </a>
                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dev-repo-code inline-flex min-h-[44px] items-center rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-bg)] px-4 text-[13px] text-[var(--repo-text)]"
                  >
                    LinkedIn ↗
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Console Output Below */}
        <div
          aria-live="polite"
          className="dev-repo-code border-t border-[var(--repo-line)] bg-[var(--repo-panel-alt)] px-4 py-3 text-[13px] leading-[1.6]"
        >
          {consoleLines.map((line, idx) => (
            <p
              key={idx}
              style={{
                color: line.startsWith("✓")
                  ? "var(--repo-teal)"
                  : line.startsWith("$")
                    ? "var(--repo-cobalt)"
                    : "var(--repo-muted)",
              }}
            >
              {line}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
