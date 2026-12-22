import Link from "next/link";
import { Mascot } from "@/components/mascot/Mascot";
import { WORLDS, type WorldId } from "@/lib/config";

const TARGET_WORLDS: Exclude<WorldId, "home">[] = ["dev", "design", "community"];

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-4xl flex-col items-center justify-center px-6 py-16 text-center space-y-8">
      <Mascot costume="none" size={140} />

      <div className="space-y-3">
        <span className="inline-block rounded-full bg-[#FFD43B] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#141414]">
          404 — Wrong Orbit
        </span>
        <h1 className="type-hero">This page drifted out of orbit.</h1>
        <p className="mx-auto type-body text-[var(--text-muted)]">
          Orb looked everywhere, but there&apos;s nothing here. Pick one of the
          three worlds or head back home.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="rounded-full border border-[var(--border)] bg-[var(--bg-secondary)] px-5 py-2.5 text-sm font-semibold text-[var(--text)] transition-transform hover:-translate-y-0.5 active:scale-95"
        >
          Home
        </Link>
        {TARGET_WORLDS.map((id) => {
          const w = WORLDS[id];
          const accent = w.colors.accents[0];
          return (
            <Link
              key={id}
              href={w.route}
              className="rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-semibold transition-transform hover:-translate-y-0.5 active:scale-95"
              style={{
                backgroundColor: accent,
                color: id === "dev" ? "#FFFFFF" : "#141414",
              }}
            >
              {w.label}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
