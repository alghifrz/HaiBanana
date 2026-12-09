"use client";

export function PreviewBannerActions() {
  async function exitPreview() {
    await fetch("/api/admin/preview/exit", { method: "POST" });
    window.location.href = "/";
  }

  return (
    <button
      type="button"
      onClick={() => void exitPreview()}
      className="rounded-lg border border-ink/20 bg-white px-3 py-1.5 text-xs font-medium hover:bg-cream"
    >
      Lihat versi publik
    </button>
  );
}