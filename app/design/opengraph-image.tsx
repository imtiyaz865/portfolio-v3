import { DESIGN_CONTENT } from "@/content";
import { OG_SIZE, renderWorldOgImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";

export default function OgImage() {
  return renderWorldOgImage(
    "design",
    DESIGN_CONTENT.headline,
    "Video editing, motion graphics, packaging, and brand systems."
  );
}
