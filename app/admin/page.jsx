"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { adminApi, API_BASE } from "@/lib/adminApi";

export default function AdminDashboard() {
  const [summary, setSummary] = useState(null);
  const [models, setModels] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([adminApi.summary(), adminApi.models()])
      .then(([s, m]) => {
        setSummary(s);
        setModels(m || []);
      })
      .catch((e) => setError(e.message));
  }, []);

  if (error)
    return <p className="rounded-2xl bg-clay/10 p-5 text-clay">{error}</p>;
  if (!summary) return <p className="text-ink-soft">Loading…</p>;

  const low = models.filter((m) => m.total_stock <= 1);

  const cards = [
    [summary.in_stock, "units in stock"],
    [summary.sold_this_month, "sold this month"],
    [summary.models, "catalog models"],
    [summary.variants, "colour variants"],
  ];

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([n, label]) => (
          <div key={label} className="rounded-[2rem] bg-white p-7 text-center ring-1 ring-ink/5">
            <p className="font-serif text-5xl text-clay">{n}</p>
            <p className="mt-1 text-sm text-ink-soft">{label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-[2rem] bg-white p-7 ring-1 ring-ink/5">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl">Stock by model</h2>
          <Link href="/admin/stock" className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-cream">
            + Log new stock
          </Link>
        </div>
        <div className="mt-5 divide-y divide-ink/5">
          {models.map((m) => (
            <div key={m.id} className="flex items-center gap-4 py-3">
              {m.variants[0]?.images[0] ? (
                <img
                  src={`${API_BASE}${m.variants[0].images[0]}`}
                  alt=""
                  className="h-12 w-16 rounded-lg object-cover"
                />
              ) : (
                <div className="h-12 w-16 rounded-lg bg-cream-dark" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{m.name}</p>
                <p className="text-xs text-ink-soft">
                  {m.variants.map((v) => `${v.color}: ${v.in_stock}`).join(" · ")}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  m.total_stock === 0
                    ? "bg-clay/15 text-clay"
                    : m.total_stock <= 1
                      ? "bg-amber-brand/40 text-ink"
                      : "bg-sage/15 text-sage"
                }`}
              >
                {m.total_stock} in stock
              </span>
            </div>
          ))}
        </div>
      </div>

      {low.length > 0 && (
        <div className="rounded-[2rem] bg-amber-brand/30 p-6 text-sm">
          <span className="font-semibold">Restock soon:</span>{" "}
          {low.map((m) => m.name).join(", ")}
        </div>
      )}
    </div>
  );
}
