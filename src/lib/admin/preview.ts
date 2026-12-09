import "server-only";

import { cookies } from "next/headers";

import { isAdminSessionValid } from "@/lib/admin/require-session";

export const PREVIEW_MODE_COOKIE = "haibanana_preview_mode";

export const previewModeCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 2 * 60 * 60,
};

/** Draft preview is only shown when admin is logged in and preview cookie is set. */
export async function isPreviewActive() {
  const cookieStore = await cookies();
  if (cookieStore.get(PREVIEW_MODE_COOKIE)?.value !== "1") return false;
  return isAdminSessionValid();
}