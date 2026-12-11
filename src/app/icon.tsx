import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// A larger icon than favicon.ico, on Zion's dark stage so the thin gold lines
// stay legible where search results and browsers show it small.
export const size = { width: 192, height: 192 };
export const contentType = "image/png";

export default async function Icon() {
  const logo = await readFile(join(process.cwd(), "public/logo.png"), "base64");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0A0C10", borderRadius: 40 }}>
        <img src={`data:image/png;base64,${logo}`} width={150} height={150} alt="" />
      </div>
    ),
    { ...size },
  );
}
