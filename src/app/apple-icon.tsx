import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(145deg, #10b981 0%, #059669 50%, #064e3b 100%)",
          padding: "14px",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "24px",
            border: "4px solid rgba(251, 191, 36, 0.9)",
            background: "rgba(6, 78, 59, 0.22)",
            boxSizing: "border-box",
          }}
        >
          <span
            style={{
              fontSize: 64,
              fontWeight: 900,
              color: "#ffffff",
              letterSpacing: "-3px",
              lineHeight: 1,
            }}
          >
            PW
          </span>
          <span
            style={{
              fontSize: 15,
              fontWeight: 800,
              color: "#fef08a",
              letterSpacing: "2px",
              marginTop: 5,
            }}
          >
            PAPERWALA
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
