"use client";

import { DESIGN_CONTENT } from "@/content";
import { WORLDS } from "@/lib/config";

export function StorySystem() {
  const theme = WORLDS.design;

  return (
    <section className="space-y-8 py-2">
      <div className="max-w-2xl space-y-2">
        <h2 className="type-section">
          {DESIGN_CONTENT.storySystem.headline}
        </h2>
      </div>

      {/* Cards stack cleanly on scroll on desktop (sticky), vertical list on mobile */}
      <div className="grid gap-4 md:grid-cols-4">
        {DESIGN_CONTENT.storySystem.steps.map((item, idx) => (
          <div
            key={item.step}
            className="md:sticky md:top-24 rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-3 shadow-xs transition-transform duration-200 hover:-translate-y-1"
          >
            <span
              className="inline-block rounded-full px-2.5 py-0.5 text-xs font-bold text-[#141414]"
              style={{
                backgroundColor:
                  theme.colors.accents[idx % theme.colors.accents.length],
              }}
            >
              {item.step}
            </span>
            <h3 className="type-card">{item.title}</h3>
            <p className="type-small text-[var(--text-muted)]">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
