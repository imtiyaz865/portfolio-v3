import type { WorldId } from "@/lib/config";

export interface WorldChoice {
  id: Exclude<WorldId, "home">;
  title: string;
  description: string;
  pills: string[];
}

export const HOME_CONTENT = {
  headline: "I'm Imtiyaz. I build, I design, I bring people together.",
  subline:
    "One person, three orbits. Pick a world to explore — or drag things around while you decide.",
  choices: [
    {
      id: "dev",
      title: "Development",
      description: "Self-taught React, Next.js, Three.js, and AI-powered shipping.",
      pills: ["React", "Next.js", "TypeScript", "Three.js", "Claude Code"],
    },
    {
      id: "design",
      title: "Design and video",
      description: "Reels, motion graphics, packaging, and brand systems that move.",
      pills: ["Video Editing", "Motion", "Packaging", "Branding", "Illustrator"],
    },
    {
      id: "community",
      title: "Community",
      description: "Getting hundreds of developers into one room in Hyderabad.",
      pills: ["React Hyderabad", "Stellar India", "The Orbit", "Hackathons"],
    },
  ] satisfies WorldChoice[],
} as const;

export const FAVOURITES = {
  music: "",
  movie: "",
  sport: "",
  otherHobbies: "",
} as const;

export const ABOUT_ME = {
  heading: "About me",
  story:
    "I am originally from West Bengal and was born and raised in Delhi, where I completed my schooling. I then spent four years in Mumbai studying Fashion Design. Today, I am based in Hyderabad, building digital experiences, exploring creativity, and working with people across the world.",
  route: [
    "West Bengal",
    "Delhi",
    "Mumbai",
    "Hyderabad",
    "Global",
  ] as const,
} as const;

export interface OnRepeatTrack {
  id: string;
  title: string;
  artist: string;
  audioSrc: string;
  artworkSrc: string;
  accent: string;
  secondary: string;
}

export const ON_REPEAT_TRACKS: readonly OnRepeatTrack[] = [
  {
    id: "shiddat",
    title: "Shiddat",
    artist: "Title Track",
    audioSrc: "/Shiddat-title track.mp3",
    artworkSrc: "/shiddat.webp",
    accent: "#FF4FD8",
    secondary: "#FFE14D",
  },
  {
    id: "perfect",
    title: "Perfect",
    artist: "Ed Sheeran",
    audioSrc: "/Perfect - Ed Sheeran.mp3",
    artworkSrc: "/Perfect.webp",
    accent: "#3D5AFE",
    secondary: "#C8A8FF",
  },
  {
    id: "hasrat",
    title: "Hasrat",
    artist: "Aleemrk",
    audioSrc: "/HASRAT - aleemrk.mp3",
    artworkSrc: "/Hasrat.png",
    accent: "#FF7A3D",
    secondary: "#FFD43B",
  },
] as const;
