import type { Product } from "./quotes";

// One source for the URLs, names, and copy search engines read.

export const SITE_URL = "https://zionsystems.dev";
export const SITE_NAME = "Zion Systems & Build";
export const SITE_DESCRIPTION =
  "AI and technology for the Kingdom: AI agents, software, IT, and marketing for churches, ministries, and nonprofits. About 45% less than a typical agency.";

// What each demo is, in the words people search with. `category` goes in the
// page title; `summary` opens the meta description.
export const PRODUCT_SEO: Record<Product["id"], { category: string; summary: string }> = {
  "church-os": {
    category: "church management software",
    summary: "Church management software: members, giving, check-in, volunteers, and a member app.",
  },
  pipeline: {
    category: "church guest follow-up",
    summary: "Guest follow-up for churches: one shared inbox, automated texts and emails, AI-suggested next steps.",
  },
  sermon: {
    category: "sermon preparation software",
    summary: "Sermon prep in one place: series, outlines, slides, handouts, and a searchable archive.",
  },
  "bible-study": {
    category: "small group management",
    summary: "Small group software: groups, attendance, reading plans, leader check-ins, and a group finder.",
  },
  hris: {
    category: "church HR and payroll",
    summary: "HR for churches: staff profiles, payroll, leave, onboarding, and staff self-service.",
  },
  hubspot: {
    category: "HubSpot CRM for nonprofits",
    summary: "HubSpot set up for NGOs: donor pipelines, email automation, website forms, and dashboards.",
  },
  donors: {
    category: "donor management software",
    summary: "Donor management for nonprofits: gifts, giving pages, campaigns, grants, and impact reports.",
  },
  erp: {
    category: "ERP for small businesses",
    summary: "ERP for small businesses: inventory, sales, purchasing, invoicing, and payroll, synced with Xero or QuickBooks.",
  },
  store: {
    category: "online store software",
    summary: "Online store with GCash and Maya checkout, courier shipping, promos, and pop-up POS.",
  },
  sentiment: {
    category: "social media sentiment analysis",
    summary: "Social listening in 24 languages: topics, emotions, crisis alerts, and competitor benchmarks.",
  },
};

const ORGANIZATION_ID = `${SITE_URL}/#organization`;

// Home page structured data: who Zion is, and the site's name for search results.
export const HOME_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: SITE_NAME,
      alternateName: "Zion Systems",
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
      email: "support@zionsystems.dev",
      telephone: "+63 908 890 1896",
      slogan: "Frameworks for a higher purpose",
      description: "AI and technology for the Kingdom: AI agents, software, IT, and marketing for churches, ministries, nonprofits, and faith-driven businesses.",
      address: { "@type": "PostalAddress", addressLocality: "Manila", addressCountry: "PH" },
      knowsAbout: ["AI agents", "Custom software", "Church management software", "Managed IT services", "Cybersecurity", "Digital marketing", "UI/UX design"],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      alternateName: "Zion Systems",
      url: SITE_URL,
      publisher: { "@id": ORGANIZATION_ID },
    },
  ],
};

// Breadcrumbs for a demo page: Home › <product> demo.
export const demoJsonLd = (name: string, url: string) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: `${name} demo`, item: url },
  ],
});

// Serializes structured data for a <script type="application/ld+json">,
// escaping "<" so no string can close the tag.
export const jsonLdHtml = (data: object) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });
