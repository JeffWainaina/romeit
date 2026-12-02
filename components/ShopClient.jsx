"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { products as staticProducts } from "@/lib/products";
import ProductCard from "./ProductCard";

const BRANDS = ["All", "Apple", "Windows"];
const BUDGETS = [
  { label: "Any budget", value: 0 },
  { label: "Under 100K", value: 100000 },
  { label: "Under 150K", value: 150000 },
  { label: "Under 220K", value: 220000 },
];
const USES = [
  { label: "Any use", value: "" },
  { label: "Everyday", value: "everyday" },
  { label: "Creative", value: "creative" },
  { label: "Dev", value: "dev" },
  { label: "Gaming", value: "gaming" },
];

export default function ShopClient({ products: liveProducts, live = false }) {
  const products = liveProducts?.length ? liveProducts : staticProducts;
  const params = useSearchParams();
  const [brand, setBrand] = useState(params.get("brand") || "All");
  const [budget, setBudget] = useState(0);
  const [use, setUse] = useState(params.get("use") || "");

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (brand === "Apple" && p.brand !== "Apple") return false;
      if (brand === "Windows" && p.brand === "Apple") return false;
      if (budget && p.price > budget) return false;
      if (use && p.scores[use] < 8) return false;
      return true;
    });
  }, [products, brand, budget, use]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="max-w-2xl">
        <h1 className="font-serif text-4xl sm:text-5xl">Every machine, verified.</h1>
        <p className="mt-3 text-ink-soft">
          Each laptop below passed our 40-point inspection and ships with a 6-month
          warranty. Not sure where to start?{" "}
          <Link href="/quiz" className="font-semibold underline underline-offset-4">
            Take the finder quiz →
          </Link>
        </p>
      </div>

      {/* filters */}
      <div className="mt-8 flex flex-wrap gap-2">
        {BRANDS.map((b) => (
          <button
            key={b}
            onClick={() => setBrand(b)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              brand === b ? "bg-ink text-cream" : "bg-white ring-1 ring-ink/10 hover:bg-cream-dark"
            }`}
          >
            {b === "Windows" ? "Gaming & Windows" : b === "Apple" ? "MacBooks" : "All"}
          </button>
        ))}
        <span className="mx-1 hidden w-px bg-ink/10 sm:block" />
        {BUDGETS.map((b) => (
          <button
            key={b.label}
            onClick={() => setBudget(b.value)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              budget === b.value ? "bg-clay text-white" : "bg-white ring-1 ring-ink/10 hover:bg-cream-dark"
            }`}
          >
            {b.label}
          </button>
        ))}
        <span className="mx-1 hidden w-px bg-ink/10 sm:block" />
        {USES.map((u) => (
          <button
            key={u.label}
            onClick={() => setUse(u.value)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              use === u.value ? "bg-sage text-white" : "bg-white ring-1 ring-ink/10 hover:bg-cream-dark"
            }`}
          >
            {u.label}
          </button>
        ))}
      </div>

      <p className="mt-6 text-sm text-ink-soft">
        {filtered.length} {filtered.length === 1 ? "laptop" : "laptops"}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-3xl bg-white p-10 text-center ring-1 ring-ink/5">
          <p className="font-serif text-2xl">Nothing matches those filters</p>
          <p className="mt-2 text-ink-soft">
            Loosen the budget or use, or let the quiz do the thinking.
          </p>
          <Link
            href="/quiz"
            className="mt-5 inline-block rounded-full bg-ink px-6 py-3 font-semibold text-cream"
          >
            Take the quiz →
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
