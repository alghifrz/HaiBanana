import "server-only";

import { readFile, rm, writeFile } from "node:fs/promises";
import { unstable_noStore as noStore } from "next/cache";

import { isPreviewActive } from "@/lib/admin/preview";
import type { SiteContent } from "@/types/site-content";
import type { Product } from "@/types/product";
import {
  getPreviewProductsContentPath,
  getPreviewSiteContentPath,
  getProductsContentPath,
  getSiteContentPath,
} from "@/lib/content/paths";

export async function readSiteContent(): Promise<SiteContent> {
  if (await isPreviewActive()) {
    noStore();
    try {
      const raw = await readFile(getPreviewSiteContentPath(), "utf8");
      return JSON.parse(raw) as SiteContent;
    } catch {
      // Fall back to published file if draft is missing.
    }
  }

  const raw = await readFile(getSiteContentPath(), "utf8");
  return JSON.parse(raw) as SiteContent;
}

export async function writeSiteContent(content: SiteContent) {
  const json = `${JSON.stringify(content, null, 2)}\n`;
  await writeFile(getSiteContentPath(), json, "utf8");
}

export async function readProducts(): Promise<Product[]> {
  if (await isPreviewActive()) {
    noStore();
    try {
      const raw = await readFile(getPreviewProductsContentPath(), "utf8");
      return JSON.parse(raw) as Product[];
    } catch {
      // Fall back to published file if draft is missing.
    }
  }

  const raw = await readFile(getProductsContentPath(), "utf8");
  return JSON.parse(raw) as Product[];
}

export async function writeProducts(products: Product[]) {
  const json = `${JSON.stringify(products, null, 2)}\n`;
  await writeFile(getProductsContentPath(), json, "utf8");
}

export async function writePreviewDraft(site: SiteContent, products: Product[]) {
  const siteJson = `${JSON.stringify(site, null, 2)}\n`;
  const productsJson = `${JSON.stringify(products, null, 2)}\n`;
  await writeFile(getPreviewSiteContentPath(), siteJson, "utf8");
  await writeFile(getPreviewProductsContentPath(), productsJson, "utf8");
}

export async function clearPreviewDraft() {
  await Promise.allSettled([
    rm(getPreviewSiteContentPath(), { force: true }),
    rm(getPreviewProductsContentPath(), { force: true }),
  ]);
}