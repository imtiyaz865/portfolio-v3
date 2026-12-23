"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type StageId = "idea" | "ai" | "frontend" | "creative" | "backend" | "ship";

interface StageTech {
  name: string;
  icon?: string;
  invertInDark?: boolean;
}

interface PipelineStage {
  id: StageId;
  label: string;
  codeLine: string;
  techs: StageTech[];
}

const STAGES: PipelineStage[] = [
  {
    id: "idea",
    label: "Idea",
    codeLine: '  idea: "real problems & user needs",',
    techs: [{ name: "Problem → Spec" }],
  },
  {
    id: "ai",
    label: "AI",
    codeLine: '  ai: ["Claude Code", "Generative AI"],',
    techs: [
      { name: "Claude Code", icon: "/icons/stack/claude-ai.svg" },
      {
        name: "Generative AI",
        icon: "/icons/stack/openai.svg",
        invertInDark: true,
      },
    ],
  },
  {
    id: "frontend",
    label: "Frontend",
    codeLine:
      '  frontend: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS"],',
    techs: [
      { name: "React", icon: "/icons/stack/reactjs.svg" },
      { name: "Next.js", icon: "/icons/stack/nextjs.svg", invertInDark: true },
      { name: "TypeScript", icon: "/icons/stack/typescript.svg" },
      { name: "JavaScript", icon: "/icons/stack/javascript.svg" },
      { name: "Tailwind CSS", icon: "/icons/stack/tailwind.svg" },
    ],
  },
  {
    id: "creative",
    label: "Creative",
    codeLine: '  creative: ["Three.js", "GSAP"],',
    techs: [
      {
        name: "Three.js",
        icon: "/icons/stack/threedotjs.svg",
        invertInDark: true,
      },
      { name: "GSAP", icon: "/icons/stack/gsap.svg" },
    ],
  },
  {
    id: "backend",
    label: "Backend",
    codeLine: '  backend: ["Node.js", "Express.js", "MongoDB"],',
    techs: [
      { name: "Node.js", icon: "/icons/stack/nodejs.svg" },
      {
        name: "Express.js",
        icon: "/icons/stack/express.svg",
        invertInDark: true,
      },
      { name: "MongoDB", icon: "/icons/stack/mongodb.svg" },
    ],
  },
  {
    id: "ship",
    label: "Ship",
    codeLine: '  ship: ["Docker", "Git", "GitHub", "Postman"],',
    techs: [
      { name: "Docker", icon: "/icons/stack/docker.svg", invertInDark: true },
      { name: "Git", icon: "/icons/stack/git.svg" },
      { name: "GitHub", icon: "/icons/stack/github.svg", invertInDark: true },
      { name: "Postman", icon: "/icons/stack/postman.svg" },
    ],
  },
];

// Workflow edges (workflow order, not invented dependencies)
const EDGES: Array<{ id: string; from: StageId; to: StageId; d: string }> = [
  { id: "e-idea-ai", from: "idea", to: "ai", d: "M 130 70 L 220 70" },
  { id: "e-ai-fe", from: "ai", to: "frontend", d: "M 340 100 L 420 100" },
  { id: "e-fe-cr", from: "frontend", to: "creative", d: "M 495 140 L 495 210" },
  { id: "e-fe-be", from: "frontend", to: "backend", d: "M 570 100 L 620 100" },
  { id: "e-be-ship", from: "backend", to: "ship", d: "M 695 140 L 695 210" },
];

