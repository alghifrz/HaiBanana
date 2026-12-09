import type { Product } from "@/types/product";

import productsJson from "../../content/products.json";

/**
 * Product catalog. Prefer readProducts() on the server for edits to appear without rebuild.
 */
export const products = productsJson as Product[];