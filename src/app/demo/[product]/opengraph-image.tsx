import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SHOWCASE } from "@/components/products/showcase";
import { PRODUCTS } from "@/lib/quotes";
import { PRODUCT_SEO } from "@/lib/seo";

export const alt = "Live demo of a Zion Systems & Build app";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ product: p.id }));
}

// A demo's share card: the app's name and what it is, in its own accent color.
export default async function Image({ params }: { params: Promise<{ product: string }> }) {
  const { product: id } = await params;
  const product = PRODUCTS.find((p) => p.id === id) ?? PRODUCTS[0];
  const accent = SHOWCASE[product.id].accent;
  const { category } = PRODUCT_SEO[product.id];
  const logo = await readFile(join(process.cwd(), "public/logo.png"), "base64");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "72px 80px", background: "#0A0C10", color: "#F2F0EB" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <img src={`data:image/png;base64,${logo}`} width={56} height={56} alt="" />
          <div style={{ display: "flex", fontSize: 32, fontWeight: 700 }}>
            Zion<span style={{ color: "#E0B95C", marginLeft: 10 }}>Systems &amp; Build</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", alignSelf: "flex-start", padding: "8px 18px", borderRadius: 999, background: accent, color: "#FFFFFF", fontSize: 26, fontWeight: 600 }}>Live demo</div>
          <div style={{ fontSize: 96, fontWeight: 700, lineHeight: 1, letterSpacing: -3 }}>{product.name}</div>
          <div style={{ fontSize: 36, color: "#9EA5AF", maxWidth: 960 }}>{category.charAt(0).toUpperCase() + category.slice(1)}</div>
        </div>
        <div style={{ display: "flex", height: 6, width: 160, background: "#D9AE4F", borderRadius: 3 }} />
      </div>
    ),
    { ...size },
  );
}
