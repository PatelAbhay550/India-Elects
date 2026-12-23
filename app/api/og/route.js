import { ImageResponse } from "next/og";

export const runtime = "edge";

function getHost() {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "https://indiaelects.vercel.app";
  try {
    return new URL(site).host;
  } catch {
    return "indiaelects.vercel.app";
  }
}

// Dynamic 1200x630 share image for election results and article pages.
// /api/og?title=Nagina%20Lok%20Sabha%20Election%20Result%202024&subtitle=...
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const title = searchParams.get("title") || "India Elects";
    const subtitle = searchParams.get("subtitle") || "Election results and data";
    const host = getHost();

    return new ImageResponse(
      (
        <div
          style={{
            height: "100%",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "#0f172a",
            backgroundImage:
              "linear-gradient(135deg, #1e3a8a 0%, #4c1d95 55%, #0f172a 100%)",
            padding: "64px",
            color: "#ffffff",
            fontFamily: "sans-serif",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "56px",
                height: "56px",
                borderRadius: "12px",
                backgroundColor: "#f59e0b",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "32px",
                fontWeight: 700,
                color: "#0f172a",
              }}
            >
              IE
            </div>
            <div style={{ fontSize: "30px", fontWeight: 700 }}>India Elects</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                fontSize: title.length > 60 ? "56px" : "72px",
                fontWeight: 800,
                lineHeight: 1.15,
                maxWidth: "1040px",
              }}
            >
              {title}
            </div>
            {subtitle && (
              <div
                style={{
                  fontSize: "32px",
                  color: "#cbd5e1",
                  marginTop: "24px",
                  maxWidth: "1000px",
                }}
              >
                {subtitle}
              </div>
            )}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: "26px",
              color: "#e2e8f0",
            }}
          >
            <span>{host}</span>
            <span>Verified election data</span>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  } catch (e) {
    console.log(`${e.message}`);
    return new Response("Failed to generate the image", {
      status: 500,
    });
  }
}
