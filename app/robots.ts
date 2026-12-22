import type { MetadataRoute } from "next";
import { SITE_DOMAIN } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `https://${SITE_DOMAIN}/sitemap.xml`,
  };
}
