import { ImageResponse } from "next/og";
import { PROFILE } from "@/content";
import { WORLDS, type WorldId } from "@/lib/config";

export const OG_SIZE = { width: 1200, height: 630 };

export function renderWorldOgImage(
  worldId: WorldId,
  headline: string,
  subtitle: string
) {
  const world = WORLDS[worldId];
  const accent = world.colors.accents[0];
  const isDev = worldId === "dev";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          backgroundColor: world.colors.bg,
          color: world.colors.text,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              padding: "10px 22px",
              borderRadius: "9999px",
              backgroundColor: accent,
              color: isDev ? "#FFFFFF" : "#141414",
              fontSize: "24px",
              fontWeight: 700,
              textTransform: "uppercase",
            }}
          >
            {world.label}
          </div>
          <div style={{ fontSize: "24px", opacity: 0.7 }}>{PROFILE.name}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "72px",
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: "-0.02em",
            }}
          >
            {headline}
          </div>
          <div style={{ fontSize: "30px", opacity: 0.8 }}>{subtitle}</div>
        </div>

        <div style={{ display: "flex", fontSize: "22px", opacity: 0.6 }}>
          {`${PROFILE.location} · One person, three orbits.`}
        </div>
      </div>
    ),
    { ...OG_SIZE }
  );
}
