"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { products, formatKES } from "@/lib/products";
import LaptopVisual from "./LaptopVisual";
import { useCart } from "./CartContext";

const QUESTIONS = [
  {
    id: "use",
    title: "What will this laptop mostly do?",
    sub: "Pick the closest one — be honest, not aspirational.",
    options: [
      { value: "everyday", emoji: "📄", label: "Everyday life", sub: "Browsing, Office, Zoom, school, streaming" },
      { value: "creative", emoji: "🎬", label: "Creative work", sub: "Video editing, design, photography, music" },
      { value: "dev", emoji: "💻", label: "Building software", sub: "Coding, data science, running heavy tools" },
      { value: "gaming", emoji: "🎮", label: "Gaming", sub: "AAA titles, esports, streaming gameplay" },
    ],
  },
  {
    id: "style",
    title: "Power or portability?",
    sub: "Where does this machine actually live?",
    options: [
      { value: "portable", emoji: "🎒", label: "In my bag", sub: "Light, silent, all-day battery" },
      { value: "balanced", emoji: "⚖️", label: "Bit of both", sub: "Moves sometimes, works hard always" },
      { value: "power", emoji: "🔌", label: "On my desk", sub: "Max performance, weight doesn't matter" },
    ],
  },
  {
    id: "ecosystem",
    title: "Mac or Windows?",
    sub: "No wrong answer — we import both for a reason.",
    options: [
      { value: "Apple", emoji: "🍎", label: "Mac", sub: "I'm in the Apple ecosystem (or want in)" },
      { value: "Windows", emoji: "🪟", label: "Windows", sub: "My software or games need it" },
      { value: "any", emoji: "🤷", label: "Surprise me", sub: "Whatever fits my work best" },
    ],
  },
  {
    id: "budget",
    title: "What's the budget?",
    sub: "We'll get you the most machine your money can buy.",
    options: [
      { value: "100", emoji: "🌱", label: "Under KSh 100K", sub: "Serious value tier" },
      { value: "150", emoji: "🌿", label: "KSh 100K – 150K", sub: "The sweet spot" },
      { value: "220", emoji: "🌳", label: "KSh 150K – 220K", sub: "Pro-level machines" },
      { value: "999", emoji: "🚀", label: "KSh 220K+", sub: "Give me the best you've got" },
    ],
  },
  {
    id: "battery",
    title: "How much does battery life matter?",
    sub: "Think about your worst power-blackout day.",
    options: [
      { value: "critical", emoji: "🔋", label: "It's everything", sub: "I work away from sockets a lot" },
      { value: "nice", emoji: "🔌", label: "Nice to have", sub: "I'm usually near a plug" },
    ],
  },
];

