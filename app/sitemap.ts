import type { MetadataRoute } from "next";
import { getWorldCanonicalUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: getWorldCanonicalUrl("home"),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: getWorldCanonicalUrl("about"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: getWorldCanonicalUrl("dev"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: getWorldCanonicalUrl("design"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: getWorldCanonicalUrl("community"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
  ];
}
