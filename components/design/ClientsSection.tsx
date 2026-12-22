import { DESIGN_CONTENT } from "@/content";

export function ClientsSection() {
  return (
    <section className="grid gap-10 md:grid-cols-2 border-t border-[var(--border)] pt-10 text-[var(--text)]">
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-[#52E0FF]" aria-hidden="true" />
          <span className="text-sm font-semibold text-[var(--text)]">
            Mark Icon Studio Clients
          </span>
        </div>
        <h2 className="type-section">Brands I&apos;ve built with</h2>
        <ul className="flex flex-wrap gap-2.5 pt-2">
          {DESIGN_CONTENT.clients.map((client) => (
            <li
              key={client}
              className="rounded-full border border-[var(--border)] bg-[var(--surface-design)] px-4 py-2 text-sm font-semibold text-[var(--text)]"
            >
              {client}
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-full bg-[#FFE14D] border border-[var(--border)]"
            aria-hidden="true"
          />
          <span className="text-sm font-semibold text-[var(--text)]">
            Contract Work (Names Only)
          </span>
        </div>
        <h2 className="type-section">Print &amp; Packaging Production</h2>
        <div className="space-y-3 pt-1">
          {DESIGN_CONTENT.contractWork.map((item, idx) => (
            <div
              key={item.name}
              className="rounded-2xl border-2 bg-[var(--bg-secondary)] p-5 text-[var(--text)] shadow-xs"
              style={{
                borderColor: idx === 0 ? "#FF4FD8" : "#FFE14D",
              }}
            >
              <h3 className="type-card">{item.name}</h3>
              <p className="mt-1 type-small text-[var(--text-muted)]">
                {item.scope}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
