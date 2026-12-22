import { COMMUNITY_CONTENT } from "@/content";
import { WORLDS } from "@/lib/config";

export function CommunityInvite() {
  const theme = WORLDS.community;

  return (
    <section
      className="space-y-4 rounded-3xl border p-6 text-center sm:space-y-5 sm:p-10 lg:p-12"
      style={{
        borderColor: theme.colors.border,
        backgroundColor: "#FFD43B",
        color: "#1C1B19",
      }}
    >
      <h2 className="font-display text-[1.75rem] font-extrabold leading-tight tracking-tight text-balance sm:text-4xl lg:text-5xl">
        {COMMUNITY_CONTENT.inviteHeadline}
      </h2>
      <p className="mx-auto max-w-xl text-[15px] leading-relaxed opacity-85 sm:text-base">
        Meetups, speaker lineups, or international hackathon collaborations —
        let&apos;s get people into one room.
      </p>
      <div className="pt-1">
        <a
          href="#contact"
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#1C1B19] px-6 py-3 text-sm font-semibold text-[#FBF8EF] transition-transform hover:-translate-y-0.5 active:scale-95"
        >
          Get in touch ↓
        </a>
      </div>
    </section>
  );
}
