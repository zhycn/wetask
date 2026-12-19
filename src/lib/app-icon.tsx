import { ImageResponse } from "next/og";

export function appIcon(size: number): ImageResponse {
  const glyph = Math.round(size * 0.5333);
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(145deg, #ff8a5c 0%, #e2552b 55%, #c7431d 100%)",
      }}
    >
      <svg width={glyph} height={glyph} viewBox="0 0 24 24" fill="none">
        <path
          d="M5 12.5l4.6 4.6L19 6.8"
          stroke="#ffffff"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>,
    { width: size, height: size },
  );
}