export function StackSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeStage, setActiveStage] = useState<StageId>("ai");
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const currentStage =
    STAGES.find((s) => s.id === activeStage) ?? STAGES[1];

  return (
    <section
      ref={sectionRef}
      id="stack"
      aria-labelledby="stack-heading"
      className="scroll-mt-14 border-b border-[var(--repo-line)] py-10 md:py-20"
    >
      <p className="dev-repo-code text-[13px] text-[var(--repo-teal)]">
        stack.ts
      </p>
      <h2
        id="stack-heading"
        className="dev-repo-display mt-3 text-[32px] font-bold leading-[1.08] text-[var(--repo-text)] md:text-[clamp(1.75rem,3vw,2.5rem)]"
      >
        AI in the loop. Developer in charge.
      </h2>

      {/* Desktop Split View: agent.config.ts left, workflow pipeline graph right */}
      <div className="mt-8 hidden gap-6 md:grid md:grid-cols-12">
        {/* Left: agent.config.ts */}
        <div className="overflow-hidden rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-panel)] md:col-span-5">
          <div className="dev-repo-code border-b border-[var(--repo-line)] bg-[var(--repo-panel-alt)] px-4 py-2.5 text-[13px] text-[var(--repo-text)]">
            agent.config.ts
          </div>
          <div className="dev-repo-code bg-[var(--repo-bg)] py-3 text-[13px] leading-[1.95]">
            <p className="px-4 text-[var(--repo-muted)]">
              <span style={{ color: "var(--repo-cobalt)" }}>export const</span>{" "}
              agent = {"{"}
            </p>
            {STAGES.map((stage) => {
              const isSelected = activeStage === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onMouseEnter={() => setActiveStage(stage.id)}
                  onFocus={() => setActiveStage(stage.id)}
                  onClick={() => setActiveStage(stage.id)}
                  className="block w-full cursor-pointer whitespace-pre-wrap break-words px-4 py-1 text-left transition-colors"
                  style={{
                    backgroundColor: isSelected
                      ? "var(--repo-cobalt-soft)"
                      : "transparent",
                    color: isSelected
                      ? "var(--repo-text)"
                      : "var(--repo-muted)",
                    borderLeft: isSelected
                      ? "2px solid var(--repo-cobalt)"
                      : "2px solid transparent",
                  }}
                >
                  {stage.codeLine}
                </button>
              );
            })}
            <p className="px-4 text-[var(--repo-muted)]">{"};"}</p>
          </div>
        </div>

        {/* Right: Real Workflow Pipeline Graph (AI largest & central) */}
        <div className="flex flex-col justify-between rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-panel)] p-5 md:col-span-7">
          <svg
            viewBox="0 0 800 300"
            className="h-auto w-full"
            role="img"
            aria-label="AI-first engineering workflow pipeline"
          >
            {/* Workflow edges with travelling pulses when in view */}
            {EDGES.map((edge) => {
              const active =
                edge.from === activeStage || edge.to === activeStage;
              return (
                <g key={edge.id}>
                  <path
                    id={edge.id}
                    d={edge.d}
                    fill="none"
                    stroke={
                      active ? "var(--repo-cobalt)" : "var(--repo-line)"
                    }
                    strokeWidth={active ? 2.5 : 1.5}
                  />
                  {inView && (
                    <circle r="3.5" fill="var(--repo-teal)">
                      <animateMotion
                        dur="2.4s"
                        repeatCount="indefinite"
                        path={edge.d}
                      />
                    </circle>
                  )}
                </g>
              );
            })}

            {/* Idea */}
            <g
              transform="translate(20, 42)"
              tabIndex={0}
              role="button"
              aria-label="Idea stage"
              onMouseEnter={() => setActiveStage("idea")}
              onFocus={() => setActiveStage("idea")}
              onClick={() => setActiveStage("idea")}
              className="cursor-pointer outline-none"
            >
              <rect
                width="110"
                height="56"
                rx="4"
                fill="var(--repo-bg)"
                stroke={
                  activeStage === "idea"
                    ? "var(--repo-cobalt)"
                    : "var(--repo-line)"
                }
                strokeWidth={activeStage === "idea" ? 2 : 1}
              />
              <text
                x="55"
                y="33"
                textAnchor="middle"
                fill="var(--repo-text)"
                fontSize="14"
                fontFamily="var(--font-repo-code)"
                fontWeight="600"
              >
                Idea
              </text>
            </g>

            {/* AI (largest, central node) */}
            <g
              transform="translate(220, 32)"
              tabIndex={0}
              role="button"
              aria-label="AI stage: Claude Code and Generative AI"
              onMouseEnter={() => setActiveStage("ai")}
              onFocus={() => setActiveStage("ai")}
              onClick={() => setActiveStage("ai")}
              className="cursor-pointer outline-none"
            >
              <rect
                width="120"
                height="120"
                rx="4"
                fill="var(--repo-bg)"
                stroke={
                  activeStage === "ai"
                    ? "var(--repo-teal)"
                    : "var(--repo-cobalt)"
                }
                strokeWidth={activeStage === "ai" ? 2.5 : 1.5}
              />
              <text
                x="60"
                y="54"
                textAnchor="middle"
                fill="var(--repo-teal)"
                fontSize="18"
                fontFamily="var(--font-repo-display)"
                fontWeight="700"
              >
                AI
              </text>
              <text
                x="60"
                y="78"
                textAnchor="middle"
                fill="var(--repo-muted)"
                fontSize="11"
                fontFamily="var(--font-repo-code)"
              >
                Claude Code
              </text>
              <text
                x="60"
                y="95"
                textAnchor="middle"
                fill="var(--repo-muted)"
                fontSize="11"
                fontFamily="var(--font-repo-code)"
              >
                Gen AI
              </text>
            </g>

            {/* Frontend */}
            <g
              transform="translate(420, 56)"
              tabIndex={0}
              role="button"
              aria-label="Frontend stage"
              onMouseEnter={() => setActiveStage("frontend")}
              onFocus={() => setActiveStage("frontend")}
              onClick={() => setActiveStage("frontend")}
              className="cursor-pointer outline-none"
            >
              <rect
                width="150"
                height="84"
                rx="4"
                fill="var(--repo-bg)"
                stroke={
                  activeStage === "frontend"
                    ? "var(--repo-cobalt)"
                    : "var(--repo-line)"
                }
                strokeWidth={activeStage === "frontend" ? 2 : 1}
              />
              <text
                x="75"
                y="34"
                textAnchor="middle"
                fill="var(--repo-text)"
                fontSize="14"
                fontFamily="var(--font-repo-code)"
                fontWeight="600"
              >
                Frontend
              </text>
              <text
                x="75"
                y="56"
                textAnchor="middle"
                fill="var(--repo-muted)"
                fontSize="11"
                fontFamily="var(--font-repo-code)"
              >
                5 tools
              </text>
            </g>

            {/* Creative (hangs off Frontend) */}
            <g
              transform="translate(420, 210)"
              tabIndex={0}
              role="button"
              aria-label="Creative stage: Three.js and GSAP"
              onMouseEnter={() => setActiveStage("creative")}
              onFocus={() => setActiveStage("creative")}
              onClick={() => setActiveStage("creative")}
              className="cursor-pointer outline-none"
            >
              <rect
                width="150"
                height="72"
                rx="4"
                fill="var(--repo-bg)"
                stroke={
                  activeStage === "creative"
                    ? "var(--repo-cobalt)"
                    : "var(--repo-line)"
                }
                strokeWidth={activeStage === "creative" ? 2 : 1}
              />
              <text
                x="75"
                y="32"
                textAnchor="middle"
                fill="var(--repo-text)"
                fontSize="13"
                fontFamily="var(--font-repo-code)"
                fontWeight="600"
              >
                Creative
              </text>
              <text
                x="75"
                y="52"
                textAnchor="middle"
                fill="var(--repo-muted)"
                fontSize="11"
                fontFamily="var(--font-repo-code)"
              >
                Three.js · GSAP
              </text>
            </g>

            {/* Backend */}
            <g
              transform="translate(620, 56)"
              tabIndex={0}
              role="button"
              aria-label="Backend stage"
              onMouseEnter={() => setActiveStage("backend")}
              onFocus={() => setActiveStage("backend")}
              onClick={() => setActiveStage("backend")}
              className="cursor-pointer outline-none"
            >
              <rect
                width="150"
                height="84"
                rx="4"
                fill="var(--repo-bg)"
                stroke={
                  activeStage === "backend"
                    ? "var(--repo-cobalt)"
                    : "var(--repo-line)"
                }
                strokeWidth={activeStage === "backend" ? 2 : 1}
              />
              <text
                x="75"
                y="34"
                textAnchor="middle"
                fill="var(--repo-text)"
                fontSize="14"
                fontFamily="var(--font-repo-code)"
                fontWeight="600"
              >
                Backend
              </text>
              <text
                x="75"
                y="56"
                textAnchor="middle"
                fill="var(--repo-muted)"
                fontSize="11"
                fontFamily="var(--font-repo-code)"
              >
                Node · Express · Mongo
              </text>
            </g>

            {/* Ship */}
            <g
              transform="translate(620, 210)"
              tabIndex={0}
              role="button"
              aria-label="Ship stage: Docker, Git, GitHub, Postman"
              onMouseEnter={() => setActiveStage("ship")}
              onFocus={() => setActiveStage("ship")}
              onClick={() => setActiveStage("ship")}
              className="cursor-pointer outline-none"
            >
              <rect
                width="150"
                height="72"
                rx="4"
                fill="var(--repo-bg)"
                stroke={
                  activeStage === "ship"
                    ? "var(--repo-teal)"
                    : "var(--repo-line)"
                }
                strokeWidth={activeStage === "ship" ? 2 : 1}
              />
              <text
                x="75"
                y="32"
                textAnchor="middle"
                fill="var(--repo-text)"
                fontSize="13"
                fontFamily="var(--font-repo-code)"
                fontWeight="600"
              >
                Ship
              </text>
              <text
                x="75"
                y="52"
                textAnchor="middle"
                fill="var(--repo-muted)"
                fontSize="11"
                fontFamily="var(--font-repo-code)"
              >
                Docker · Git · Postman
              </text>
            </g>
          </svg>

          {/* Active stage tech chips */}
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--repo-line)] pt-4">
            <span className="dev-repo-code mr-1 text-[13px] text-[var(--repo-muted)]">
              {currentStage.label}:
            </span>
            {currentStage.techs.map((tech) => (
              <span
                key={tech.name}
                className="dev-repo-code inline-flex items-center gap-2 rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-bg)] px-2.5 py-1 text-[13px] text-[var(--repo-text)]"
              >
                {tech.icon && (
                  <Image
                    src={tech.icon}
                    alt=""
                    width={16}
                    height={16}
                    unoptimized
                    className={`h-4 w-4 object-contain ${
                      tech.invertInDark ? "repo-icon-invert" : ""
                    }`}
                  />
                )}
                <span>{tech.name}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile: Compact vertical pipeline with icon chips per stage */}
      <ol className="mt-6 space-y-2.5 md:hidden">
        {STAGES.map((stage) => (
          <li
            key={stage.id}
            className="rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-panel)] p-3"
          >
            <p className="dev-repo-code mb-2 text-[13px] font-semibold text-[var(--repo-text)]">
              {stage.label}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {stage.techs.map((tech) => (
                <span
                  key={tech.name}
                  className="dev-repo-code inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-bg)] px-2 py-1 text-[13px] text-[var(--repo-text)]"
                >
                  {tech.icon && (
                    <Image
                      src={tech.icon}
                      alt=""
                      width={14}
                      height={14}
                      unoptimized
                      className={`h-3.5 w-3.5 object-contain ${
                        tech.invertInDark ? "repo-icon-invert" : ""
                      }`}
                    />
                  )}
                  <span>{tech.name}</span>
                </span>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
