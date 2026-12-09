"use client";

import Image from "next/image";

import { usePublicContent } from "@/context/PublicContentContext";

interface LogoProps {
  /** "dark" renders a white knockout for use on dark backgrounds. */
  tone?: "light" | "dark";
  priority?: boolean;
  className?: string;
}

export function Logo({ tone = "light", priority = false, className = "" }: LogoProps) {
  const {
    site: { site },
  } = usePublicContent();

  return (
    <Image
      src="/images/brand/logoW.webp"
      alt={`${site.name} — ${site.tagline}`}
      width={371}
      height={83}
      priority={priority}
      className={`h-8 w-auto md:h-10 ${tone === "dark" ? "brightness-0 invert" : ""} ${className}`.trim()}
    />
  );
}