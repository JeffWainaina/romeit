"use client";

import Link from "next/link";
import { useCart } from "@/components/CartContext";
import { getProduct, formatKES } from "@/lib/products";
import LaptopVisual from "@/components/LaptopVisual";

export default function CartPage() {
  const { items, setQty, remove } = useCart();
  const lines = items
    .map((i) => ({ ...i, product: getProduct(i.slug) }))
    .filter((l) => l.product);
  const subtotal = lines.reduce((s, l) => s + l.product.price * l.qty, 0);

  if (lines.length === 0) {
    return (
      <div className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center px-4 text-center">
        <h1 className="font-serif text-4xl">Your cart is empty</h1>
        <p className="mt-3 text-ink-soft">
          Not sure what you need? The finder quiz takes 60 seconds.
        </p>
        <div className="mt-7 flex gap-3">
          <Link href="/quiz" className="rounded-full bg-ink px-7 py-3 font-semibold text-cream">
            Take the quiz
          </Link>
          <Link href="/shop" className="rounded-full border border-ink/20 px-7 py-3 font-semibold">
            Browse laptops
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="font-serif text-4xl sm:text-5xl">Your cart</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {lines.map(({ product: p, qty }) => (
            <div key={p.slug} className="flex items-center gap-5 rounded-3xl bg-white p-5 ring-1 ring-ink/5">
              <div className="w-28 shrink-0 rounded-xl bg-cream-dark p-2">
                <LaptopVisual gradient={p.gradient} id={`cart-${p.slug}`} className="w-full" />
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/product/${p.slug}`} className="font-serif text-lg hover:underline">
                  {p.name}
                </Link>
                <p className="text-sm text-ink-soft">{p.grade} · {p.chip}</p>
                <p className="mt-1 font-semibold">{formatKES(p.price)}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setQty(p.slug, qty - 1)}
                  className="h-8 w-8 rounded-full border border-ink/15 font-semibold hover:bg-cream-dark"
                >
                  −
                </button>
                <span className="w-6 text-center font-semibold">{qty}</span>
                <button
                  onClick={() => setQty(p.slug, qty + 1)}
                  className="h-8 w-8 rounded-full border border-ink/15 font-semibold hover:bg-cream-dark"
                >
                  +
                </button>
              </div>
              <button
                onClick={() => remove(p.slug)}
                className="text-sm text-ink-soft underline underline-offset-4 hover:text-clay"
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        <aside className="h-fit rounded-3xl bg-white p-7 ring-1 ring-ink/5">
          <h2 className="font-serif text-2xl">Summary</h2>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-soft">Subtotal</dt>
              <dd className="font-semibold">{formatKES(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-soft">Delivery</dt>
              <dd className="font-semibold text-sage">Free</dd>
            </div>
            <div className="flex justify-between border-t border-ink/10 pt-3 text-base">
              <dt className="font-semibold">Total</dt>
              <dd className="font-bold">{formatKES(subtotal)}</dd>
            </div>
          </dl>
          <button
            onClick={() => alert("Checkout is coming soon — this demo is frontend-only. For now, orders are completed via WhatsApp.")}
            className="mt-6 w-full rounded-full bg-ink px-6 py-3.5 font-semibold text-cream transition hover:bg-night"
          >
            Checkout →
          </button>
          <p className="mt-3 text-center text-xs text-ink-soft">
            M-Pesa, card & Lipa Pole Pole accepted · 6-month warranty included
          </p>
        </aside>
      </div>
    </div>
  );
}
