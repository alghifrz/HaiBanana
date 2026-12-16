import type { SiteContent } from "@/types/site-content";

import siteBundle from "../../content/site.json";

const bundle = siteBundle as SiteContent;

/** @deprecated Prefer readSiteContent() on the server or useSiteContent() in client components. */
export const site = bundle.site;
export const location = bundle.location;
export const whatsapp = bundle.whatsapp;
export const whatsapp2 = bundle.whatsapp2;
export const navItems = bundle.navItems;
export const hero = bundle.hero;
export const about = bundle.about;
export const aboutValues = bundle.aboutValues;
export const processSection = bundle.processSection;
export const processSteps = bundle.processSteps;
export const partnership = bundle.partnership;
export const partnershipBenefits = bundle.partnershipBenefits;
export const contactChannels = bundle.contactChannels;

export function getSiteUrl(fallbackUrl?: string) {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL;
  const base = fromEnv ?? fallbackUrl ?? bundle.site.url;
  return base.replace(/\/$/, "");
}