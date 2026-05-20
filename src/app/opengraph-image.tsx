import { ImageResponse } from "next/og";

export const alt = "Process Integrity Monitor — behavioral integrity analysis";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage(): Promise<ImageResponse> {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0a0a0a",
          padding: "80px",
          fontFamily: "Geist, sans-serif",
        }}
      >
        {/* hairline accent rule */}
        <div
          style={{
            display: "flex",
            width: "100%",
            height: "2px",
            backgroundColor: "#10b981",
            opacity: 0.35,
          }}
        />

        {/* wordmark row: signal-pulse glyph + Integrity */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "24px",
          }}
        >
          <svg width="68" height="68" viewBox="0 0 24 24" fill="none">
            <circle
              cx="12"
              cy="12"
              r="10"
              stroke="#10b981"
              strokeWidth="1.5"
              opacity="0.3"
            />
            <circle
              cx="12"
              cy="12"
              r="6"
              stroke="#10b981"
              strokeWidth="1.5"
              opacity="0.65"
            />
            <circle cx="12" cy="12" r="3" fill="#10b981" />
          </svg>
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: "10px",
            }}
          >
            <span
              style={{
                fontSize: "64px",
                fontWeight: 600,
                color: "#fafafa",
                letterSpacing: "-0.02em",
              }}
            >
              Integrity
            </span>
            <div
              style={{
                display: "flex",
                width: "12px",
                height: "12px",
                borderRadius: "12px",
                backgroundColor: "#10b981",
                marginBottom: "12px",
              }}
            />
          </div>
        </div>

        {/* product name + tagline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          <span
            style={{
              fontSize: "76px",
              fontWeight: 600,
              color: "#fafafa",
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
            }}
          >
            Process Integrity Monitor
          </span>
          <span
            style={{
              fontSize: "32px",
              fontWeight: 400,
              color: "#a1a1aa",
            }}
          >
            Behavioral integrity analysis for coding olympiads
          </span>
        </div>

        {/* footer status line */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            fontSize: "24px",
            color: "#10b981",
            fontFamily: "Geist Mono, monospace",
          }}
        >
          <div
            style={{
              display: "flex",
              width: "10px",
              height: "10px",
              borderRadius: "10px",
              backgroundColor: "#10b981",
            }}
          />
          <span>MONITOR ONLINE</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
