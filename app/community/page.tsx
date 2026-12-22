import { CommunityHero } from "@/components/community/CommunityHero";
import { CommunityRoles } from "@/components/community/CommunityRoles";
import { PolaroidWall } from "@/components/community/PolaroidWall";
import { StoryPath } from "@/components/community/StoryPath";
import { CommunityInvite } from "@/components/community/CommunityInvite";
import { COMMUNITY_CONTENT, PROFILE } from "@/content";
import { buildWorldMetadata } from "@/lib/seo";

export const metadata = buildWorldMetadata(
  "community",
  `Community — ${PROFILE.name}`,
  `${COMMUNITY_CONTENT.headline} React Hyderabad Core Team & Stellar India Ambassador.`
);

export default function CommunityPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8 lg:px-16 lg:py-10 space-y-10 sm:space-y-14 lg:space-y-20">
      <CommunityHero />
      <CommunityRoles />
      <PolaroidWall />
      <StoryPath />
      <CommunityInvite />
    </div>
  );
}
