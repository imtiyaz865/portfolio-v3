export interface DevProject {
  id: string;
  title: string;
  problem: string;
  role: string;
  stack: string[];
  liveUrl: string;
  screenshot: string;
  isPlaceholder: boolean;
}

export const DEV_CONTENT = {
  headline: "Self-taught. Shipping anyway.",
  eyebrow: "World 01 — Development",
  scrollStatement:
    "No bootcamp, no degree — just nights, weekends, and shipping real products with React, TypeScript, Node.js, Three.js, and generative AI.",
  stack: [
    "React",
    "TypeScript",
    "Next.js",
    "Node.js",
    "MERN",
    "Three.js",
    "Docker",
    "Generative AI",
    "Claude Code",
  ],
  projects: [
    {
      id: "project-1",
      title: "[PLACEHOLDER: Project 1 Name]",
      problem: "[PLACEHOLDER: Problem it solves]",
      role: "[PLACEHOLDER: My role]",
      stack: ["[PLACEHOLDER: Stack]"],
      liveUrl: "[PLACEHOLDER: Live link]",
      screenshot: "[PLACEHOLDER: Screenshot file]",
      isPlaceholder: true,
    },
    {
      id: "project-2",
      title: "[PLACEHOLDER: Project 2 Name]",
      problem: "[PLACEHOLDER: Problem it solves]",
      role: "[PLACEHOLDER: My role]",
      stack: ["[PLACEHOLDER: Stack]"],
      liveUrl: "[PLACEHOLDER: Live link]",
      screenshot: "[PLACEHOLDER: Screenshot file]",
      isPlaceholder: true,
    },
    {
      id: "project-3",
      title: "[PLACEHOLDER: Project 3 Name]",
      problem: "[PLACEHOLDER: Problem it solves]",
      role: "[PLACEHOLDER: My role]",
      stack: ["[PLACEHOLDER: Stack]"],
      liveUrl: "[PLACEHOLDER: Live link]",
      screenshot: "[PLACEHOLDER: Screenshot file]",
      isPlaceholder: true,
    },
  ] satisfies DevProject[],
} as const;
