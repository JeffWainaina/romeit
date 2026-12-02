"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "./CartContext";

export default function AddToCartButton({ slug }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  return (
    <div className="mt-6 flex flex-wrap gap-3">
      <button
        onClick={() => {
          add(slug);
          setAdded(true);
        }}
        className="rounded-full bg-ink px-8 py-3.5 font-semibold text-cream transition hover:bg-night"
      >
        {added ? "Added to cart ✓" : "Add to cart"}
      </button>
      {added && (
        <Link
          href="/cart"
          className="rounded-full border border-ink/20 px-8 py-3.5 font-semibold transition hover:bg-cream-dark"
        >
          View cart →
        </Link>
      )}
    </div>
  );
}
