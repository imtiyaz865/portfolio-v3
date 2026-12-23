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

export interface DevTech {
  name: string;
  icon: string;
  descriptor: string;
  detail: string;
  invertInDark?: boolean;
}

export interface DevStackCategory {
  id: string;
  index: string;
  label: string;
  description: string;
  items: DevTech[];
}

export interface RepoFileMeta {
  id: string;
  name: string;
  badge: string;
  accent: "cobalt" | "teal" | "amber";
  startLine: number;
  label: string;
}

export interface StackEdge {
  from: string;
  to: string;
}

export const REPO_FILES: RepoFileMeta[] = [
  { id: "hero", name: "hero.tsx", badge: "TSX", accent: "cobalt", startLine: 1, label: "Live sandbox" },
  { id: "stack", name: "stack.ts", badge: "TS", accent: "teal", startLine: 48, label: "AI-first pipeline" },
  { id: "journey", name: "journey.log", badge: "LOG", accent: "cobalt", startLine: 112, label: "Git history" },
  { id: "certs", name: "certs.test", badge: "TEST", accent: "teal", startLine: 176, label: "8 passed, 1 exp" },
  { id: "contact", name: "contact.sh", badge: "SH", accent: "amber", startLine: 240, label: "Shell & links" },
];

export const DEV_CONTENT = {
  headline: "Self-taught. Shipping anyway.",
  eyebrow: "World 01 — Development",
  scrollStatement:
    "No bootcamp, no degree — just nights, weekends, and shipping real products with React, TypeScript, Node.js, Three.js, and generative AI.",
  hero: {
    filePath: "~/portfolio/dev.tsx",
    status: "Building",
    supporting:
      "Self-taught developer building real-world digital products across frontend and full-stack. I learn by shipping — experimenting with new tools, refining the craft, and turning ideas into working software.",
    meta: [
      { label: "Focus", value: "Frontend + Full-stack" },
      { label: "Core", value: "React / Next.js / Node.js" },
      { label: "Based", value: "Hyderabad, India" },
    ],
  },
  intro: {
    eyebrow: "01 / Manifesto",
    statement:
      "No bootcamp. No degree. Just nights, weekends, and a habit of shipping.",
    body: "I started by learning through curiosity, building real products, experimenting with modern technologies, and continuously refining my craft.",
    notes: [
      { key: "self_taught", value: "true" },
      { key: "shipping", value: "true" },
      { key: "still_learning", value: "true" },
    ],
    principles: [
      {
        index: "01",
        tag: "// learn",
        title: "Curiosity over curriculum",
        copy: "Every project starts with a real problem to solve, not a syllabus to finish.",
      },
      {
        index: "02",
        tag: "// build",
        title: "Code with design taste",
        copy: "Typography, motion, and spacing are treated as part of the engineering — not polish added last.",
      },
      {
        index: "03",
        tag: "// ship",
        title: "Momentum beats perfection",
        copy: "Put working software in front of people, measure what matters, and keep refining.",
      },
    ],
  },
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
  stackCategories: [
    {
      id: "frontend",
      index: "01",
      label: "Frontend",
      description: "Interfaces, interaction, and the browser.",
      items: [
        {
          name: "React",
          icon: "/icons/stack/reactjs.svg",
          descriptor: "UI library",
          detail: "Component architecture, hooks & interactive state.",
        },
        {
          name: "Next.js",
          icon: "/icons/stack/nextjs.svg",
          descriptor: "App Router",
          detail: "Server components, routing, SEO & production builds.",
          invertInDark: true,
        },
        {
          name: "TypeScript",
          icon: "/icons/stack/typescript.svg",
          descriptor: "Type-safe JS",
          detail: "Strict types, predictable APIs & safer refactors.",
        },
        {
          name: "JavaScript",
          icon: "/icons/stack/javascript.svg",
          descriptor: "Web language",
          detail: "ESNext fundamentals, async flows & DOM control.",
        },
        {
          name: "Tailwind CSS",
          icon: "/icons/stack/tailwind.svg",
          descriptor: "Utility-first CSS",
          detail: "Token-driven themes, fluid layouts & responsive UI.",
        },
      ],
    },
    {
      id: "backend",
      index: "02",
      label: "Backend",
      description: "APIs, data, and the MERN stack.",
      items: [
        {
          name: "Node.js",
          icon: "/icons/stack/nodejs.svg",
          descriptor: "Runtime",
          detail: "Server-side JavaScript, tooling & REST APIs.",
        },
        {
          name: "Express.js",
          icon: "/icons/stack/express.svg",
          descriptor: "Node.js framework",
          detail: "Middleware pipelines, routing & HTTP services.",
          invertInDark: true,
        },
        {
          name: "MongoDB",
          icon: "/icons/stack/mongodb.svg",
          descriptor: "Document database",
          detail: "Schema modeling, queries & MERN persistence.",
        },
      ],
    },
    {
      id: "tools",
      index: "03",
      label: "Tools & Infrastructure",
      description: "Version control, containers, and API testing.",
      items: [
        {
          name: "Git",
          icon: "/icons/stack/git.svg",
          descriptor: "Version control",
          detail: "Branching workflows, history & clean commits.",
        },
        {
          name: "GitHub",
          icon: "/icons/stack/github.svg",
          descriptor: "Code & collaboration",
          detail: "Repositories, reviews & collaborative shipping.",
          invertInDark: true,
        },
        {
          name: "Docker",
          icon: "/icons/stack/docker.svg",
          descriptor: "Containers",
          detail: "Reproducible dev environments & containerized builds.",
          invertInDark: true,
        },
        {
          name: "Postman",
          icon: "/icons/stack/postman.svg",
          descriptor: "API testing",
          detail: "Request debugging, collections & endpoint checks.",
        },
      ],
    },
    {
      id: "creative",
      index: "04",
      label: "Creative Development",
      description: "Spatial interfaces and motion on the web.",
      items: [
        {
          name: "Three.js",
          icon: "/icons/stack/threedotjs.svg",
          descriptor: "3D on the web",
          detail: "WebGL scenes, shaders & interactive spatial views.",
          invertInDark: true,
        },
        {
          name: "GSAP",
          icon: "/icons/stack/gsap.svg",
          descriptor: "Motion & timelines",
          detail: "ScrollTrigger choreography, timelines & micro-motion.",
        },
      ],
    },
    {
      id: "ai",
      index: "05",
      label: "AI Development",
      description: "Generative workflows and AI-assisted building.",
      items: [
        {
          name: "Generative AI",
          icon: "/icons/stack/openai.svg",
          descriptor: "LLM workflows",
          detail: "Prompt engineering, API integration & rapid prototyping.",
          invertInDark: true,
        },
        {
          name: "Claude Code",
          icon: "/icons/stack/claude-ai.svg",
          descriptor: "AI pair programming",
          detail: "Agentic coding, debugging & architecture iteration.",
        },
      ],
    },
  ] satisfies DevStackCategory[],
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
