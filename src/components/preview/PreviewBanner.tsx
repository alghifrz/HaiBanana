import Link from "next/link";

import { PreviewBannerActions } from "@/components/preview/PreviewBannerActions";
import { isPreviewActive } from "@/lib/admin/preview";

export async function PreviewBanner() {
  if (!(await isPreviewActive())) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-0 top-0 z-60 border-b border-secondary/50 bg-secondary px-4 py-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] text-ink shadow-sm"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium">
          Mode pratinjau — perubahan di editor belum dipublikasikan.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin"
            className="rounded-lg border border-ink/20 bg-cream/80 px-3 py-1.5 text-xs font-medium hover:bg-cream"
          >
            Kembali ke editor
          </Link>
          <PreviewBannerActions />
        </div>
      </div>
    </div>
  );
}
