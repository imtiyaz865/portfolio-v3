import type { Metadata } from "next";
import { PROFILE } from "@/content";
import { SITE_DOMAIN, WORLDS, type WorldId } from "@/lib/config";

export function getWorldCanonicalUrl(worldId: WorldId | "about"): string {
  if (worldId === "about") {
    return `https://${SITE_DOMAIN}/about`;
  }
  const world = WORLDS[worldId];
  return world.subdomain
    ? `https://${world.subdomain}.${SITE_DOMAIN}`
    : `https://${SITE_DOMAIN}`;
}

export function buildWorldMetadata(
  worldId: WorldId | "about",
  title: string,
  description: string
): Metadata {
  const canonical = getWorldCanonicalUrl(worldId);

  return {
    metadataBase: new URL(canonical),
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: PROFILE.name,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export function getPersonJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: PROFILE.name,
    url: `https://${SITE_DOMAIN}`,
    email: PROFILE.email,
    sameAs: [PROFILE.linkedin, PROFILE.orbitUrl],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Hyderabad",
      addressCountry: "IN",
    },
    jobTitle:
      "Co-Founder & Frontend Developer, Graphic Designer & Video Editor, Community Builder",
    worksFor: {
      "@type": "Organization",
      name: "Mark Icon",
    },
    memberOf: [
      { "@type": "Organization", name: "React Hyderabad" },
      { "@type": "Organization", name: "Stellar India" },
      { "@type": "Organization", name: "The Orbit Community" },
    ],
  };
}
