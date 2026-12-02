import { notFound } from "next/navigation";
import Link from "next/link";
import { formatKES } from "@/lib/products";
import { fetchProduct, fetchProducts } from "@/lib/api";
import ProductCard from "@/components/ProductCard";
import AddToCartButton from "@/components/AddToCartButton";
import VariantGallery from "@/components/VariantGallery";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await fetchProduct(slug);
  return { title: p ? `${p.name} | RomeIT` : "Product | RomeIT" };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const p = await fetchProduct(slug);
  if (!p) notFound();

  const { products } = await fetchProducts();
  const related = products
    .filter((x) => x.slug !== p.slug && x.brand === p.brand)
    .slice(0, 3);

  const specs = [
    ["Processor", p.chip],
    ["Memory", p.ram],
    ["Storage", p.storage],
    ["Display", p.screen],
    ["Battery", p.battery],
    ["Condition", `Certified refurbished · ${p.year}`],
  ];

  const out = p.inStock === 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <nav className="text-sm text-ink-soft">
        <Link href="/shop" className="underline underline-offset-4">Shop</Link> / {p.name}
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="h-fit rounded-[2.5rem] bg-white p-8 ring-1 ring-ink/5">
          <VariantGallery product={p} />
          <div className="mt-6 grid grid-cols-3 gap-3 text-center text-xs font-medium text-ink-soft">
            <div className="rounded-xl bg-cream p-3">🛡 6-month warranty</div>
            <div className="rounded-xl bg-cream p-3">✓ 40-point tested</div>
            <div className="rounded-xl bg-cream p-3">🚚 48-hr delivery</div>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap gap-2">
            {p.badge && (
              <span className="rounded-full bg-amber-brand px-3 py-1 text-xs font-semibold">{p.badge}</span>
            )}
            {p.inStock != null && (
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  out ? "bg-clay/15 text-clay" : "bg-sage/15 text-sage"
                }`}
              >
                {out ? "Out of stock — more incoming" : `${p.inStock} in stock now`}
              </span>
            )}
          </div>
          <h1 className="mt-3 font-serif text-4xl sm:text-5xl">{p.name}</h1>
          <p className="mt-2 text-ink-soft">{p.blurb}</p>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-bold">{formatKES(p.price)}</span>
            {p.oldPrice && (
              <>
                <span className="text-lg text-ink-soft line-through">{formatKES(p.oldPrice)}</span>
                <span className="rounded-full bg-sage/15 px-3 py-1 text-xs font-semibold text-sage">
                  Save {formatKES(p.oldPrice - p.price)}
                </span>
              </>
            )}
          </div>

          {!out && <AddToCartButton slug={p.slug} />}

          <ul className="mt-6 space-y-2 text-sm">
            {p.highlights.map((h) => (
              <li key={h} className="flex gap-2">
                <span className="text-clay">✓</span> {h}
              </li>
            ))}
          </ul>

          <div className="mt-8 rounded-3xl bg-white p-6 ring-1 ring-ink/5">
            <h2 className="font-serif text-xl">Specifications</h2>
            <dl className="mt-4 divide-y divide-ink/5">
              {specs.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2.5 text-sm">
                  <dt className="text-ink-soft">{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-6 rounded-3xl bg-sand p-6 text-sm leading-relaxed">
            <p className="font-semibold">How RomeIT grades laptops</p>
            <p className="mt-2 text-ink-soft">
              Imported by us, stripped, inspected against 40 checkpoints, cleaned and
              re-tested. Each unit's grade and battery health are verified individually
              and printed on the inspection certificate in your box. If anything fails
              within 6 months, we fix or replace it.
            </p>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="font-serif text-3xl">Similar machines</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <ProductCard key={r.slug} product={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
