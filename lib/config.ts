export type WorldId = "home" | "dev" | "design" | "community";

export interface WorldConfig {
  id: WorldId;
  label: string;
  navLabel: string;
  route: string;
  subdomain: string | null;
  feel: string;
  colors: {
    bg: string;
    text: string;
    accents: readonly string[];
    surface: string;
    border: string;
  };
}

/**
 * Single source of truth for the production domain.
 * Update NEXT_PUBLIC_SITE_DOMAIN in environment variables when deploying to your custom domain.
 */
export const SITE_DOMAIN =
  process.env.NEXT_PUBLIC_SITE_DOMAIN || "imtiyazalam.com";

export const WORLDS: Record<WorldId, WorldConfig> = {
  home: {
    id: "home",
    label: "Home",
    navLabel: "Home",
    route: "/",
    subdomain: null,
    feel: "curious, open",
    colors: {
      bg: "#FFFFFF",
      text: "#141414",
      accents: ["#FFD43B"],
      surface: "#F6F6F4",
      border: "rgba(20, 20, 20, 0.12)",
    },
  },
  dev: {
    id: "dev",
    label: "Development",
    navLabel: "Dev",
    route: "/dev",
    subdomain: "dev",
    feel: "precise, confident",
    colors: {
      bg: "#FFFFFF",
      text: "#141414",
      accents: ["#3D5AFE", "#FFB86B", "#C8A8FF"],
      surface: "#F2F4FA",
      border: "rgba(20, 20, 20, 0.12)",
    },
  },
  design: {
    id: "design",
    label: "Design & Video",
    navLabel: "Design",
    route: "/design",
    subdomain: "design",
    feel: "loud, kinetic",
    colors: {
      bg: "#FFFFFF",
      text: "#141414",
      accents: ["#FF4FD8", "#FFE14D", "#52E0FF"],
      surface: "#FAF2F8",
      border: "rgba(20, 20, 20, 0.12)",
    },
  },
  community: {
    id: "community",
    label: "Community",
    navLabel: "Community",
    route: "/community",
    subdomain: "community",
    feel: "warm, handmade",
    colors: {
      bg: "#FFFFFF",
      text: "#141414",
      accents: ["#FF7A3D", "#35C77B", "#FFD43B"],
      surface: "#FCF6F1",
      border: "rgba(20, 20, 20, 0.12)",
    },
  },
};

export const WORLD_LIST: WorldConfig[] = [
  WORLDS.home,
  WORLDS.dev,
  WORLDS.design,
  WORLDS.community,
];

/**
 * Resolves the href for a world.
 * - In production on the configured custom domain, links to the world's subdomain.
 * - Locally (localhost / 127.0.0.1) or on preview hosts, links to the App Router path.
 */
export function getWorldHref(worldId: WorldId, hostname?: string): string {
  const world = WORLDS[worldId];
  const host =
    hostname ??
    (typeof window !== "undefined" ? window.location.hostname : "");

  const isCustomDomain =
    Boolean(host) &&
    (host === SITE_DOMAIN || host.endsWith(`.${SITE_DOMAIN}`));

  if (isCustomDomain) {
    if (!world.subdomain) {
      return `https://${SITE_DOMAIN}`;
    }
    return `https://${world.subdomain}.${SITE_DOMAIN}`;
  }

  return world.route;
}

export function getAboutHref(hostname?: string): string {
  const host =
    hostname ??
    (typeof window !== "undefined" ? window.location.hostname : "");

  const isCustomDomain =
    Boolean(host) &&
    (host === SITE_DOMAIN || host.endsWith(`.${SITE_DOMAIN}`));

  if (isCustomDomain) {
    return `https://${SITE_DOMAIN}/about`;
  }

  return "/about";
}

export function getWorldFromPathname(pathname: string): WorldId {
  if (pathname.startsWith("/dev")) return "dev";
  if (pathname.startsWith("/design")) return "design";
  if (pathname.startsWith("/community")) return "community";
  return "home";
}
