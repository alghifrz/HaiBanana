import type { Metadata, Viewport } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSiteUrl } from "@/data/site";
import { readSiteContent } from "@/lib/content/store";
import "./globals.css";

export const dynamic = "force-dynamic";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
});

export const viewport: Viewport = {
  themeColor: "#faf7ef",
};

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await readSiteContent();
  const siteUrl = getSiteUrl(site.url);
  const title = `${site.name} | ${site.title}`;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s | ${site.name}`,
    },
    description: site.description,
    keywords: [...site.keywords],
    applicationName: site.name,
    authors: [{ name: site.name, url: siteUrl }],
    creator: site.name,
    publisher: site.name,
    category: "agriculture",
    icons: {
      icon: [
        { url: "/images/brand/icon.png", type: "image/png", sizes: "192x192" },
        { url: "/images/brand/icon.png", type: "image/png", sizes: "32x32" },
      ],
      shortcut: "/images/brand/icon.png",
      apple: "/images/brand/icon.png",
    },
    alternates: {
      canonical: "/",
      languages: {
        "id-ID": "/",
        "x-default": "/",
      },
    },
    openGraph: {
      type: "website",
      locale: site.locale,
      url: "/",
      siteName: site.name,
      title,
      description: site.description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: site.description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    other: {
      "geo.region": "ID-JI",
      "geo.placename": "Jombang, Jawa Timur",
    },
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <JsonLd />
        <noscript>
          <style>{`[data-reveal]{opacity:1;transform:none}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
