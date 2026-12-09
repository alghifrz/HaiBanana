"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        setError(data?.error ?? "Login gagal");
        return;
      }

      const next = searchParams.get("next") ?? "/admin";
      router.replace(next);
      router.refresh();
    } catch {
      setError("Tidak bisa terhubung ke server");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-16">
      <h1 className="font-display text-3xl text-primary">Admin Haibanana</h1>
      <p className="mt-2 text-sm text-stone">
        Masukkan password dari variabel lingkungan{" "}
        <code className="rounded bg-ink/5 px-1">ADMIN_PASSWORD</code>.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <label className="block text-sm">
          <span className="font-medium text-ink">Password</span>
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-xl border border-ink/12 bg-white px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
          />
        </label>

        {error ? (
          <p className="text-sm text-red-700" role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-2xl bg-primary py-3 text-sm font-medium text-cream hover:bg-ink disabled:opacity-60"
        >
          {isSubmitting ? "Memproses…" : "Masuk"}
        </button>
      </form>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<p className="px-4 py-16 text-sm text-stone">Memuat…</p>}>
      <AdminLoginForm />
    </Suspense>
  );
}