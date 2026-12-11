import React from "react";

// Section headings render as plain type: no scroll-triggered fades.
export function SectionHeading({ text, className, as = "h2" }: { text: React.ReactNode; className?: string; as?: "h1" | "h2" }) {
  const Tag = as;
  return <Tag className={className}>{text}</Tag>;
}
