import { ImageResponse } from "next/og";
export const alt = "Lakshmi Tarun Palivela — Full-Stack Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 90,
        background: "#08090d",
        color: "#f8fafc",
        fontFamily: "sans-serif",
        borderLeft: "12px solid #6366f1",
      }}
    >
      <div
        style={{
          display: "flex",
          color: "#a5a7ff",
          fontSize: 24,
          marginBottom: 28,
        }}
      >
        LT / CODE. CREATE. CONNECT.
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 76,
          fontWeight: 700,
          letterSpacing: -3,
        }}
      >
        Lakshmi Tarun
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 76,
          fontWeight: 700,
          letterSpacing: -3,
        }}
      >
        Palivela.
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 30,
          color: "#94a3b8",
          marginTop: 28,
        }}
      >
        Full-Stack Developer · React · Next.js · AI
      </div>
    </div>,
    size,
  );
}
