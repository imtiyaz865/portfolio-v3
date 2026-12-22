export interface JourneyEntry {
  id: string;
  organization: string;
  role: string;
  location: string;
  period: string;
  category: "tech" | "design" | "fashion" | "community";
  highlights: string[];
}

export interface Certification {
  title: string;
  issuer: string;
}

export const PROFILE = {
  name: "Imtiyaz Alam",
  location: "Hyderabad, India",
  email: "mdimtiyazalam865@gmail.com",
  linkedin: "https://www.linkedin.com/in/imtiyaz865",
  linkedinLabel: "linkedin.com/in/imtiyaz865",
  orbitUrl: "https://orbit-dev-sand.vercel.app",
  orbitRole: "[PLACEHOLDER: my role at The Orbit Community]",
  headshotPath: "/headshot.png",
  coreStory:
    "I didn't finish 10th grade. I started in fashion, taught myself code and AI at nights and on weekends, and now co-run a media studio and sit on the core team of React Hyderabad.",
  fullBio:
    "I didn't finish 10th grade. I now co-run a media studio, sit on the core team of one of Hyderabad's largest developer communities, and I'm rebuilding my entire career — on camera, in public. I started in fashion: styling for Raymond, then curating for Sana Safinaz across global markets. Creativity was never the problem. What I didn't have was a formal path into tech. So I built one myself: self-taught React, TypeScript, Three.js, generative AI — nights and weekends, no bootcamp, no degree.",
} as const;

export const JOURNEY: JourneyEntry[] = [
  {
    id: "u-mobile",
    organization: "U Mobile",
    role: "Technical Specialist",
    location: "Delhi, India",
    period: "Mar 2018 – Sep 2019",
    category: "tech",
    highlights: ["Technical operations and device support."],
  },
  {
    id: "fiverr",
    organization: "Fiverr",
    role: "Freelance Web Developer",
    location: "India & Global",
    period: "Apr 2020 – Jun 2026",
    category: "tech",
    highlights: [
      "Delivered freelance web development projects for Indian and international clients.",
      "Built e-commerce applications for a global market client.",
    ],
  },
  {
    id: "raymond",
    organization: "Raymond",
    role: "Fashion Design Intern",
    location: "Mumbai, India",
    period: "Aug 2021 – May 2022",
    category: "fashion",
    highlights: ["Styling and fashion design fundamentals."],
  },
  {
    id: "sana-safinaz",
    organization: "Sana Safinaz",
    role: "Field Specialist",
    location: "Mumbai, India",
    period: "Jul 2022 – Nov 2023",
    category: "fashion",
    highlights: ["Curating collections across global markets."],
  },
  {
    id: "mark-icon",
    organization: "Mark Icon",
    role: "Founder & Creative Director",
    location: "Hyderabad / Mumbai, India",
    period: "Dec 2023 – Present",
    category: "design",
    highlights: [
      "Co-run a content and branding studio serving clients like Starborn, Peaches & Pastels, Tic-Tac-Toe, and Goingfrom9tothrive.",
      "Built and shipped e-commerce and web applications using the MERN stack, React, and Node.js.",
    ],
  },
  {
    id: "dop",
    organization: "dop",
    role: "Graphic Design Intern → Graphic Designer",
    location: "Hyderabad, India",
    period: "Apr 2025 – Jun 2026",
    category: "design",
    highlights: ["Brand visuals, layout systems, and graphic design."],
  },
  {
    id: "react-hyderabad",
    organization: "React Hyderabad",
    role: "Core Team (Creative Head)",
    location: "Hyderabad, India",
    period: "Dec 2025 – Present",
    category: "community",
    highlights: [
      "Organising tech events, logistics, speaker arrangements, and international hackathon collaborations.",
    ],
  },
  {
    id: "blinkit",
    organization: "Blinkit",
    role: "Contract Designer",
    location: "Hyderabad, India",
    period: "Apr 2026 – Jun 2026",
    category: "design",
    highlights: [
      "Finalized print production files and resolved print errors with the design team.",
    ],
  },
  {
    id: "stellar-india",
    organization: "Stellar India",
    role: "Ambassador",
    location: "Hyderabad, India",
    period: "Jul 2026 – Present",
    category: "community",
    highlights: ["Representing and growing the Stellar developer ecosystem in India."],
  },
  {
    id: "bigbasket",
    organization: "bigbasket",
    role: "Contract Designer (Packaging)",
    location: "Hyderabad, India",
    period: "Sep 2026",
    category: "design",
    highlights: [
      "Conducted pre-press checks for dimensions, bleed, colours, and typography for packaging artwork.",
    ],
  },
];

export const CERTIFICATIONS: Certification[] = [
  {
    title: "Certified Web Professional – E-Commerce Specialist (CWP)",
    issuer: "CWP",
  },
  {
    title: "Docker Foundations Professional Certificate",
    issuer: "Docker",
  },
  {
    title: "Claude Academy: AI Fluency for creative work",
    issuer: "Anthropic",
  },
];
