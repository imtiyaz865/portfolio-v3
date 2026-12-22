export type MascotCostume = "none" | "dev" | "design" | "community";

export const MASCOT_LINES: Record<MascotCostume, readonly string[]> = {
  none: [
    "Hey! Pick a world.",
    "Drag me if you want.",
    "Three orbits, one human.",
    "Still awake. Mostly.",
  ],
  dev: [
    "Shipping > perfection.",
    "No degree, still building.",
    "React + GSAP = smooth.",
    "Check the stack!",
  ],
  design: [
    "Hook. Story. Shift. End.",
    "Make it move.",
    "Frames per second matter.",
    "15+ reels and counting.",
  ],
  community: [
    "Devs in one room!",
    "Hyderabad tech energy.",
    "Say hi at the next meetup.",
    "Hackathons > sleep.",
  ],
} as const;

export const MASCOT_DOZE_LINE = "zzZ...";
export const MASCOT_WAKE_LINE = "Whoa, I'm up!";
export const MASCOT_THROWN_LINE = "Weee!";
