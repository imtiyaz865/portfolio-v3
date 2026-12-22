import { COMMUNITY_CONTENT } from "@/content";
import { OG_SIZE, renderWorldOgImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";

export default function OgImage() {
  return renderWorldOgImage(
    "community",
    COMMUNITY_CONTENT.headline,
    "React Hyderabad Core Team · Stellar India Ambassador · The Orbit Community"
  );
}
