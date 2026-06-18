import { ImageResponse } from "next/og";

// Default OG card. Per-listing cards live at /[lang]/listings/[slug]/opengraph-image
// once Phase 4 polishes them.

export const runtime = "edge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "space-between",
          padding: 80,
          background: "linear-gradient(135deg, #1F4EEF 0%, #5734C0 100%)",
          color: "#ffffff",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: "rgba(255,255,255,0.18)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 32,
              fontWeight: 700,
            }}
          >
            R
          </div>
          <div style={{ fontSize: 36, fontWeight: 600 }}>Rento</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ fontSize: 88, lineHeight: 1.05, fontWeight: 700 }}>
            Find Your Place.
          </div>
          <div style={{ fontSize: 32, opacity: 0.85 }}>
            Djibouti&apos;s first digital property platform
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontSize: 24,
            opacity: 0.9,
          }}
        >
          <div
            style={{
              padding: "10px 22px",
              borderRadius: 999,
              background: "rgba(255,255,255,0.12)",
              border: "1px solid rgba(255,255,255,0.3)",
            }}
          >
            Verified listings · Zero broker fees · 48h Rento Guarantee
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
