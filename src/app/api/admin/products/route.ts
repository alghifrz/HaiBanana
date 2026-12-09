import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { isAdminSessionValid } from "@/lib/admin/require-session";
import { readProducts, writeProducts } from "@/lib/content/store";
import type { Product } from "@/types/product";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAdminSessionValid())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const products = await readProducts();
  return NextResponse.json(products);
}

export async function PUT(request: Request) {
  if (!(await isAdminSessionValid())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Product[];

  try {
    body = (await request.json()) as Product[];
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!Array.isArray(body) || body.some((item) => !item?.id || !item?.name)) {
    return NextResponse.json({ error: "Daftar produk tidak valid" }, { status: 400 });
  }

  await writeProducts(body);
  revalidatePath("/", "layout");

  return NextResponse.json({ ok: true });
}