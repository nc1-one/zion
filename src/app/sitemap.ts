import type { MetadataRoute } from "next";
import { demoPath } from "@/components/products/showcase";
import { PRODUCTS } from "@/lib/quotes";
import { SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/ai`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.9 },
    ...PRODUCTS.map((p) => ({ url: `${SITE_URL}${demoPath(p.id)}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
