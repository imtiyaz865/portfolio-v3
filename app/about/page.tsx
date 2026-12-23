import { HomeSections } from "@/components/home/HomeSections";
import { ABOUT_ME, PROFILE } from "@/content";
import { buildWorldMetadata } from "@/lib/seo";

export const metadata = buildWorldMetadata(
  "about",
  `About — ${PROFILE.name}`,
  ABOUT_ME.story
);

export default function AboutPage() {
  return <HomeSections />;
}
