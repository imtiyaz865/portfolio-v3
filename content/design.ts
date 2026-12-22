export interface DesignWorkItem {
  id: string;
  title: string;
  category: "Video" | "Packaging" | "Brand";
  client: string;
  mediaUrl: string;
  thumbnailUrl: string;
  isPlaceholder: boolean;
}

export interface StoryStep {
  step: string;
  title: string;
  description: string;
}

export const DESIGN_CONTENT = {
  headline: "Design that moves",
  eyebrow: "World 02 — Design & Video",
  marqueeTags: ["Video editing", "Motion", "Packaging", "Branding", "Content"],
  showreel: {
    title: "[PLACEHOLDER: Showreel Video]",
    videoUrl: "[PLACEHOLDER: /media/showreel.mp4]",
    posterUrl: "[PLACEHOLDER: /media/showreel-poster.jpg]",
    isPlaceholder: true,
  },
  storySystem: {
    headline: "15+ short-form reels built on one repeatable system.",
    steps: [
      {
        step: "01",
        title: "Hook",
        description: "Stop the scroll in the first two seconds with visual tension.",
      },
      {
        step: "02",
        title: "Story",
        description: "Build momentum with honest pacing and clear context.",
      },
      {
        step: "03",
        title: "Shift",
        description: "Flip the perspective or reveal the unexpected insight.",
      },
      {
        step: "04",
        title: "Ending",
        description: "Land the takeaway cleanly so the viewer remembers it.",
      },
    ] satisfies StoryStep[],
  },
  clients: [
    "Starborn",
    "Peaches & Pastels",
    "Tic-Tac-Toe",
    "Goingfrom9tothrive",
  ],
  contractWork: [
    {
      name: "Blinkit",
      scope: "Contract Designer — Print production & artwork finalization",
      artworkNote: "Name only (pending confirmation to display artwork)",
    },
    {
      name: "bigbasket",
      scope: "Contract Designer (Packaging) — Pre-press & packaging artwork",
      artworkNote: "Name only (pending confirmation to display artwork)",
    },
  ],
  workItems: [
    {
      id: "work-1",
      title: "[PLACEHOLDER: Short-Form Reel]",
      category: "Video",
      client: "[PLACEHOLDER: Client Name]",
      mediaUrl: "[PLACEHOLDER: /media/work-1.mp4]",
      thumbnailUrl: "[PLACEHOLDER: /media/work-1.jpg]",
      isPlaceholder: true,
    },
    {
      id: "work-2",
      title: "[PLACEHOLDER: Packaging Artwork]",
      category: "Packaging",
      client: "[PLACEHOLDER: Client Name]",
      mediaUrl: "[PLACEHOLDER: /media/work-2.jpg]",
      thumbnailUrl: "[PLACEHOLDER: /media/work-2.jpg]",
      isPlaceholder: true,
    },
    {
      id: "work-3",
      title: "[PLACEHOLDER: Brand Identity System]",
      category: "Brand",
      client: "[PLACEHOLDER: Client Name]",
      mediaUrl: "[PLACEHOLDER: /media/work-3.jpg]",
      thumbnailUrl: "[PLACEHOLDER: /media/work-3.jpg]",
      isPlaceholder: true,
    },
  ] satisfies DesignWorkItem[],
} as const;
