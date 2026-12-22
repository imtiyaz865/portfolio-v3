export interface CommunityRole {
  id: string;
  organization: string;
  role: string;
  period: string;
  description: string;
  url?: string;
}

export interface PolaroidPhoto {
  id: string;
  imageUrl: string;
  caption: string;
  isPlaceholder: boolean;
}

export const COMMUNITY_CONTENT = {
  headline: "I get developers into one room.",
  eyebrow: "World 03 — Community",
  whatIDo: [
    {
      title: "Events & Meetups",
      description:
        "Organising high-impact developer gatherings in Hyderabad from concept to stage.",
    },
    {
      title: "Logistics & Speakers",
      description:
        "Coordinating venues, speaker lineups, and smooth on-the-ground execution.",
    },
    {
      title: "International Hackathons",
      description:
        "Managing cross-border hackathon collaborations that connect local builders globally.",
    },
  ],
  roles: [
    {
      id: "react-hyderabad",
      organization: "React Hyderabad",
      role: "Core Team (Creative Head)",
      period: "Dec 2025 – Present",
      description:
        "Leading creative direction, logistics, speaker arrangements, and community meetup initiatives.",
    },
    {
      id: "stellar-india",
      organization: "Stellar India",
      role: "Ambassador",
      period: "Jul 2026 – Present",
      description:
        "Growing developer awareness and hands-on ecosystem engagement across India.",
    },
    {
      id: "orbit-community",
      organization: "The Orbit Community",
      role: "[PLACEHOLDER: my role]",
      period: "Active",
      description: "Building and connecting developers through Orbit.",
      url: "https://orbit-dev-sand.vercel.app",
    },
  ] satisfies CommunityRole[],
  polaroids: [
    {
      id: "photo-1",
      imageUrl: "[PLACEHOLDER: /media/community-1.jpg]",
      caption: "[PLACEHOLDER: Event photo 1 caption]",
      isPlaceholder: true,
    },
    {
      id: "photo-2",
      imageUrl: "[PLACEHOLDER: /media/community-2.jpg]",
      caption: "[PLACEHOLDER: Event photo 2 caption]",
      isPlaceholder: true,
    },
    {
      id: "photo-3",
      imageUrl: "[PLACEHOLDER: /media/community-3.jpg]",
      caption: "[PLACEHOLDER: Event photo 3 caption]",
      isPlaceholder: true,
    },
  ] satisfies PolaroidPhoto[],
  inviteHeadline: "Running an event or a community? Say hi.",
} as const;
