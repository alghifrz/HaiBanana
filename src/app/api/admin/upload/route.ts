import { NextResponse } from "next/server";

import { saveUploadedImage } from "@/lib/admin/upload-image";
import { isAdminSessionValid } from "@/lib/admin/require-session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!(await isAdminSessionValid())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Form tidak valid" }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File tidak ditemukan" }, { status: 400 });
  }

  try {
    const path = await saveUploadedImage(file);
    return NextResponse.json({ path });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload gagal";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}