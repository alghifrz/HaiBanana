import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/data/site";
import { readProducts, readSiteContent } from "@/lib/content/store";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ site }, products] = await Promise.all([
    readSiteContent(),
    readProducts(),
  ]);
  const base = getSiteUrl(site.url);

  return [
    {
      url: base,
      changeFrequency: "monthly",
      priority: 1,
      images: [
        `${base}/images/hero/hero-banner.webp`,
        `${base}/images/brand/logo-haibanana.webp`,
        ...products.map((product) => `${base}${product.image}`),
      ],
    },
  ];
}