import { COMMUNITY_CONTENT } from "@/content";
import { WORLDS } from "@/lib/config";

export function CommunityRoles() {
  const theme = WORLDS.community;

  return (
    <div className="space-y-14">
      {/* What I do */}
      <section className="space-y-6">
        <h2 className="type-section">What I do</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {COMMUNITY_CONTENT.whatIDo.map((item, idx) => (
            <div
              key={item.title}
              className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-2"
            >
              <span
                className="inline-block h-3 w-3 rounded-full"
                style={{
                  backgroundColor:
                    theme.colors.accents[idx % theme.colors.accents.length],
                }}
              />
              <h3 className="type-card">{item.title}</h3>
              <p className="type-small text-[var(--text-muted)] leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Roles */}
      <section className="space-y-6">
        <h2 className="type-section">Community Roles</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {COMMUNITY_CONTENT.roles.map((role) => (
            <article
              key={role.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-community)] p-6"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {role.period}
                </p>
                <h3 className="mt-2 type-card">{role.organization}</h3>
                {!role.role.includes("[PLACEHOLDER") && (
                  <p className="mt-1 text-sm font-semibold text-[#C84E14] dark:text-[#FF7A3D]">
                    {role.role}
                  </p>
                )}
                <p className="mt-2 type-small text-[var(--text-muted)] leading-relaxed">
                  {role.description}
                </p>
              </div>
              {role.url && (
                <a
                  href={role.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline mt-4 self-start text-xs font-semibold"
                >
                  {role.url.replace("https://", "")}
                </a>
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
