import { DevHero } from "@/components/dev/DevHero";
import { ScrollStatement } from "@/components/dev/ScrollStatement";
import { StackArena } from "@/components/dev/StackArena";
import { ProjectsStack } from "@/components/dev/ProjectsStack";
import { DevJourney } from "@/components/dev/DevJourney";
import { DEV_CONTENT, PROFILE } from "@/content";
import { buildWorldMetadata } from "@/lib/seo";

export const metadata = buildWorldMetadata(
  "dev",
  `Development — ${PROFILE.name}`,
  `${DEV_CONTENT.headline} ${DEV_CONTENT.scrollStatement}`
);

export default function DevPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8 lg:px-16 lg:py-10 space-y-10 sm:space-y-14 lg:space-y-16">
      <DevHero />
      <ScrollStatement />
      <StackArena />
      <ProjectsStack />
      <DevJourney />
    </div>
  );
}
