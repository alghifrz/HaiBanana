import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { isAdminSessionValid } from "@/lib/admin/require-session";
import { readSiteContent, writeSiteContent } from "@/lib/content/store";
import type { SiteContent } from "@/types/site-content";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAdminSessionValid())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const content = await readSiteContent();
  return NextResponse.json(content);
}

export async function PUT(request: Request) {
  if (!(await isAdminSessionValid())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: SiteContent;

  try {
    body = (await request.json()) as SiteContent;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body?.site?.name || !Array.isArray(body.navItems)) {
    return NextResponse.json({ error: "Struktur konten tidak valid" }, { status: 400 });
  }

  await writeSiteContent(body);
  revalidatePath("/", "layout");

  return NextResponse.json({ ok: true });
}