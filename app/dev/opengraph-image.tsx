import { DEV_CONTENT } from "@/content";
import { OG_SIZE, renderWorldOgImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";

export default function OgImage() {
  return renderWorldOgImage(
    "dev",
    DEV_CONTENT.headline,
    "React, Next.js, TypeScript, Three.js, Docker, and Generative AI."
  );
}