export function recommend(answers) {
  const budgetCap = Number(answers.budget) * 1000;

  const scored = products.map((p) => {
    let score = 0;
    // primary use — heaviest weight
    score += (p.scores[answers.use] ?? 0) * 4;

    // portability preference
    if (answers.style === "portable") score += p.portability * 2;
    if (answers.style === "balanced") score += 10 - Math.abs(p.portability - 6);
    if (answers.style === "power") score += (10 - p.portability) + p.scores[answers.use];

    // ecosystem
    if (answers.ecosystem === "Apple" && p.brand !== "Apple") score -= 100;
    if (answers.ecosystem === "Windows" && p.brand === "Apple") score -= 100;

    // battery
    if (answers.battery === "critical") score += p.batteryScore * 1.5;

    // budget: hard-ish cap with a small grace band
    if (p.price > budgetCap * 1.1) score -= 100;
    else if (p.price > budgetCap) score -= 15;
    // reward using most of the budget (better machine)
    else score += (p.price / budgetCap) * 6;

    return { product: p, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const viable = scored.filter((s) => s.score > 0);
  const list = viable.length ? viable : scored;
  return { top: list[0].product, alternates: list.slice(1, 3).map((s) => s.product) };
}

const REASONS = {
  everyday: "handles everyday work effortlessly and stays cool doing it",
  creative: "has the display and horsepower serious creative work demands",
  dev: "compiles, builds and multitasks without breaking stride",
  gaming: "delivers the frame rates and thermals gamers actually need",
};

export default function QuizFlow() {
  const { add } = useCart();
  const [step, setStep] = useState(-1); // -1 intro, 0..n questions, n = results
  const [answers, setAnswers] = useState({});
  const [added, setAdded] = useState(false);

  const done = step >= QUESTIONS.length;
  const result = useMemo(() => (done ? recommend(answers) : null), [done, answers]);

  const pick = (qid, value) => {
    setAnswers((a) => ({ ...a, [qid]: value }));
    setTimeout(() => setStep((s) => s + 1), 220);
  };

  const restart = () => {
    setAnswers({});
    setAdded(false);
    setStep(-1);
  };

  /* ── Intro ── */
  if (step === -1) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-clay animate-fade-up">
          The RomeIT Laptop Finder
        </p>
        <h1 className="mt-4 font-serif text-5xl leading-tight animate-fade-up sm:text-6xl">
          Let's find the one.
        </h1>
        <p className="mt-5 max-w-md text-lg text-ink-soft animate-fade-up">
          Five questions about how you actually work. We'll match you to the best machine
          in our warehouse — and tell you why it fits.
        </p>
        <button
          onClick={() => setStep(0)}
          className="mt-9 rounded-full bg-ink px-9 py-4 text-lg font-semibold text-cream transition hover:bg-night animate-fade-up"
        >
          Start — it takes 60 seconds
        </button>
        <p className="mt-4 text-sm text-ink-soft">No email needed. No wrong answers.</p>
      </div>
    );
  }

  /* ── Results ── */
  if (done && result) {
    const { top, alternates } = result;
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <div className="text-center animate-fade-up">
          <p className="text-sm font-semibold uppercase tracking-widest text-clay">Your match</p>
          <h1 className="mt-3 font-serif text-4xl sm:text-5xl">We found your laptop.</h1>
        </div>

        <div className="mt-10 grid items-center gap-8 rounded-[2.5rem] bg-white p-8 ring-1 ring-ink/5 animate-pop-in md:grid-cols-2 sm:p-10">
          <div className="rounded-3xl bg-cream-dark p-6">
            <LaptopVisual gradient={top.gradient} id={`res-${top.slug}`} className="w-full" />
          </div>
          <div>
            {top.badge && (
              <span className="rounded-full bg-amber-brand px-3 py-1 text-xs font-semibold">{top.badge}</span>
            )}
            <h2 className="mt-3 font-serif text-3xl">{top.name}</h2>
            <p className="mt-1 text-sm text-ink-soft">
              {top.chip} · {top.ram} · {top.storage} · {top.grade}
            </p>
            <p className="mt-4 text-sm leading-relaxed">
              Based on your answers, this is the machine that {REASONS[answers.use]} — and it
              fits your budget with room to spare.
            </p>
            <ul className="mt-4 space-y-1.5 text-sm text-ink-soft">
              {top.highlights.map((h) => (
                <li key={h}>✓ {h}</li>
              ))}
            </ul>
            <div className="mt-5 flex items-baseline gap-3">
              <span className="text-2xl font-bold">{formatKES(top.price)}</span>
              <span className="text-ink-soft line-through">{formatKES(top.oldPrice)}</span>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                onClick={() => {
                  add(top.slug);
                  setAdded(true);
                }}
                className="rounded-full bg-ink px-7 py-3 font-semibold text-cream transition hover:bg-night"
              >
                {added ? "Added ✓" : "Add to cart"}
              </button>
              <Link
                href={`/product/${top.slug}`}
                className="rounded-full border border-ink/20 px-7 py-3 font-semibold transition hover:bg-cream-dark"
              >
                Full details
              </Link>
            </div>
          </div>
        </div>

        {alternates.length > 0 && (
          <div className="mt-12">
            <h3 className="font-serif text-2xl">Also great for you</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {alternates.map((p) => (
                <Link
                  key={p.slug}
                  href={`/product/${p.slug}`}
                  className="flex items-center gap-5 rounded-3xl bg-white p-5 ring-1 ring-ink/5 transition hover:shadow-lg"
                >
                  <div className="w-28 shrink-0 rounded-xl bg-cream-dark p-2">
                    <LaptopVisual gradient={p.gradient} id={`alt-${p.slug}`} className="w-full" />
                  </div>
                  <div>
                    <p className="font-serif text-lg">{p.name}</p>
                    <p className="text-sm text-ink-soft">{p.chip}</p>
                    <p className="mt-1 font-semibold">{formatKES(p.price)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-10 text-center">
          <button onClick={restart} className="text-sm font-semibold underline underline-offset-4">
            ↺ Retake the quiz
          </button>
        </div>
      </div>
    );
  }

  /* ── Question steps ── */
  const q = QUESTIONS[step];
  const progress = ((step + 1) / QUESTIONS.length) * 100;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      {/* progress */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setStep((s) => s - 1)}
          className="rounded-full border border-ink/15 px-3 py-1.5 text-sm transition hover:bg-cream-dark"
        >
          ← Back
        </button>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-sand">
          <div
            className="h-full rounded-full bg-clay transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-sm font-medium text-ink-soft">
          {step + 1}/{QUESTIONS.length}
        </span>
      </div>

      <div key={q.id} className="animate-fade-up">
        <h1 className="mt-10 font-serif text-3xl sm:text-4xl">{q.title}</h1>
        <p className="mt-2 text-ink-soft">{q.sub}</p>

        <div className="mt-8 grid gap-3">
          {q.options.map((o) => {
            const selected = answers[q.id] === o.value;
            return (
              <button
                key={o.value}
                onClick={() => pick(q.id, o.value)}
                className={`flex items-center gap-4 rounded-2xl border-2 p-5 text-left transition ${
                  selected
                    ? "border-clay bg-white shadow-md"
                    : "border-transparent bg-white ring-1 ring-ink/5 hover:border-ink/20"
                }`}
              >
                <span className="text-3xl">{o.emoji}</span>
                <span>
                  <span className="block font-semibold">{o.label}</span>
                  <span className="block text-sm text-ink-soft">{o.sub}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
