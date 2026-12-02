import Link from "next/link";

const cols = [
  {
    title: "Shop",
    links: [
      { label: "All laptops", href: "/shop" },
      { label: "MacBooks", href: "/shop?brand=Apple" },
      { label: "Gaming & Windows", href: "/shop?brand=Windows" },
      { label: "Laptop Finder quiz", href: "/quiz" },
    ],
  },
  {
    title: "RomeIT",
    links: [
      { label: "Why refurbished", href: "/about" },
      { label: "Our 40-point check", href: "/about#checks" },
      { label: "Warranty", href: "/about#warranty" },
      { label: "Trade-in (coming soon)", href: "/about" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "WhatsApp us", href: "#" },
      { label: "Delivery across Kenya", href: "/about" },
      { label: "Payment plans", href: "/about" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-24 bg-night text-cream">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <img src="/romeit-crest.png" alt="RomeIT crest" className="h-14 w-auto" />
            <p className="mt-3 font-serif text-3xl font-semibold">
              rome<span className="text-amber-brand">it</span>
            </p>
            <p className="mt-3 max-w-xs text-sm text-cream/70">
              Premium refurbished MacBooks and high-end Windows laptops, imported and
              verified by us in Nairobi. Flagship performance without the flagship price.
            </p>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <p className="text-sm font-semibold uppercase tracking-wider text-cream/50">
                {c.title}
              </p>
              <ul className="mt-4 space-y-2.5">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-sm text-cream/80 transition hover:text-amber-brand">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-cream/10 pt-6 text-xs text-cream/50 sm:flex-row">
          <p>© {new Date().getFullYear()} RomeIT. All rights reserved.</p>
          <p>Every laptop ships with a 6-month RomeIT warranty.</p>
        </div>
      </div>
    </footer>
  );
}
