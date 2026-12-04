"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/reviews/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    }).catch(() => null);
    const out = await res?.json().catch(() => null);
    if (res?.ok && out?.success) {
      router.refresh();
      return;
    }
    setError(out?.message || "Couldn't log in. Please try again.");
    setBusy(false);
  }

  return (
    <div className="container-px mx-auto max-w-md pt-32 pb-24 text-halide">
      <p className="inline-flex rounded-full bg-kodak px-3 py-1 text-xs font-bold uppercase tracking-[0.15em] text-darkroom">
        Staging only
      </p>
      <h1 className="display mt-5 text-4xl">Review moderation</h1>
      <form onSubmit={submit} className="mt-8 space-y-4">
        <label className="block">
          <span className="text-xs font-bold uppercase tracking-[0.15em] text-halide/60">Password</span>
          <input
            type="password"
            autoFocus
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-2 w-full rounded-xl border-2 border-halide/20 bg-darkroom-deep px-4 py-3 text-halide outline-none focus:border-kodak"
          />
        </label>
        {error && <p className="text-sm font-medium text-red-300">{error}</p>}
        <button
          type="submit"
          disabled={busy || !password}
          className="w-full rounded-full bg-kodak px-6 py-3.5 font-bold text-darkroom transition-opacity disabled:opacity-50"
        >
          {busy ? "Checking…" : "Log in"}
        </button>
      </form>
    </div>
  );
}
