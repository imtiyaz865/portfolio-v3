import { DesignHero } from "@/components/design/DesignHero";
import { CrossingTapes } from "@/components/design/CrossingTapes";
import { ShowreelSection } from "@/components/design/ShowreelSection";
import { WorkGallery } from "@/components/design/WorkGallery";
import { StorySystem } from "@/components/design/StorySystem";
import { ClientsSection } from "@/components/design/ClientsSection";
import { DESIGN_CONTENT, PROFILE } from "@/content";
import { buildWorldMetadata } from "@/lib/seo";

export const metadata = buildWorldMetadata(
  "design",
  `Design & Video — ${PROFILE.name}`,
  `${DESIGN_CONTENT.headline}. ${DESIGN_CONTENT.storySystem.headline}`
);

export default function DesignPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-4 sm:px-8 sm:py-6 lg:px-16 space-y-8 sm:space-y-12 lg:space-y-16">
      <DesignHero />
      <CrossingTapes />
      <ShowreelSection />
      <WorkGallery />
      <StorySystem />
      <ClientsSection />
    </div>
  );
}
