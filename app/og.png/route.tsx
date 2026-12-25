import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { OPERATOR, SITE_NAME, SITE_URL } from "@/utilities/site";

// The picture link previews show for every page (see OG_IMAGE in
// utilities/seo.ts). Drawn once, at build time.
export const dynamic = "force-static";

export async function GET() {
  const mark = await readFile(
    join(process.cwd(), "public/brand/wheelswise-mark-512.png"),
  );
  const markSrc = `data:image/png;base64,${mark.toString("base64")}`;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#1e3a5f",
        color: "#ffffff",
        padding: "64px 72px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={markSrc}
          alt=""
          width={96}
          height={96}
          style={{ borderRadius: 20 }}
        />
        <div style={{ fontSize: 48 }}>{SITE_NAME}</div>
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 80, lineHeight: 1.1 }}>Motor Insurance</div>
        <div style={{ display: "flex", fontSize: 80, lineHeight: 1.1 }}>
          <span>{"and Car care,\u00a0"}</span>
          <span style={{ color: "#8bbfd8" }}>Simplified.</span>
        </div>
        <div style={{ fontSize: 32, marginTop: 28, color: "#b9d3e2" }}>
          {"Buy cover in minutes, then keep your car's dates in one place."}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 26,
          color: "#9fb8ca",
        }}
      >
        <div>{new URL(SITE_URL).host}</div>
        <div>{`by ${OPERATOR.shortName}`}</div>
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
