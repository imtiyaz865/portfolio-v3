"use client";

import { useState } from "react";
import { CERTIFICATIONS, JOURNEY } from "@/content";
import { WORLDS } from "@/lib/config";

export function DevJourney() {
  const theme = WORLDS.dev;
  const devEntries = JOURNEY.filter(
    (entry) => entry.category === "tech" || entry.id === "mark-icon"
  );
  const [openId, setOpenId] = useState<string | null>(
    devEntries[devEntries.length - 1]?.id ?? null
  );

  return (
    <section className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
      <div className="space-y-6">
        <h2 className="type-section">Development Journey</h2>
        <ol className="relative space-y-3 border-l-2 border-[var(--border)] pl-6">
          {devEntries.map((entry) => {
            const isOpen = openId === entry.id;
            return (
              <li key={entry.id} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[31px] top-4 h-3 w-3 rounded-full border-2 border-[var(--bg)]"
                  style={{ backgroundColor: theme.colors.accents[0] }}
                />
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] transition-colors">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : entry.id)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 p-4 text-left"
                  >
                    <div>
                      <p className="text-xs font-medium text-[var(--text-muted)]">
                        {entry.period} · {entry.location}
                      </p>
                      <h3 className="mt-0.5 type-card">
                        {entry.organization} — {entry.role}
                      </h3>
                    </div>
                    <span className="shrink-0 rounded-full border border-[var(--border)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text-muted)]">
                      {isOpen ? "Hide" : "Details"}
                    </span>
                  </button>

                  {isOpen && (
                    <ul className="space-y-1 border-t border-[var(--border)] px-4 py-3 text-sm text-[var(--text-muted)]">
                      {entry.highlights.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="space-y-6">
        <h2 className="type-section">Certifications</h2>
        <div className="space-y-3">
          {CERTIFICATIONS.map((cert) => (
            <div
              key={cert.title}
              className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] p-5 shadow-xs"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {cert.issuer}
              </p>
              <h3 className="mt-1 type-card">{cert.title}</h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
