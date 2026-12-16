import type {
  ContactChannel,
  NavItem,
  PartnershipBenefit,
  ProcessStep,
  ValueItem,
} from "@/types/content";

export interface SiteMeta {
  name: string;
  tagline: string;
  title: string;
  description: string;
  url: string;
  locale: string;
  keywords: string[];
}

export interface LocationInfo {
  streetAddress: string;
  addressLocality: string;
  addressRegion: string;
  addressCountry: string;
  formatted: string;
  mapUrl: string;
  mapEmbedUrl: string;
}

export interface WhatsappLink {
  label: string;
  number: string;
  href: string;
}

export interface WhatsappLink2 {
  label: string;
  number: string;
  href: string;
}

export interface HeroContent {
  headline: { text: string; tone: "primary" | "accent" }[];
  description: string;
  image: { src: string; alt: string };
}

export interface AboutContent {
  title: string;
  lead: string;
  description: string;
}

export interface SectionCopy {
  title: string;
  description: string;
}

export interface SiteContent {
  site: SiteMeta;
  location: LocationInfo;
  whatsapp: WhatsappLink;
  whatsapp2: WhatsappLink2;
  navItems: NavItem[];
  hero: HeroContent;
  about: AboutContent;
  aboutValues: ValueItem[];
  processSection: SectionCopy;
  processSteps: ProcessStep[];
  partnership: SectionCopy;
  partnershipBenefits: PartnershipBenefit[];
  contactChannels: ContactChannel[];
}