"use client";

import { createContext, useContext } from "react";

import type { SiteContent } from "@/types/site-content";
import type { Product } from "@/types/product";

export interface PublicContent {
  site: SiteContent;
  products: Product[];
}

const PublicContentContext = createContext<PublicContent | null>(null);

export function PublicContentProvider({
  value,
  children,
}: {
  value: PublicContent;
  children: React.ReactNode;
}) {
  return (
    <PublicContentContext.Provider value={value}>
      {children}
    </PublicContentContext.Provider>
  );
}

export function usePublicContent() {
  const value = useContext(PublicContentContext);
  if (!value) {
    throw new Error("usePublicContent must be used within PublicContentProvider");
  }
  return value;
}