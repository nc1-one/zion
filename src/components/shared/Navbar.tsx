"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_LINKS, navLinks } from "./nav-links";

// Jump to the assessment and put the cursor in the website field.
function focusAssessment(e: React.MouseEvent) {
  const input = document.getElementById("site-url");
  if (!input) return;
  e.preventDefault();
  document.getElementById("assessment")?.scrollIntoView({ behavior: "smooth" });
  window.setTimeout(() => input.focus({ preventScroll: true }), 500);
}

// On other pages (home = false) the links lead back to the home page's sections.
export function Navbar({ home = true }: { home?: boolean }) {
  const links = navLinks(home);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  // Track which section is on screen so the underline can follow it.
  useEffect(() => {
    if (!home) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(`#${entry.target.id}`);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    // The hero and Why Zion have no nav link; watching them clears the underline there.
    for (const href of ["#assessment", "#why", ...NAV_LINKS.map((link) => link.href)]) {
      const el = document.querySelector(href);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [home]);
  const current = home ? active : "/ai";

  const [hidden, setHidden] = useState(false);

  // Solid once scrolled; tucks away while scrolling down, returns on the way up.
  useEffect(() => {
    let last = window.scrollY;
    const handleScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 12);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 400);
        last = y;
      }
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  return (
    <>
      <nav
        className={cn(
          "fixed top-0 inset-x-0 z-50 h-[var(--nav-height)] flex items-center justify-between px-5 md:px-10 border-b transition-[background-color,border-color,transform] duration-300",
          isScrolled || isMenuOpen ? "bg-night/95 border-rule" : "bg-transparent border-transparent",
          hidden && !isMenuOpen && "-translate-y-full",
        )}
      >
        <a href={home ? "#assessment" : "/"} className="flex items-center gap-3 no-underline" onClick={() => setIsMenuOpen(false)}>
          <Image src="/logo.png" alt="" width={32} height={32} priority className="w-8 h-8 object-contain" />
          <span className="font-brand text-[1.3rem] font-bold leading-none text-ink">
            Zion <span className="text-gold-deep">Systems &amp; Build</span>
          </span>
        </a>

        <div className="hidden lg:flex items-center gap-1">
          {links.map((link) => (
            <a
              key={link.name}
              href={link.href}
              aria-current={current === link.href ? (home ? "location" : "page") : undefined}
              className={cn(
                "relative px-3 py-2 text-[0.88rem] font-medium transition-colors no-underline",
                current === link.href ? "text-ink" : "text-graphite hover:text-ink",
              )}
            >
              {link.name}
              {current === link.href && (
                <motion.span layoutId="nav-underline" className="absolute left-3 right-3 -bottom-0.5 h-px bg-ink" transition={{ type: "spring", stiffness: 420, damping: 36 }} />
              )}
            </a>
          ))}
          <a
            href={home ? "#assessment" : "/#assessment"}
            onClick={focusAssessment}
            className="ml-4 px-4 py-2 text-[0.88rem] font-semibold text-on-gold bg-gold rounded-lg hover:bg-gold-hover transition-colors no-underline"
          >
            Get a free scope
          </a>
        </div>

        <button
          type="button"
          className="lg:hidden w-10 h-10 -mr-2 flex items-center justify-center text-ink cursor-pointer"
          onClick={() => setIsMenuOpen((open) => !open)}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
        >
          {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      <div
        id="mobile-menu"
        className={cn(
          "fixed top-[var(--nav-height)] inset-x-0 bottom-0 z-40 bg-night flex flex-col px-5 py-6 lg:hidden transition-[opacity,transform] duration-300",
          isMenuOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2 pointer-events-none",
        )}
        inert={!isMenuOpen}
      >
        {links.map((link) => (
          <a
            key={link.name}
            href={link.href}
            onClick={() => setIsMenuOpen(false)}
            className="py-4 font-display text-[1.6rem] font-semibold tracking-[-0.03em] text-ink border-b border-rule no-underline"
          >
            {link.name}
          </a>
        ))}
        <a
          href={home ? "#assessment" : "/#assessment"}
          onClick={(e) => {
            setIsMenuOpen(false);
            focusAssessment(e);
          }}
          className="mt-6 text-center py-3.5 bg-gold text-on-gold font-semibold rounded-lg no-underline"
        >
          Get a free scope
        </a>
      </div>
    </>
  );
}
