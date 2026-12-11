import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoShell } from "@/components/products/DemoShell";
import { demoPath } from "@/components/products/showcase";
import { BibleStudyPrototype } from "@/components/products/bible-study";
import { ChurchOSPrototype } from "@/components/products/church-os";
import { DonorsPrototype } from "@/components/products/donors";
import { ErpPrototype } from "@/components/products/erp";
import { ChurchHRISPrototype } from "@/components/products/hris";
import { HubSpotPrototype } from "@/components/products/hubspot";
import { AIPipelinePrototype } from "@/components/products/pipeline";
import { SentimentPrototype } from "@/components/products/sentiment";
import { SermonMakerPrototype } from "@/components/products/sermon";
import { StorePrototype } from "@/components/products/store";
import { PRODUCTS, type Product } from "@/lib/quotes";
import { PRODUCT_SEO, SITE_NAME, SITE_URL, demoJsonLd, jsonLdHtml } from "@/lib/seo";

// Only the app on this page ships to the browser.
const APPS: Record<Product["id"], React.ComponentType> = {
  "church-os": ChurchOSPrototype,
  pipeline: AIPipelinePrototype,
  sermon: SermonMakerPrototype,
  "bible-study": BibleStudyPrototype,
  hris: ChurchHRISPrototype,
  hubspot: HubSpotPrototype,
  donors: DonorsPrototype,
  erp: ErpPrototype,
  store: StorePrototype,
  sentiment: SentimentPrototype,
};

export const dynamicParams = false;

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ product: p.id }));
}

const find = (id: string) => PRODUCTS.find((p) => p.id === id);

export async function generateMetadata(props: { params: Promise<{ product: string }> }): Promise<Metadata> {
  const product = find((await props.params).product);
  if (!product) return {};
  const { category, summary } = PRODUCT_SEO[product.id];
  const title = `${product.name} demo: ${category}`;
  const description = `${summary} Try the live demo with sample data.`;
  return {
    title,
    description,
    alternates: { canonical: demoPath(product.id) },
    openGraph: { type: "website", url: demoPath(product.id), siteName: SITE_NAME, title: `${title} · ${SITE_NAME}`, description },
    twitter: { card: "summary_large_image", title: `${title} · ${SITE_NAME}`, description },
  };
}

export default async function DemoPage(props: { params: Promise<{ product: string }> }) {
  const product = find((await props.params).product);
  if (!product) notFound();
  const App = APPS[product.id];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(demoJsonLd(product.name, `${SITE_URL}${demoPath(product.id)}`))} />
      <DemoShell product={{ id: product.id, name: product.name }}>
        <App />
      </DemoShell>
    </>
  );
}
