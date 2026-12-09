import { NextResponse } from "next/server";

import {
  PREVIEW_MODE_COOKIE,
  previewModeCookieOptions,
} from "@/lib/admin/preview";
import { isAdminSessionValid } from "@/lib/admin/require-session";
import { writePreviewDraft } from "@/lib/content/store";
import type { SiteContent } from "@/types/site-content";
import type { Product } from "@/types/product";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!(await isAdminSessionValid())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { site?: SiteContent; products?: Product[] };

  try {
    body = (await request.json()) as { site?: SiteContent; products?: Product[] };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.site?.site?.name || !Array.isArray(body.products)) {
    return NextResponse.json({ error: "Payload pratinjau tidak lengkap" }, { status: 400 });
  }

  await writePreviewDraft(body.site, body.products);

  const response = NextResponse.json({ ok: true });
  response.cookies.set(PREVIEW_MODE_COOKIE, "1", previewModeCookieOptions);
  return response;
}