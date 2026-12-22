import { HomeExperience } from "@/components/home/HomeExperience";
import { HomeSections } from "@/components/home/HomeSections";
import { HOME_CONTENT, PROFILE } from "@/content";
import { buildWorldMetadata } from "@/lib/seo";

export const metadata = buildWorldMetadata(
  "home",
  `${PROFILE.name} — One Person, Three Worlds`,
  HOME_CONTENT.headline
);

export default function HomePage() {
  return (
    <>
      <HomeExperience />
      <HomeSections />
    </>
  );
}
