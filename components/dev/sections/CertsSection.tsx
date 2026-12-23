"use client";

import { useState } from "react";
import { CERTIFICATIONS, type CertCategory } from "@/content";

type FilterKey = "all" | CertCategory;

const FILTERS: Array<{ key: FilterKey; label: string }> = [
  { key: "all", label: "All" },
  { key: "ai", label: "AI" },
  { key: "dev", label: "Development" },
  { key: "creative", label: "Creative & Marketing" },
];

export function CertsSection() {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [showAllMobile, setShowAllMobile] = useState(false);

  const filtered =
    filter === "all"
      ? CERTIFICATIONS
      : CERTIFICATIONS.filter((c) => c.category === filter);

  const passedCount = CERTIFICATIONS.filter((c) => c.status === "passed").length;
  const expiredCount = CERTIFICATIONS.filter((c) => c.status === "expired").length;

  return (
    <section
      id="certs"
      aria-labelledby="certs-heading"
      className="scroll-mt-14 border-b border-[var(--repo-line)] py-10 md:py-20"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="dev-repo-code text-[13px] text-[var(--repo-teal)]">
            certs.test
          </p>
          <h2
            id="certs-heading"
            className="dev-repo-display mt-3 text-[32px] font-bold leading-[1.08] text-[var(--repo-text)] md:text-[clamp(1.75rem,3vw,2.5rem)]"
          >
            {CERTIFICATIONS.length} certifications.
          </h2>
        </div>

        <p className="dev-repo-code text-[13px]">
          <span style={{ color: "var(--repo-teal)" }}>
            {passedCount} passed
          </span>
          <span className="text-[var(--repo-muted)]">, </span>
          <span style={{ color: "var(--repo-amber)" }}>
            {expiredCount} expired
          </span>
        </p>
      </div>

      {/* Filters */}
      <div
        role="tablist"
        aria-label="Filter certifications"
        className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0"
      >
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <button
              key={f.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(f.key)}
              className={`dev-repo-code min-h-[44px] shrink-0 cursor-pointer rounded-[4px] border px-3.5 text-[13px] transition-colors ${
                active
                  ? "border-[var(--repo-cobalt)] bg-[var(--repo-cobalt)] font-semibold text-[var(--repo-cobalt-ink)]"
                  : "border-[var(--repo-line)] bg-[var(--repo-panel)] text-[var(--repo-muted)] hover:text-[var(--repo-text)]"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Test-runner list: 2 columns desktop; mobile shows 4 rows + Show all 9 */}
      <ul className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
        {filtered.map((cert, idx) => {
          const isExpired = cert.status === "expired";
          const hideOnMobile = !showAllMobile && idx >= 4;

          return (
            <li
              key={cert.title}
              className={`flex flex-col justify-between gap-3 rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-panel)] p-4 ${
                hideOnMobile ? "hidden md:flex" : "flex"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="dev-repo-code mt-0.5 shrink-0 text-[14px] font-bold"
                    style={{
                      color: isExpired
                        ? "var(--repo-amber)"
                        : "var(--repo-teal)",
                    }}
                  >
                    {isExpired ? "!" : "✓"}
                  </span>

                  <div className="min-w-0">
                    <h3 className="dev-repo-body text-[16px] font-semibold leading-[1.4] text-[var(--repo-text)]">
                      {cert.title}
                    </h3>
                    <p className="dev-repo-code mt-1 text-[13px] text-[var(--repo-muted)]">
                      {cert.issuer} · {cert.issued}
                      {cert.expiredNote ? ` (${cert.expiredNote})` : ""}
                    </p>
                  </div>
                </div>

                <span
                  className="dev-repo-code shrink-0 rounded-[4px] px-2 py-0.5 text-[13px] font-semibold"
                  style={{
                    backgroundColor: isExpired
                      ? "var(--repo-amber-soft)"
                      : "var(--repo-teal-soft)",
                    color: isExpired
                      ? "var(--repo-amber)"
                      : "var(--repo-teal)",
                  }}
                >
                  {isExpired ? "EXPIRED" : "PASS"}
                </span>
              </div>

              {(cert.credentialId || cert.url) && (
                <div className="dev-repo-code flex flex-wrap items-center justify-between gap-2 border-t border-[var(--repo-line)] pt-2.5 text-[13px] text-[var(--repo-muted)]">
                  {cert.credentialId ? (
                    <span className="truncate">ID: {cert.credentialId}</span>
                  ) : (
                    <span />
                  )}

                  {cert.url && (
                    <a
                      href={cert.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 text-[var(--repo-cobalt)] hover:underline"
                    >
                      Verify ↗
                    </a>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {/* Mobile "Show all 9" button */}
      {filtered.length > 4 && (
        <button
          type="button"
          onClick={() => setShowAllMobile((prev) => !prev)}
          className="dev-repo-code mt-4 min-h-[44px] w-full cursor-pointer rounded-[4px] border border-[var(--repo-line)] bg-[var(--repo-panel)] px-4 text-[13px] text-[var(--repo-text)] md:hidden"
        >
          {showAllMobile ? "Show less" : `Show all ${filtered.length}`}
        </button>
      )}
    </section>
  );
}
