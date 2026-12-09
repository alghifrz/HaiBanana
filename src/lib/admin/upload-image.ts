import "server-only";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const MAX_BYTES = 5 * 1024 * 1024;

const ALLOWED_TYPES = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["image/gif", ".gif"],
]);

function sanitizeBaseName(name: string) {
  const base = name.replace(/\.[^.]+$/, "").toLowerCase();
  const safe = base.replace(/[^a-z0-9-_]+/g, "-").replace(/^-+|-+$/g, "");
  return safe.slice(0, 48) || "gambar";
}

export async function saveUploadedImage(file: File) {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("Tipe file tidak didukung. Gunakan JPG, PNG, WebP, atau GIF.");
  }

  if (file.size > MAX_BYTES) {
    throw new Error("Ukuran file maksimal 5 MB.");
  }

  const ext = ALLOWED_TYPES.get(file.type)!;
  const filename = `${Date.now()}-${sanitizeBaseName(file.name)}${ext}`;
  const uploadDir = path.join(process.cwd(), "public", "images", "uploads");
  await mkdir(uploadDir, { recursive: true });

  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(uploadDir, filename), buffer);

  return `/images/uploads/${filename}`;
}