import { DevRepoApp } from "@/components/dev/DevRepoApp";
import { DEV_CONTENT, PROFILE } from "@/content";
import { buildWorldMetadata } from "@/lib/seo";

export const metadata = buildWorldMetadata(
  "dev",
  `Development — ${PROFILE.name}`,
  `${DEV_CONTENT.headline} ${DEV_CONTENT.scrollStatement}`
);

export default function DevPage() {
  return <DevRepoApp />;
}
