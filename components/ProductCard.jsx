"use client";

import Link from "next/link";
import LaptopVisual from "./LaptopVisual";
import { formatKES } from "@/lib/products";
import { useCart } from "./CartContext";

export default function ProductCard({ product, compact = false }) {
  const { add } = useCart();
  const p = product;

  return (
    <div className="group relative flex flex-col rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/5 transition hover:-translate-y-1 hover:shadow-lg">
      {p.badge && (
        <span className="absolute left-4 top-4 z-10 rounded-full bg-amber-brand px-3 py-1 text-xs font-semibold text-ink">
          {p.badge}
        </span>
      )}
      <Link href={`/product/${p.slug}`} className="block">
        <div className="overflow-hidden rounded-2xl bg-cream-dark transition group-hover:bg-sand">
          {p.image ? (
            <img
              src={p.image}
              alt={p.name}
              className="aspect-[8/5] w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="p-4">
              <LaptopVisual gradient={p.gradient} id={p.slug} className="mx-auto w-full max-w-56" />
            </div>
          )}
        </div>
        <div className="mt-4">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-soft">
            {p.grade} · {p.year} · {p.line}
          </p>
          <h3 className="mt-1 font-serif text-xl">{p.name}</h3>
          {!compact && (
            <p className="mt-1 text-sm text-ink-soft">
              {p.chip} · {p.ram} · {p.storage}
            </p>
          )}
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-lg font-semibold">{formatKES(p.price)}</span>
            {p.oldPrice && (
              <span className="text-sm text-ink-soft line-through">{formatKES(p.oldPrice)}</span>
            )}
          </div>
          {p.inStock != null && (
            <p className={`mt-1 text-xs font-semibold ${p.inStock > 0 ? "text-sage" : "text-clay"}`}>
              {p.inStock > 0 ? `${p.inStock} in stock` : "Out of stock — more incoming"}
            </p>
          )}
        </div>
      </Link>
      <button
        onClick={() => add(p.slug)}
        disabled={p.inStock === 0}
        className="mt-4 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-night disabled:cursor-not-allowed disabled:opacity-40"
      >
        {p.inStock === 0 ? "Out of stock" : "Add to cart"}
      </button>
    </div>
  );
}
