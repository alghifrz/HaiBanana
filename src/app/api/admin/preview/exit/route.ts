import { NextResponse } from "next/server";

import { PREVIEW_MODE_COOKIE } from "@/lib/admin/preview";
import { isAdminSessionValid } from "@/lib/admin/require-session";
import { clearPreviewDraft } from "@/lib/content/store";

export const runtime = "nodejs";

export async function POST() {
  if (!(await isAdminSessionValid())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await clearPreviewDraft();

  const response = NextResponse.json({ ok: true });
  response.cookies.set(PREVIEW_MODE_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}