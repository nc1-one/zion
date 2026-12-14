import type { Metadata } from "next";
import { Schibsted_Grotesk, JetBrains_Mono, Cormorant_Garamond, Inter } from "next/font/google";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

// Marketing type: one grotesk for headings and text.
const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
});

// Only the heading/body face is preloaded; the rest load when first used.
const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500"],
  preload: false,
});

// Product prototypes use Inter, like most real business software.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  preload: false,
});

// The wordmark keeps Zion's serif.
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["600", "700"],
  preload: false,
});

// The canonical URL is set per page: one set here would point every page at the home page.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `AI and technology for churches and ministries · ${SITE_NAME}`, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE_NAME,
    locale: "en_US",
    title: "Know what to build before you build it.",
    description: SITE_DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: "Know what to build before you build it.", description: SITE_DESCRIPTION },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${schibsted.variable} ${jetbrains.variable} ${cormorant.variable} ${inter.variable} scroll-smooth`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
