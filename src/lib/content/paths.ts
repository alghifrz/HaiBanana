import path from "node:path";

export function getContentDir() {
  return path.join(process.cwd(), "content");
}

export function getSiteContentPath() {
  return path.join(getContentDir(), "site.json");
}

export function getProductsContentPath() {
  return path.join(getContentDir(), "products.json");
}

export function getPreviewSiteContentPath() {
  return path.join(getContentDir(), ".preview-site.json");
}

export function getPreviewProductsContentPath() {
  return path.join(getContentDir(), ".preview-products.json");
}