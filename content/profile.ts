export interface JourneyEntry {
  id: string;
  organization: string;
  role: string;
  location: string;
  period: string;
  category: "tech" | "design" | "fashion" | "community";
  highlights: string[];
}

export type CertCategory = "ai" | "dev" | "creative";

export interface Certification {
  title: string;
  issuer: string;
  issued: string;
  credentialId: string | null;
  category: CertCategory;
  status: "passed" | "expired";
  expiredNote?: string;
  url?: string;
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
    title: "AI Essentials 2026",
    issuer: "Canva",
    issued: "Oct 2026",
    credentialId: "3e150f",
    category: "ai",
    status: "passed",
    url: "https://www.canva.com/design-school/certification-award/3e150f3f-0f37-45a5-a2de-246961dd9c6b",
  },
  {
    title: "Claude Academy: AI Fluency for creative work",
    issuer: "Anthropic",
    issued: "Sep 2026",
    credentialId: "b2df91e824d715a0b13ec25bf8aa8a86",
    category: "ai",
    status: "passed",
    url: "https://academy.claude.com/verify/b2df91e824d715a0b13ec25bf8aa8a86",
  },
  {
    title: "Neo4j & Generative AI Certification",
    issuer: "Neo4j",
    issued: "Sep 2026",
    credentialId: "16ad8bd4-c3d7-40d9-9f85-c52b7cff2f71",
    category: "ai",
    status: "passed",
    url: "https://graphacademy.neo4j.com/c/16ad8bd4-c3d7-40d9-9f85-c52b7cff2f71",
  },
  {
    title: "Docker Foundations Professional Certificate",
    issuer: "Docker, Inc",
    issued: "Sep 2025",
    credentialId: "c01cc0c0c57593141c1bd8c8e200748056361dfb23ce813053c437e972ba359a",
    category: "dev",
    status: "passed",
    url: "https://www.linkedin.com/learning/certificates/c01cc0c0c57593141c1bd8c8e200748056361dfb23ce813053c437e972ba359a/?lipi=urn%3Ali%3Apage%3Ad_flagship3_profile_view_base_certifications_details%3Bg9JATQZzQmuriRr5h53pdw%3D%3D",
  },
  {
    title: "Essential Skills in Adobe InDesign 2025 Professional Certificate",
    issuer: "Adobe",
    issued: "Sep 2025",
    credentialId: "272de218f738d839b0c83e4b4c726e57bf4cfd742ff29c70c251473956c908e3",
    category: "creative",
    status: "passed",
    url: "https://www.linkedin.com/learning/certificates/272de218f738d839b0c83e4b4c726e57bf4cfd742ff29c70c251473956c908e3/?lipi=urn%3Ali%3Apage%3Ad_flagship3_profile_view_base_certifications_details%3Bg9JATQZzQmuriRr5h53pdw%3D%3D",
  },
  {
    title: "Microsoft Azure AI Essentials Professional Certificate by Microsoft and LinkedIn",
    issuer: "Microsoft",
    issued: "Sep 2025",
    credentialId: "2254e346b31ca580eeb5ee3a6680fc49657cf518e8d1086727ff09c197a15da2",
    category: "ai",
    status: "passed",
    url: "https://www.linkedin.com/learning/certificates/2254e346b31ca580eeb5ee3a6680fc49657cf518e8d1086727ff09c197a15da2/?lipi=urn%3Ali%3Apage%3Ad_flagship3_profile_view_base_certifications_details%3Bg9JATQZzQmuriRr5h53pdw%3D%3D",
  },
  {
    title: "Certified Web Professional - E-Commerce Specialist (CWP)",
    issuer: "GreatStack",
    issued: "Apr 2025",
    credentialId: "fcomNXZXaUcGTiY0gflox3iGS4vcfjv1",
    category: "dev",
    status: "passed",
    url: "https://www.linkedin.com/safety/go/?url=https%3A%2F%2Fquiz.greatstack.dev%2Fvalidate%2FfcomNXZXaUcGTiY0gflox3iGS4vcfjv1&urlhash=sIpI&mt=OExyIUhiohGe3vgifOPQltJLOhe09ieOQ17HVMK1YbNhQLJkdD0bBt4sIeWABwwIQGMvy3TwXu-9enjDi_Slernk71o65AiBJN78aH28FSmhWFuBdeyhwncUQ0WUTAVwWMijxacBRcGe0DW2zyzgoHWLVM-y2AZbSbUkW4A6nvJbrg&isSdui=true&lipi=urn%3Ali%3Apage%3Ad_flagship3_profile_view_base_certifications_details%3Bg9JATQZzQmuriRr5h53pdw%3D%3D",
  },
];
