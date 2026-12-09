import type { SiteContent } from "@/types/site-content";
import type { Product } from "@/types/product";
import { getSiteUrl } from "@/data/site";

function absoluteUrl(siteUrl: string, path: string) {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

export function buildJsonLd(siteContent: SiteContent, products: Product[]) {
  const { site, location, contactChannels } = siteContent;
  const siteUrl = getSiteUrl(site.url);

  const email = contactChannels.find((channel) => channel.label === "Email")?.value;
  const telephone = contactChannels.find((channel) => channel.label === "Telepon")?.value;
  const logo = absoluteUrl(siteUrl, "/images/brand/logo-haibanana.webp");

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "LocalBusiness"],
        "@id": `${siteUrl}/#organization`,
        name: site.name,
        url: siteUrl,
        logo,
        image: logo,
        description: site.description,
        email,
        telephone,
        address: {
          "@type": "PostalAddress",
          streetAddress: location.streetAddress,
          addressLocality: location.addressLocality,
          addressRegion: location.addressRegion,
          addressCountry: location.addressCountry,
        },
        areaServed: ["Jombang", "Jawa Timur", "Indonesia"],
        knowsAbout: [
          "Rantai pasok pisang Cavendish",
          "Supplier pisang Jombang",
          "Pisang Grade A, B, dan C",
          "Frozen banana",
          "Pisang untuk ritel, F&B, dan UMKM",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: site.name,
        description: site.description,
        inLanguage: "id-ID",
        publisher: { "@id": `${siteUrl}/#organization` },
      },
      {
        "@type": "WebPage",
        "@id": `${siteUrl}/#webpage`,
        url: siteUrl,
        name: `${site.name} | ${site.title}`,
        description: site.description,
        inLanguage: "id-ID",
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: { "@id": `${siteUrl}/#organization` },
        primaryImageOfPage: absoluteUrl(siteUrl, "/images/hero/hero-banner.webp"),
      },
      {
        "@type": "ItemList",
        "@id": `${siteUrl}/#products`,
        name: "Produk Pisang Haibanana",
        url: `${siteUrl}/#product`,
        numberOfItems: products.length,
        // Bukan @type Product — Google Product snippets wajib offers/price.
        // Katalog B2B tanpa harga publik; ItemList + Thing cukup untuk konteks, tanpa error GSC.
        itemListElement: products.map((product, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Thing",
            "@id": `${siteUrl}/#product-${product.id}`,
            name: product.name,
            description: product.description,
            image: absoluteUrl(siteUrl, product.image),
          },
        })),
      },
    ],
  };
}