"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { PROFILE } from "@/content";

type EditorTab = "hero.tsx" | "stack.ts" | "ship.log";
type BottomTab = "terminal" | "agent";
type InspectKey = "name" | "role" | "location" | "path" | "stack" | "status" | "actions" | null;

const STACK_ITEMS = [
  { name: "React", icon: "/icons/stack/reactjs.svg" },
  { name: "Next.js", icon: "/icons/stack/nextjs.svg", invertInDark: true },
  { name: "TypeScript", icon: "/icons/stack/typescript.svg" },
  { name: "Node.js", icon: "/icons/stack/nodejs.svg" },
  { name: "MongoDB", icon: "/icons/stack/mongodb.svg" },
  { name: "Three.js", icon: "/icons/stack/threedotjs.svg", invertInDark: true },
  { name: "GSAP", icon: "/icons/stack/gsap.svg" },
  { name: "Docker", icon: "/icons/stack/docker.svg", invertInDark: true },
  { name: "Claude Code", icon: "/icons/stack/claude-ai.svg" },
];

const BOOT_LOGS = [
  "$ tsc --noEmit && next build",
  "info  - compiling hero.tsx...",
  "info  - linking stack icons (9 SVGs)...",
  "✓ Compiled cleanly in 184ms",
  "✓ Preview ready at localhost:3000",
];

const DEFAULT_NAME = PROFILE.name;
const DEFAULT_ROLE = "Full-stack Developer";
const DEFAULT_STATUS = "shipping";

const STACK_TS_LINES = [
  "export const stack = {",
  '  ai: ["Claude Code", "Generative AI"],',
  '  frontend: ["React", "Next.js", "TS"],',
  '  creative: ["Three.js", "GSAP"],',
  '  backend: ["Node.js", "Express", "Mongo"],',
  '  ship: ["Docker", "Git", "Postman"],',
  "};",
];

const SHIP_LOG_LINES = [
  "$ whoami",
  "imtiyaz — self-taught developer",
  "$ cat principles.txt",
  "- Curiosity first",
  "- Design is engineering",
  "- Ship, then sharpen",
  "✓ ready to ship",
];

interface DesktopHeroWorkbenchProps {
  onCopyEmail: () => void;
  emailCopied: boolean;
  onBuddyReact?: (kind: "run" | "success" | "copy" | "type") => void;
}

