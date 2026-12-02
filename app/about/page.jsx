import Link from "next/link";

export const metadata = {
  title: "Why Refurbished | RomeIT",
  description:
    "How RomeIT imports, inspects and warranties every refurbished MacBook and laptop we sell.",
};

const checks = [
  ["Battery", "Health % verified with diagnostic tools, printed on your certificate"],
  ["Logic board", "Stress-tested under sustained load for 4+ hours"],
  ["Display", "Checked for dead pixels, backlight bleed and true colour"],
  ["Keyboard & trackpad", "Every key, every gesture, every corner"],
  ["Ports & wireless", "All ports, Wi-Fi, Bluetooth and speakers verified"],
  ["Cosmetics", "Graded honestly — what we say is what you get"],
];

const faqs = [
  [
    "Where do your laptops come from?",
    "We import directly from corporate off-lease programs in the UK and US — machines that lived on office desks, not in repair shops. Because we handle the import ourselves, there's no middleman and no mystery history.",
  ],
  [
    "What does the 6-month warranty cover?",
    "Any hardware fault that isn't physical or liquid damage. If it fails, we fix it; if we can't fix it, we replace it. No fine print gymnastics.",
  ],
  [
    "Can I pay in instalments?",
    "Yes — we offer Lipa Pole Pole plans on machines above KSh 80,000. Talk to us on WhatsApp to set one up.",
  ],
  [
    "Do you deliver outside Nairobi?",
    "Countrywide. Nairobi is usually same-day; the rest of Kenya within 48 hours, fully insured in transit.",
  ],
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      {/* hero */}
      <div className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-clay">Why refurbished, why us</p>
        <h1 className="mt-3 font-serif text-4xl leading-tight sm:text-6xl">
          "Ex-UK" shouldn't be a warning label.
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-ink-soft">
          Everyone in Kenya knows someone who bought a used laptop that died in three
          months. Swollen battery, ghost history, no receipt, no recourse. That's the
          problem RomeIT exists to kill. We import every unit ourselves, inspect it like
          we're keeping it, and put our name — and a warranty — behind it.
        </p>
      </div>

      {/* stats */}
      <div className="mt-14 grid gap-4 sm:grid-cols-3">
        {[
          ["1,200+", "laptops delivered across Kenya"],
          ["40", "checkpoints before any unit is listed"],
          ["<2%", "warranty claim rate — and we honour every one"],
        ].map(([stat, label]) => (
          <div key={label} className="rounded-3xl bg-white p-8 text-center ring-1 ring-ink/5">
            <p className="font-serif text-5xl text-clay">{stat}</p>
            <p className="mt-2 text-sm text-ink-soft">{label}</p>
          </div>
        ))}
      </div>

      {/* checks */}
      <section id="checks" className="mt-20 scroll-mt-24">
        <h2 className="font-serif text-3xl sm:text-4xl">The 40-point inspection</h2>
        <p className="mt-3 max-w-2xl text-ink-soft">
          Every laptop is torn down and rebuilt before it earns a listing. The six areas
          below cover the 40 individual checks — a signed certificate ships in every box.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {checks.map(([title, body]) => (
            <div key={title} className="rounded-3xl bg-white p-6 ring-1 ring-ink/5">
              <p className="font-serif text-lg">✓ {title}</p>
              <p className="mt-1.5 text-sm text-ink-soft">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* warranty */}
      <section id="warranty" className="mt-20 scroll-mt-24 rounded-[2.5rem] bg-night px-8 py-12 text-cream sm:px-12">
        <div className="grid items-center gap-8 md:grid-cols-2">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl">6 months. Our problem, not yours.</h2>
            <p className="mt-4 leading-relaxed text-cream/70">
              New laptops in Kenya often carry grey-import "warranties" that evaporate when
              you need them. Ours is simple: for 6 months, any hardware fault is our
              problem. Walk-in, courier it, or we collect — your machine gets fixed or
              replaced.
            </p>
          </div>
          <div className="rounded-3xl bg-cream/10 p-7 text-sm leading-relaxed">
            <p className="font-semibold text-amber-brand">Covered</p>
            <p className="mt-1 text-cream/80">Battery, board, screen, keyboard, ports, speakers, charging — everything hardware.</p>
            <p className="mt-4 font-semibold text-amber-brand">Not covered</p>
            <p className="mt-1 text-cream/80">Drops, spills and software mishaps — though we'll still help you sort those at cost.</p>
          </div>
        </div>
      </section>

      {/* faqs */}
      <section className="mt-20">
        <h2 className="font-serif text-3xl sm:text-4xl">Questions people actually ask</h2>
        <div className="mt-8 space-y-4">
          {faqs.map(([q, a]) => (
            <details key={q} className="group rounded-3xl bg-white p-6 ring-1 ring-ink/5">
              <summary className="cursor-pointer list-none font-serif text-lg marker:content-none">
                {q} <span className="float-right text-clay transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <div className="mt-20 rounded-[2.5rem] bg-amber-brand px-8 py-12 text-center">
        <h2 className="font-serif text-3xl sm:text-4xl">Ready to stop gambling on laptops?</h2>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/quiz" className="rounded-full bg-ink px-8 py-3.5 font-semibold text-cream transition hover:bg-night">
            Find my laptop →
          </Link>
          <Link href="/shop" className="rounded-full border border-ink/30 px-8 py-3.5 font-semibold transition hover:bg-cream">
            Browse the warehouse
          </Link>
        </div>
      </div>
    </div>
  );
}
