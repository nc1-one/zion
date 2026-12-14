export const NAV_LINKS = [
  { name: "AI agents", href: "#ai" },
  { name: "Services", href: "#offerings" },
  { name: "Work", href: "#work" },
  { name: "Zion Suite", href: "#products" },
  { name: "About", href: "#about" },
  { name: "Contact", href: "#contact" },
];

// From another page, home sections need the home path, and AI agents has its own page.
export const navLinks = (home: boolean) =>
  home ? NAV_LINKS : NAV_LINKS.map((link) => ({ ...link, href: link.href === "#ai" ? "/ai" : `/${link.href}` }));