export function DesktopHeroWorkbench({
  onCopyEmail,
  emailCopied,
  onBuddyReact,
}: DesktopHeroWorkbenchProps) {
  const workbenchRef = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState<EditorTab>("hero.tsx");
  const [bottomTab, setBottomTab] = useState<BottomTab>("terminal");

  // Editable plain-text strings (never evaluated)
  const [name, setName] = useState<string>(DEFAULT_NAME);
  const [role, setRole] = useState(DEFAULT_ROLE);
  const [status, setStatus] = useState(DEFAULT_STATUS);

  const [inspectKey, setInspectKey] = useState<InspectKey>(null);
  const [activeLine, setActiveLine] = useState<number>(3);
  const [wireframe, setWireframe] = useState(false);
  const [logs, setLogs] = useState<string[]>(BOOT_LOGS);
  const [bootDone, setBootDone] = useState(false);

  // One fast boot sequence (< 2s), skippable by any click/key, off under reduced motion
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      const raf = requestAnimationFrame(() => {
        setLogs(BOOT_LOGS);
        setBootDone(true);
      });
      return () => cancelAnimationFrame(raf);
    }

    const timers: number[] = [];
    const skip = () => {
      timers.forEach((t) => window.clearTimeout(t));
      setLogs(BOOT_LOGS);
      setBootDone(true);
    };

    const initRaf = requestAnimationFrame(() => setLogs([BOOT_LOGS[0]]));
    BOOT_LOGS.slice(1).forEach((line, idx) => {
      const t = window.setTimeout(() => {
        setLogs((prev) => (prev.length >= BOOT_LOGS.length ? prev : [...prev, line]));
        if (idx === BOOT_LOGS.length - 2) setBootDone(true);
      }, 280 * (idx + 1));
      timers.push(t);
    });

    window.addEventListener("pointerdown", skip, { once: true });
    window.addEventListener("keydown", skip, { once: true });
    return () => {
      cancelAnimationFrame(initRaf);
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
    };
  }, []);

  function handleRun() {
    setBottomTab("terminal");
    onBuddyReact?.("run");

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      setLogs(BOOT_LOGS);
      setWireframe(false);
      onBuddyReact?.("success");
      return;
    }

    setWireframe(true);
    setLogs(["$ next build --turbo", "info  - rebuilding preview..."]);
    window.setTimeout(() => {
      setLogs([
        "$ next build --turbo",
        "info  - rebuilding preview...",
        `✓ Rendered "${name || DEFAULT_NAME}"`,
        "✓ Ready at localhost:3000",
      ]);
      setWireframe(false);
      onBuddyReact?.("success");
    }, 520);
  }

  function handleReset() {
    setName(DEFAULT_NAME);
    setRole(DEFAULT_ROLE);
    setStatus(DEFAULT_STATUS);
    setInspectKey(null);
  }

  const isDirty =
    name !== DEFAULT_NAME || role !== DEFAULT_ROLE || status !== DEFAULT_STATUS;

  const inspectRing = (key: InspectKey) =>
    inspectKey === key
      ? "outline-2 outline-dashed outline-[var(--repo-cobalt)] outline-offset-4 rounded-[4px]"
      : "";

  const displayLines =
    activeTab === "stack.ts" ? STACK_TS_LINES : SHIP_LOG_LINES;

  return (
    <div
      ref={workbenchRef}
      className={`relative hidden h-[calc(100svh-3rem)] min-h-[640px] w-full border-b border-[var(--repo-line)] bg-[var(--repo-bg)] lg:flex transition-opacity duration-300 ${
        bootDone ? "opacity-100" : "opacity-95"
      }`}
    >
      {/* LEFT 45%: Code Editor + Terminal / Agent */}
      <div className="flex h-full w-[45%] min-w-0 flex-col border-r border-[var(--repo-line)]">
        {/* Editor Tab Bar */}
        <div className="flex h-11 shrink-0 items-center justify-between border-b border-[var(--repo-line)] bg-[var(--repo-panel)] px-2">
          <div role="tablist" aria-label="Editor files" className="flex h-full items-center gap-0.5">
            {(["hero.tsx", "stack.ts", "ship.log"] as EditorTab[]).map((tab) => {
              const selected = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab)}
                  className={`dev-repo-code h-full cursor-pointer border-b-2 px-3 text-[13px] transition-colors ${
                    selected
                      ? "border-[var(--repo-cobalt)] bg-[var(--repo-bg)] font-medium text-[var(--repo-text)]"
                      : "border-transparent text-[var(--repo-muted)] hover:text-[var(--repo-text)]"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 pr-1">
            {isDirty && (
              <button
                type="button"
                onClick={handleReset}
                className="dev-repo-code cursor-pointer rounded-[4px] border border-[var(--repo-line)] px-2 py-1 text-[13px] text-[var(--repo-muted)] hover:text-[var(--repo-text)]"
              >
                reset
              </button>
            )}
            <button
              type="button"
              onClick={handleRun}
              className="dev-repo-code cursor-pointer rounded-[4px] border border-[var(--repo-cobalt)] bg-[var(--repo-cobalt)] px-3 py-1 text-[13px] font-semibold text-[var(--repo-cobalt-ink)] hover:opacity-90"
            >
              ▶ Run
            </button>
          </div>
        </div>

        {/* Editor Body + Minimap */}
        <div className="relative flex min-h-0 flex-1 overflow-hidden bg-[var(--repo-bg)]">
          <div className="dev-repo-code flex-1 overflow-auto px-4 py-5 text-[16px] leading-[1.7] text-[var(--repo-text)]">
            {activeTab === "hero.tsx" ? (
              <div className="space-y-0.5">
                {/* Line 1 */}
                <div
                  className={`flex gap-4 rounded-[2px] px-1 ${activeLine === 1 ? "bg-[var(--repo-cobalt-soft)]" : ""}`}
                  onMouseEnter={() => {
                    setActiveLine(1);
                    setInspectKey(null);
                  }}
                >
                  <span className="w-6 shrink-0 select-none text-right text-[var(--repo-muted)] opacity-50">1</span>
                  <span className="whitespace-pre">
                    <span style={{ color: "var(--repo-cobalt)" }}>export const</span> hero = {"{"}
                  </span>
                </div>

                {/* Line 2: Editable name */}
                <div
                  className={`flex gap-4 rounded-[2px] px-1 ${activeLine === 2 || inspectKey === "name" ? "bg-[var(--repo-cobalt-soft)]" : ""}`}
                  onMouseEnter={() => {
                    setActiveLine(2);
                    setInspectKey("name");
                  }}
                  onMouseLeave={() => setInspectKey(null)}
                >
                  <span className="w-6 shrink-0 select-none text-right text-[var(--repo-muted)] opacity-50">2</span>
                  <label className="flex min-w-0 flex-1 items-center gap-1 whitespace-pre">
                    <span className="sr-only">Edit name</span>
                    <span>{"  name: "}</span>
                    <span style={{ color: "var(--repo-teal)" }}>&quot;</span>
                    <input
                      type="text"
                      size={Math.max(4, name.length)}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        onBuddyReact?.("type");
                      }}
                      onFocus={() => {
                        setActiveLine(2);
                        setInspectKey("name");
                      }}
                      aria-label="Developer name"
                      className="w-auto bg-transparent text-[var(--repo-teal)] focus:outline-none"
                    />
                    <span style={{ color: "var(--repo-teal)" }}>&quot;</span>
                    <span>,</span>
                  </label>
                </div>

                {/* Line 3: Editable role */}
                <div
                  className={`flex gap-4 rounded-[2px] px-1 ${activeLine === 3 || inspectKey === "role" ? "bg-[var(--repo-cobalt-soft)]" : ""}`}
                  onMouseEnter={() => {
                    setActiveLine(3);
                    setInspectKey("role");
                  }}
                  onMouseLeave={() => setInspectKey(null)}
                >
                  <span className="w-6 shrink-0 select-none text-right text-[var(--repo-muted)] opacity-50">3</span>
                  <label className="flex min-w-0 flex-1 items-center gap-1 whitespace-pre">
                    <span className="sr-only">Edit role</span>
                    <span>{"  role: "}</span>
                    <span style={{ color: "var(--repo-teal)" }}>&quot;</span>
                    <input
                      type="text"
                      size={Math.max(4, role.length)}
                      value={role}
                      onChange={(e) => {
                        setRole(e.target.value);
                        onBuddyReact?.("type");
                      }}
                      onFocus={() => {
                        setActiveLine(3);
                        setInspectKey("role");
                      }}
                      aria-label="Developer role"
                      className="w-auto bg-transparent text-[var(--repo-teal)] focus:outline-none"
                    />
                    <span style={{ color: "var(--repo-teal)" }}>&quot;</span>
                    <span>,</span>
                  </label>
                </div>

                {/* Line 4: Location */}
                <div
                  className={`flex gap-4 rounded-[2px] px-1 ${activeLine === 4 || inspectKey === "location" ? "bg-[var(--repo-cobalt-soft)]" : ""}`}
                  onMouseEnter={() => {
                    setActiveLine(4);
                    setInspectKey("location");
                  }}
                  onMouseLeave={() => setInspectKey(null)}
                >
                  <span className="w-6 shrink-0 select-none text-right text-[var(--repo-muted)] opacity-50">4</span>
                  <span className="whitespace-pre">
                    {"  location: "}
                    <span style={{ color: "var(--repo-teal)" }}>&quot;{PROFILE.location}&quot;</span>,
                  </span>
                </div>

                {/* Line 5: Path */}
                <div
                  className={`flex gap-4 rounded-[2px] px-1 ${activeLine === 5 || inspectKey === "path" ? "bg-[var(--repo-cobalt-soft)]" : ""}`}
                  onMouseEnter={() => {
                    setActiveLine(5);
                    setInspectKey("path");
                  }}
                  onMouseLeave={() => setInspectKey(null)}
                >
                  <span className="w-6 shrink-0 select-none text-right text-[var(--repo-muted)] opacity-50">5</span>
                  <span className="whitespace-pre">
                    {"  path: "}
                    <span style={{ color: "var(--repo-teal)" }}>&quot;self-taught&quot;</span>,
                  </span>
                </div>

                {/* Line 6: Stack */}
                <div
                  className={`flex gap-4 rounded-[2px] px-1 ${activeLine === 6 || inspectKey === "stack" ? "bg-[var(--repo-cobalt-soft)]" : ""}`}
                  onMouseEnter={() => {
                    setActiveLine(6);
                    setInspectKey("stack");
                  }}
                  onMouseLeave={() => setInspectKey(null)}
                >
                  <span className="w-6 shrink-0 select-none text-right text-[var(--repo-muted)] opacity-50">6</span>
                  <span className="whitespace-pre">
                    {"  stack: "}
                    <span style={{ color: "var(--repo-amber)" }}>
                      [&quot;React&quot;, &quot;Next.js&quot;, &quot;TS&quot;, &quot;Node.js&quot;]
                    </span>
                    ,
                  </span>
                </div>

                {/* Line 7: Editable status */}
                <div
                  className={`flex gap-4 rounded-[2px] px-1 ${activeLine === 7 || inspectKey === "status" ? "bg-[var(--repo-cobalt-soft)]" : ""}`}
                  onMouseEnter={() => {
                    setActiveLine(7);
                    setInspectKey("status");
                  }}
                  onMouseLeave={() => setInspectKey(null)}
                >
                  <span className="w-6 shrink-0 select-none text-right text-[var(--repo-muted)] opacity-50">7</span>
                  <label className="flex min-w-0 flex-1 items-center gap-1 whitespace-pre">
                    <span className="sr-only">Edit status</span>
                    <span>{"  status: "}</span>
                    <span style={{ color: "var(--repo-teal)" }}>&quot;</span>
                    <input
                      type="text"
                      size={Math.max(4, status.length)}
                      value={status}
                      onChange={(e) => {
                        setStatus(e.target.value);
                        onBuddyReact?.("type");
                      }}
                      onFocus={() => {
                        setActiveLine(7);
                        setInspectKey("status");
                      }}
                      aria-label="Status text"
                      className="w-auto bg-transparent text-[var(--repo-teal)] focus:outline-none"
                    />
                    <span style={{ color: "var(--repo-teal)" }}>&quot;</span>
                    <span>,</span>
                  </label>
                </div>

                {/* Line 8 */}
                <div
                  className={`flex gap-4 rounded-[2px] px-1 ${activeLine === 8 || inspectKey === "actions" ? "bg-[var(--repo-cobalt-soft)]" : ""}`}
                  onMouseEnter={() => {
                    setActiveLine(8);
                    setInspectKey("actions");
                  }}
                  onMouseLeave={() => setInspectKey(null)}
                >
                  <span className="w-6 shrink-0 select-none text-right text-[var(--repo-muted)] opacity-50">8</span>
                  <span className="whitespace-pre">
                    {"};"}
                    <span className="repo-caret" aria-hidden="true" />
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-0.5">
                {displayLines.map((line, i) => (
                  <div key={i} className="flex gap-4 px-1">
                    <span className="w-6 shrink-0 select-none text-right text-[var(--repo-muted)] opacity-50">
                      {i + 1}
                    </span>
                    <span className="whitespace-pre">{line}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Minimap strip on right edge of editor */}
          <div
            aria-hidden="true"
            className="hidden w-12 shrink-0 flex-col gap-1.5 border-l border-[var(--repo-line)] bg-[var(--repo-panel-alt)] px-2 py-5 xl:flex"
          >
            {[72, 85, 64, 90, 58, 95, 68, 30, 52, 76, 40].map((w, idx) => (
              <span
                key={idx}
                className="block h-1 rounded-full"
                style={{
                  width: `${w}%`,
                  backgroundColor:
                    idx + 1 === activeLine
                      ? "var(--repo-cobalt)"
                      : "var(--repo-line)",
                }}
              />
            ))}
          </div>
        </div>

        {/* Bottom: Terminal / Agent Tabs */}
        <div className="flex h-[186px] shrink-0 flex-col border-t border-[var(--repo-line)] bg-[var(--repo-panel)]">
          <div
            role="tablist"
            aria-label="Console tabs"
            className="flex h-9 shrink-0 items-center gap-1 border-b border-[var(--repo-line)] bg-[var(--repo-panel-alt)] px-3"
          >
            <button
              type="button"
              role="tab"
              aria-selected={bottomTab === "terminal"}
              onClick={() => setBottomTab("terminal")}
              className={`dev-repo-code h-full cursor-pointer border-b-2 px-2.5 text-[13px] ${
                bottomTab === "terminal"
                  ? "border-[var(--repo-teal)] text-[var(--repo-text)]"
                  : "border-transparent text-[var(--repo-muted)] hover:text-[var(--repo-text)]"
              }`}
            >
              terminal
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={bottomTab === "agent"}
              onClick={() => setBottomTab("agent")}
              className={`dev-repo-code inline-flex h-full cursor-pointer items-center gap-1.5 border-b-2 px-2.5 text-[13px] ${
                bottomTab === "agent"
                  ? "border-[var(--repo-amber)] text-[var(--repo-text)]"
                  : "border-transparent text-[var(--repo-muted)] hover:text-[var(--repo-text)]"
              }`}
            >
              <span>agent</span>
              <span
                className="rounded-[2px] px-1 text-[11px] uppercase"
                style={{
                  backgroundColor: "var(--repo-amber-soft)",
                  color: "var(--repo-amber)",
                }}
              >
                demo
              </span>
            </button>
          </div>

          <div className="dev-repo-code flex-1 overflow-y-auto bg-[var(--repo-bg)] px-4 py-3 text-[13px] leading-[1.65]">
            {bottomTab === "terminal" ? (
              logs.map((line, i) => (
                <p
                  key={i}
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
              ))
            ) : (
              <div className="space-y-1">
                <p style={{ color: "var(--repo-amber)" }}>
                  claude (demo) &gt; add GSAP to hero
                </p>
                <p style={{ color: "var(--repo-red)" }}>
                  - const hero = staticLayout;
                </p>
                <p style={{ color: "var(--repo-teal)" }}>
                  + const hero = gsap.timeline({"{ paused: false }"});
                </p>
                <p style={{ color: "var(--repo-muted)" }}>
                  ✓ done — animated transform &amp; opacity only
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT 55%: Live Preview (visible from first load) */}
      <div className="flex h-full w-[55%] min-w-0 flex-col bg-[var(--repo-bg)]">
        {/* Preview Chrome Bar */}
        <div className="flex h-11 shrink-0 items-center justify-between border-b border-[var(--repo-line)] bg-[var(--repo-panel)] px-4">
          <div className="dev-repo-code flex items-center gap-3 text-[13px]">
            <span className="font-medium text-[var(--repo-text)]">preview</span>
            <span className="rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-bg)] px-2.5 py-0.5 text-[var(--repo-muted)]">
              localhost:3000
            </span>
          </div>
          <span
            className="dev-repo-code text-[13px]"
            style={{ color: wireframe ? "var(--repo-amber)" : "var(--repo-teal)" }}
          >
            {wireframe ? "wireframe" : "● live"}
          </span>
        </div>

        {/* Live Preview Stage with faint dot grid */}
        <div
          className={`flex flex-1 flex-col justify-center px-10 py-8 xl:px-14 transition-opacity duration-200 ${
            wireframe ? "opacity-55 grayscale" : "opacity-100"
          }`}
          style={{
            backgroundImage:
              "radial-gradient(var(--repo-line) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        >
          {/* Status chip */}
          <div
            onMouseEnter={() => {
              setInspectKey("status");
              setActiveLine(7);
            }}
            onMouseLeave={() => setInspectKey(null)}
            className={`mb-5 inline-flex w-fit items-center gap-2 rounded-[4px] border px-3 py-1 transition-all ${inspectRing("status")} ${
              wireframe ? "border-dashed border-[var(--repo-muted)]" : "border-[var(--repo-line)] bg-[var(--repo-panel)]"
            }`}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: "var(--repo-teal)" }}
              aria-hidden="true"
            />
            <span className="dev-repo-code text-[13px] text-[var(--repo-text)]">
              {status || DEFAULT_STATUS}
            </span>
          </div>

          {/* HUGE Display Name */}
          <h2
            onMouseEnter={() => {
              setInspectKey("name");
              setActiveLine(2);
            }}
            onMouseLeave={() => setInspectKey(null)}
            className={`dev-repo-display w-full break-words text-[clamp(2.5rem,4.6vw,4.6rem)] font-bold uppercase leading-[0.95] text-[var(--repo-text)] transition-all ${inspectRing("name")}`}
          >
            {name || DEFAULT_NAME}
          </h2>

          {/* Role + Location + Self-taught */}
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            <span
              onMouseEnter={() => {
                setInspectKey("role");
                setActiveLine(3);
              }}
              onMouseLeave={() => setInspectKey(null)}
              className={`dev-repo-body text-[20px] font-medium text-[var(--repo-text)] ${inspectRing("role")}`}
            >
              {role || DEFAULT_ROLE}
            </span>
            <span className="text-[var(--repo-line)]" aria-hidden="true">·</span>
            <span
              onMouseEnter={() => {
                setInspectKey("location");
                setActiveLine(4);
              }}
              onMouseLeave={() => setInspectKey(null)}
              className={`dev-repo-code text-[14px] text-[var(--repo-muted)] ${inspectRing("location")}`}
            >
              {PROFILE.location}
            </span>
            <span className="text-[var(--repo-line)]" aria-hidden="true">·</span>
            <span
              onMouseEnter={() => {
                setInspectKey("path");
                setActiveLine(5);
              }}
              onMouseLeave={() => setInspectKey(null)}
              className={`dev-repo-code text-[14px] text-[var(--repo-amber)] ${inspectRing("path")}`}
            >
              self-taught
            </span>
          </div>

          {/* Stack chips with real SVG logos */}
          <div
            onMouseEnter={() => {
              setInspectKey("stack");
              setActiveLine(6);
            }}
            onMouseLeave={() => setInspectKey(null)}
            className={`mt-8 flex flex-wrap gap-2 ${inspectRing("stack")}`}
          >
            {STACK_ITEMS.map((item) => (
              <span
                key={item.name}
                className={`dev-repo-code inline-flex items-center gap-2 rounded-[4px] border px-3 py-1.5 text-[13px] text-[var(--repo-text)] ${
                  wireframe
                    ? "border-dashed border-[var(--repo-muted)] bg-transparent"
                    : "border-[var(--repo-line)] bg-[var(--repo-panel)]"
                }`}
              >
                <Image
                  src={item.icon}
                  alt=""
                  width={16}
                  height={16}
                  unoptimized
                  className={`h-4 w-4 object-contain ${
                    item.invertInDark ? "repo-icon-invert" : ""
                  }`}
                />
                <span>{item.name}</span>
              </span>
            ))}
          </div>

          {/* Two primary actions */}
          <div
            onMouseEnter={() => {
              setInspectKey("actions");
              setActiveLine(8);
            }}
            onMouseLeave={() => setInspectKey(null)}
            className={`mt-9 flex w-fit flex-wrap items-center gap-3 ${inspectRing("actions")}`}
          >
            <button
              type="button"
              onClick={() => {
                onCopyEmail();
                onBuddyReact?.("copy");
              }}
              className="dev-repo-code cursor-pointer rounded-[4px] border border-[var(--repo-cobalt)] bg-[var(--repo-cobalt)] px-5 py-2.5 text-[14px] font-semibold text-[var(--repo-cobalt-ink)] hover:opacity-90"
            >
              {emailCopied ? "Email copied ✓" : "Copy email"}
            </button>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="dev-repo-code rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-panel)] px-5 py-2.5 text-[14px] font-medium text-[var(--repo-text)] hover:border-[var(--repo-teal)]"
            >
              LinkedIn ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
