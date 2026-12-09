import { buildJsonLd } from "@/lib/json-ld";
import { readProducts, readSiteContent } from "@/lib/content/store";

export async function JsonLd() {
  const [siteContent, products] = await Promise.all([
    readSiteContent(),
    readProducts(),
  ]);
  const json = buildJsonLd(siteContent, products);

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(json).replace(/</g, "\\u003c"),
      }}
    />
  );
}