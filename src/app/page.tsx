import type { Metadata } from "next";
import { Navbar } from "@/components/shared/Navbar";
import { AssessmentProvider } from "@/components/assessment/AssessmentProvider";
import { Assessment } from "@/components/assessment/Assessment";
import { Value } from "@/components/sections/Value";
import { Products } from "@/components/sections/Products";
import { AIDevelopment } from "@/components/sections/AIDevelopment";
import { Offerings } from "@/components/sections/Offerings";
import { Portfolio } from "@/components/sections/Portfolio";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/shared/Footer";
import { ZionAgent } from "@/components/agent/ZionAgent";
import { CurrencyProvider } from "@/components/ui/Currency";
import { getUsdPhpRate } from "@/lib/fx";
import { HOME_JSON_LD, jsonLdHtml } from "@/lib/seo";

// Refresh daily so peso prices follow the exchange rate.
export const revalidate = 86400;

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const rate = await getUsdPhpRate();
  return (
    <CurrencyProvider rate={rate}>
      <AssessmentProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(HOME_JSON_LD)} />
        <Navbar />
        <main className="min-h-screen">
          <Assessment />
          <Value />
          <Products />
          <AIDevelopment />
          <Offerings />
          <Portfolio />
          <About />
          <Contact />
        </main>
        <Footer />
        <ZionAgent />
      </AssessmentProvider>
    </CurrencyProvider>
  );
}
