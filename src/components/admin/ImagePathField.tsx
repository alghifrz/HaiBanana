"use client";

import { useId, useState } from "react";

const fieldClass =
  "mt-1 w-full rounded-xl border border-ink/12 bg-white px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none";

interface ImagePathFieldProps {
  value: string;
  onChange: (path: string) => void;
  label?: string;
}

export function ImagePathField({ value, onChange, label = "Gambar" }: ImagePathFieldProps) {
  const inputId = useId();
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleFileChange(file: File | undefined) {
    if (!file) return;
    setUploadError(null);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { path?: string; error?: string };
      if (!res.ok || !data.path) {
        throw new Error(data.error ?? "Upload gagal");
      }
      onChange(data.path);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Upload gagal");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm" htmlFor={inputId}>
        <span className="font-medium text-ink">{label} (path)</span>
        <input
          id={inputId}
          className={fieldClass}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/..."
        />
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <label className="cursor-pointer rounded-xl border border-ink/15 bg-cream px-3 py-2 text-xs font-medium text-ink hover:bg-ink/5">
          {uploading ? "Mengunggah…" : "Upload gambar baru"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            disabled={uploading}
            onChange={(e) => {
              void handleFileChange(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
        {value ? (
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-primary underline-offset-2 hover:underline"
          >
            Pratinjau
          </a>
        ) : null}
      </div>

      {value ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={value}
          alt=""
          className="h-24 w-auto max-w-full rounded-lg border border-ink/10 object-cover"
        />
      ) : null}

      {uploadError ? (
        <p className="text-xs text-red-700" role="alert">
          {uploadError}
        </p>
      ) : null}
    </div>
  );
}