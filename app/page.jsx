import Link from "next/link";
import { products, formatKES } from "@/lib/products";
import LaptopVisual from "@/components/LaptopVisual";
import ProductCard from "@/components/ProductCard";

const smallCategories = [
  { label: "Work anywhere", sub: "MacBook Air", href: "/shop?use=everyday", gradient: ["#cfe3f5", "#5b8db8"], bg: "bg-[#e3eef7]" },
  { label: "Create seriously", sub: "MacBook Pro", href: "/shop?use=creative", gradient: ["#c8d8cf", "#4e6e5d"], bg: "bg-[#e0eae4]" },
  { label: "Game hard", sub: "Omen & Legion", href: "/shop?use=gaming", gradient: ["#f2c4c4", "#a33b3b"], bg: "bg-[#f6e3e3]" },
  { label: "Ship code", sub: "Dev machines", href: "/shop?use=dev", gradient: ["#dcd2e8", "#5d4a78"], bg: "bg-[#e9e3f1]" },
];

const inspectionTicker = [
  "Battery health verified", "Logic board stress-tested", "Dead pixel scan", "Keyboard — every key",
  "Trackpad gestures", "All ports live-tested", "Wi-Fi & Bluetooth", "Speakers & mics",
  "Thermal repaste", "SSD health report", "True colour calibration", "Hinge & chassis check",
  "Charger authenticity", "Screen backlight bleed", "Camera & sensors", "OS clean install",
];

const stats = [
  ["1,200+", "laptops delivered across Kenya"],
  ["40", "checkpoints before a unit is listed"],
  ["6 mo", "warranty on every single machine"],
  ["<2%", "warranty claim rate"],
];

const testimonials = [
  {
    quote:
      "I was terrified of buying an 'ex-UK' laptop after a friend got scammed. RomeIT showed me the battery health report before I paid. Two years later, still flawless.",
    name: "Wanjiru M.",
    role: "Architect, Nairobi",
  },
  {
    quote:
      "The quiz told me I didn't need the Pro I was about to overspend on. Saved me KSh 50,000 and the Air handles everything I throw at it.",
    name: "Brian O.",
    role: "Data analyst, Kisumu",
  },
  {
    quote:
      "Bought a Legion 5 Pro for half the price of new. It arrived repasted, clean, and benchmarked. These guys actually test what they sell.",
    name: "Kevin K.",
    role: "Game dev student, Eldoret",
  },
];

