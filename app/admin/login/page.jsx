"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { adminApi } from "@/lib/adminApi";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await adminApi.login(username, password);
      router.replace("/admin");
    } catch (err) {
      setError(
        err.status === 401
          ? "Wrong username or password."
          : "Can't reach the API — is it running on port 8080?"
      );
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4">
      <p className="text-center text-xs font-semibold uppercase tracking-widest text-clay">
        RomeIT Admin
      </p>
      <h1 className="mt-2 text-center font-serif text-4xl">Sign in</h1>

      <form onSubmit={submit} className="mt-8 space-y-4 rounded-[2rem] bg-white p-8 ring-1 ring-ink/5">
        <label className="block">
          <span className="text-sm font-semibold">Username</span>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            required
            className="mt-1.5 w-full rounded-full bg-cream px-5 py-3 outline-none ring-1 ring-ink/10 focus:ring-2 focus:ring-ink"
          />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
            className="mt-1.5 w-full rounded-full bg-cream px-5 py-3 outline-none ring-1 ring-ink/10 focus:ring-2 focus:ring-ink"
          />
        </label>
        {error && (
          <p className="rounded-2xl bg-clay/10 px-4 py-3 text-sm font-medium text-clay">{error}</p>
        )}
        <button
          disabled={busy}
          className="w-full rounded-full bg-ink px-6 py-3.5 font-semibold text-cream transition hover:bg-night disabled:opacity-60"
        >
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
