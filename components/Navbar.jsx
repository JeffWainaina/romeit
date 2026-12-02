"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "./CartContext";

const links = [
  { href: "/shop?brand=Apple", label: "MacBooks" },
  { href: "/shop?brand=Windows", label: "Gaming & Windows" },
  { href: "/quiz", label: "Laptop Finder" },
  { href: "/about", label: "Why Refurbished" },
];

export default function Navbar() {
  const { count } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50">
      {/* announcement bar */}
      <div className="bg-ink py-2 text-center text-xs font-medium text-cream">
        New shipment just cleared customs — M-series MacBooks from KSh 62,000 ·{" "}
        <Link href="/shop" className="underline underline-offset-2">
          Shop the drop
        </Link>
      </div>

      <nav className="border-b border-ink/10 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/romeit-crest.png"
              alt="RomeIT crest"
              className="h-9 w-auto"
            />
            <span className="font-serif text-2xl font-semibold tracking-tight">
              rome<span className="text-clay">it</span>
            </span>
          </Link>

          <div className="hidden items-center gap-7 md:flex">
            {links.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                className="text-sm font-medium text-ink-soft transition hover:text-ink"
              >
                {l.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/quiz"
              className="hidden rounded-full bg-amber-brand px-4 py-2 text-sm font-semibold text-ink transition hover:bg-amber-deep sm:block"
            >
              Find my laptop
            </Link>
            <Link
              href="/cart"
              className="relative rounded-full border border-ink/15 px-4 py-2 text-sm font-medium transition hover:bg-cream-dark"
            >
              Cart
              {count > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-clay text-[11px] font-bold text-white">
                  {count}
                </span>
              )}
            </Link>
            <button
              onClick={() => setOpen(!open)}
              className="rounded-full border border-ink/15 px-3 py-2 text-sm md:hidden"
              aria-label="Menu"
            >
              ☰
            </button>
          </div>
        </div>

        {open && (
          <div className="border-t border-ink/10 bg-cream px-4 py-3 md:hidden">
            {links.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                onClick={() => setOpen(false)}
                className="block py-2 text-sm font-medium text-ink-soft"
              >
                {l.label}
              </Link>
            ))}
          </div>
        )}
      </nav>
    </header>
  );
}
