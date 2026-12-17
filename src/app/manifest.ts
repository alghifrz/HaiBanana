import type { MetadataRoute } from "next";

import { readSiteContent } from "@/lib/content/store";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { site } = await readSiteContent();
  return {
    name: site.name,
    short_name: site.name,
    description: site.description,
    start_url: "/",
    display: "standalone",
    background_color: "#faf7ef",
    theme_color: "#28592f",
    lang: "id",
    icons: [
      {
        src: "/images/brand/icon.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/images/brand/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