function Ticker({ items, className = "" }) {
  const doubled = [...items, ...items];
  return (
    <div className="overflow-hidden">
      <div className={`flex w-max gap-3 ${className}`}>
        {doubled.map((t, i) => (
          <span
            key={i}
            className="whitespace-nowrap rounded-full bg-white/70 px-5 py-2.5 text-sm font-medium text-ink-soft ring-1 ring-ink/5"
          >
            ✓ {t}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const lineup = [...products].sort((a, b) => a.price - b.price);

  return (
    <div>
      {/* ═══ 1. Statement hero ═══ */}
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-20">
        <img
          src="/romeit-crest.png"
          alt=""
          aria-hidden="true"
          className="mx-auto mb-6 h-16 w-auto animate-fade-up sm:h-20"
        />
        <h1 className="mx-auto max-w-4xl text-center font-serif text-5xl leading-[1.04] animate-fade-up sm:text-7xl">
          The laptop you've
          <br />
          always deserved
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-center text-lg text-ink-soft animate-fade-up">
          Premium refurbished MacBooks and high-end gaming laptops — imported,
          torn down, verified and warrantied by us in Nairobi.
        </p>

        {/* Bento: two feature cards */}
        <div className="mt-12 grid gap-4 md:grid-cols-2 animate-fade-up-delay">
          {/* Quiz card */}
          <Link
            href="/quiz"
            className="group relative flex min-h-[420px] flex-col justify-between overflow-hidden rounded-[2rem] bg-amber-brand p-8 transition hover:shadow-xl"
          >
            <div className="absolute -right-10 top-10 w-72 rotate-6 opacity-90 transition duration-500 group-hover:rotate-3 group-hover:scale-105 sm:w-80">
              <LaptopVisual gradient={["#3a3a3c", "#1c1c1e"]} id="bento-quiz" className="w-full drop-shadow-2xl" />
            </div>
            <span className="relative z-10 w-fit rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-cream">
              60-second quiz
            </span>
            <div className="relative z-10">
              <h2 className="font-serif text-3xl leading-tight sm:text-4xl">
                Start your search today
              </h2>
              <p className="mt-2 max-w-xs text-sm text-ink/70">
                Five questions. Zero jargon. We match you to the exact machine
                for your work and budget.
              </p>
              <span className="mt-5 inline-block rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream transition group-hover:bg-night">
                Find my match →
              </span>
            </div>
          </Link>

          {/* Savings card */}
          <Link
            href="/shop"
            className="group relative flex min-h-[420px] flex-col justify-between overflow-hidden rounded-[2rem] bg-night p-8 text-cream transition hover:shadow-xl"
          >
            <div
              className="absolute inset-0 opacity-80 transition duration-500 group-hover:opacity-100"
              style={{
                background:
                  "radial-gradient(120% 90% at 85% 15%, #c96f4a55 0%, transparent 55%), radial-gradient(100% 80% at 15% 90%, #ffc67133 0%, transparent 50%)",
              }}
            />
            <span className="relative z-10 w-fit rounded-full bg-cream/15 px-3.5 py-1.5 text-xs font-semibold backdrop-blur">
              Same machine, smarter price
            </span>
            <div className="relative z-10">
              <p className="font-serif text-6xl leading-none text-amber-brand sm:text-7xl">
                ↓ 45%
              </p>
              <h2 className="mt-3 font-serif text-3xl leading-tight sm:text-4xl">
                See how much you can save
              </h2>
              <p className="mt-2 max-w-xs text-sm text-cream/70">
                vs. buying new in Kenya — with a warranty that actually means something.
              </p>
              <span className="mt-5 inline-block rounded-full bg-cream px-6 py-3 text-sm font-semibold text-ink transition group-hover:bg-amber-brand">
                Shop the warehouse →
              </span>
            </div>
          </Link>
        </div>

        {/* Small category tiles */}
        <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {smallCategories.map((c) => (
            <Link
              key={c.label}
              href={c.href}
              className={`group rounded-[2rem] ${c.bg} p-6 transition hover:-translate-y-1 hover:shadow-lg`}
            >
              <p className="font-serif text-xl leading-snug">{c.label}</p>
              <p className="mt-0.5 text-sm text-ink-soft">{c.sub}</p>
              <LaptopVisual gradient={c.gradient} id={`cat-${c.label}`} className="mt-4 w-full transition duration-500 group-hover:scale-105" />
            </Link>
          ))}
        </div>
      </section>

      {/* ═══ 2. Immersive breakthrough section ═══ */}
      <section className="mt-24 bg-night py-24 text-cream">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="max-w-3xl font-serif text-4xl leading-[1.08] sm:text-6xl">
            Your MacBook
            <br />
            breakthrough is here
          </h2>
          <div className="mt-12 grid items-center gap-12 md:grid-cols-2">
            <div className="relative">
              <div
                className="absolute inset-0 rounded-[2.5rem]"
                style={{
                  background:
                    "radial-gradient(80% 80% at 50% 40%, #ffc67126 0%, transparent 70%)",
                }}
              />
              <LaptopVisual gradient={["#f5d9a8", "#c98a2e"]} id="breakthrough" className="relative w-full drop-shadow-2xl" />
            </div>
            <div>
              <p className="text-xl leading-relaxed text-cream/80 sm:text-2xl">
                Pay up to <span className="text-amber-brand">45% less</span> than retail
                for the same M-series performance — with battery health printed on
                your certificate, not promised over the counter.
              </p>
              <Link
                href="/quiz"
                className="mt-8 inline-block rounded-full bg-cream px-8 py-4 font-semibold text-ink transition hover:bg-amber-brand"
              >
                Get started
              </Link>
            </div>
          </div>

          {/* Lineup carousel */}
          <div className="mt-20">
            <div className="flex items-end justify-between">
              <h3 className="font-serif text-2xl sm:text-3xl">Access the full lineup</h3>
              <Link href="/shop" className="text-sm font-semibold text-cream/70 underline underline-offset-4 hover:text-cream">
                View all →
              </Link>
            </div>
            <div className="scroll-row mt-6 flex gap-4 overflow-x-auto pb-4">
              {lineup.map((p) => (
                <Link
                  key={p.slug}
                  href={`/product/${p.slug}`}
                  className="group w-60 shrink-0 rounded-[1.75rem] bg-cream p-5 text-ink transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-sage/15 px-2.5 py-1 text-[11px] font-semibold text-sage">
                      Certified
                    </span>
                    {p.badge && (
                      <span className="rounded-full bg-amber-brand px-2.5 py-1 text-[11px] font-semibold">
                        {p.badge}
                      </span>
                    )}
                  </div>
                  <div className="mt-3 rounded-2xl bg-cream-dark p-3 transition group-hover:bg-sand">
                    <LaptopVisual gradient={p.gradient} id={`row-${p.slug}`} className="w-full" />
                  </div>
                  <p className="mt-3 font-serif text-lg leading-tight">{p.name}</p>
                  <p className="mt-1 text-xs text-ink-soft">{p.chip}</p>
                  <p className="mt-2 text-sm font-bold">
                    From {formatKES(p.price)}
                  </p>
                </Link>
              ))}
            </div>
            <p className="mt-2 text-xs text-cream/40">
              All prices include the 40-point inspection certificate and 6-month warranty.
            </p>
          </div>
        </div>
      </section>

      {/* ═══ 3. Inspection ticker ═══ */}
      <section className="border-y border-ink/5 bg-cream-dark py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center font-serif text-3xl sm:text-4xl">
            Tested on 40 checkpoints
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-center text-ink-soft">
            Every unit is torn down and rebuilt before it earns a price tag.
          </p>
        </div>
        <div className="mt-8 space-y-3">
          <Ticker items={inspectionTicker.slice(0, 8)} className="animate-ticker" />
          <Ticker items={inspectionTicker.slice(8)} className="animate-ticker-reverse" />
        </div>
        <div className="mt-8 text-center">
          <Link href="/about#checks" className="text-sm font-semibold underline underline-offset-4">
            Meet all 40 checks →
          </Link>
        </div>
      </section>

      {/* ═══ 4. Get your specs — split feature ═══ */}
      <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-clay">
              The RomeIT Laptop Finder
            </p>
            <h2 className="mt-3 font-serif text-4xl leading-[1.08] sm:text-6xl">
              Find your baseline.
              <br />
              Go for your optimal.
            </h2>
            <p className="mt-5 max-w-md text-lg text-ink-soft">
              Most people overpay for specs they'll never touch — or underbuy and
              regret it in a year. Five questions fix both.
            </p>
            <Link
              href="/quiz"
              className="mt-8 inline-block rounded-full bg-ink px-8 py-4 font-semibold text-cream transition hover:bg-night"
            >
              Start my match
            </Link>
          </div>

          {/* mock "report card" */}
          <div className="rounded-[2.5rem] bg-white p-8 shadow-sm ring-1 ring-ink/5">
            <p className="text-xs font-semibold uppercase tracking-widest text-ink-soft">
              Your match report
            </p>
            <p className="mt-3 font-serif text-2xl">MacBook Air 13″ M2</p>
            <div className="mt-5 space-y-4">
              {[
                ["Fit for your work", 96],
                ["Battery for your day", 92],
                ["Value for your budget", 89],
              ].map(([label, pct]) => (
                <div key={label}>
                  <div className="flex justify-between text-sm">
                    <span className="text-ink-soft">{label}</span>
                    <span className="font-semibold">{pct}%</span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-cream-dark">
                    <div className="h-full rounded-full bg-sage" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-2xl bg-cream p-4 text-sm text-ink-soft">
              "Handles everything you listed with 40% of its power to spare —
              no reason to spend KSh 50K more."
            </div>
          </div>
        </div>
      </section>

      {/* ═══ 5. Stats band ═══ */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-px overflow-hidden rounded-[2rem] bg-ink/10 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(([stat, label]) => (
            <div key={label} className="bg-white p-8 text-center">
              <p className="font-serif text-5xl text-clay">{stat}</p>
              <p className="mt-2 text-sm text-ink-soft">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══ 6. This week's picks ═══ */}
      <section className="mx-auto max-w-6xl px-4 pt-24 sm:px-6">
        <div className="flex items-end justify-between">
          <h2 className="font-serif text-3xl sm:text-5xl">This week's picks</h2>
          <Link href="/shop" className="text-sm font-semibold underline underline-offset-4">
            View all →
          </Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.filter((p) => p.badge).slice(0, 4).map((p) => (
            <ProductCard key={p.slug} product={p} compact />
          ))}
        </div>
      </section>

      {/* ═══ 7. Testimonials ═══ */}
      <section className="mx-auto max-w-6xl px-4 pt-24 sm:px-6">
        <h2 className="text-center font-serif text-3xl sm:text-5xl">
          People who stopped overpaying
        </h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {testimonials.map((t) => (
            <figure key={t.name} className="flex flex-col justify-between rounded-[2rem] bg-sand p-8">
              <blockquote className="text-[15px] leading-relaxed">"{t.quote}"</blockquote>
              <figcaption className="mt-6 text-sm">
                <span className="font-semibold">{t.name}</span>
                <span className="text-ink-soft"> · {t.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ═══ 8. Email capture ═══ */}
      <section className="mx-auto max-w-6xl px-4 pt-24 sm:px-6">
        <div className="grid items-center gap-10 rounded-[2.5rem] bg-amber-brand p-10 sm:p-14 md:grid-cols-2">
          <div>
            <h2 className="font-serif text-3xl leading-tight sm:text-4xl">
              Unlock the free Refurbished Buyer's Guide
            </h2>
            <p className="mt-3 text-ink/70">
              How to read a battery report, spot a repainted chassis, and never get
              scammed on a "clean" laptop again. Written by our inspection team.
            </p>
          </div>
          <form className="flex flex-col gap-3 sm:flex-row" action="#">
            <input
              type="email"
              required
              placeholder="Email address"
              className="w-full rounded-full border-0 bg-cream px-6 py-4 text-ink outline-none ring-1 ring-ink/10 placeholder:text-ink-soft focus:ring-2 focus:ring-ink"
            />
            <button
              type="submit"
              className="shrink-0 rounded-full bg-ink px-7 py-4 font-semibold text-cream transition hover:bg-night"
            >
              Get the guide
            </button>
          </form>
        </div>
      </section>

      {/* ═══ 9. Closing statement ═══ */}
      <section className="mx-auto max-w-6xl px-4 pt-24 text-center sm:px-6">
        <h2 className="font-serif text-4xl leading-tight sm:text-6xl">
          Total performance.
          <br />
          <span className="text-clay">Totally verified.</span>
        </h2>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/quiz" className="rounded-full bg-ink px-8 py-4 font-semibold text-cream transition hover:bg-night">
            Find my laptop →
          </Link>
          <Link href="/shop" className="rounded-full border border-ink/20 px-8 py-4 font-semibold transition hover:bg-cream-dark">
            Browse all
          </Link>
        </div>
        <p className="mt-6 text-sm text-ink-soft">
          ★ 4.9 from 1,200+ buyers · 6-month warranty · Delivery across Kenya
        </p>
      </section>
    </div>
  );
}
