// Server-side helpers: pull live catalog/stock from the Go API,
// fall back to the static catalog if the API is unreachable.
import { products as staticProducts } from "./products";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

function normalize(p) {
  return {
    slug: p.slug,
    name: p.name,
    line: p.line,
    brand: p.brand,
    year: p.year,
    chip: p.chip,
    ram: p.ram,
    storage: p.storage,
    screen: p.screen,
    battery: p.battery,
    grade: "Grade A", // per-unit grades shown on detail page
    price: Number(p.price),
    oldPrice: p.old_price ? Number(p.old_price) : null,
    badge: p.badge || null,
    gradient: Array.isArray(p.gradient) ? p.gradient : ["#d4d4d4", "#7a7a7a"],
    blurb: p.blurb,
    highlights: Array.isArray(p.highlights) ? p.highlights : [],
    scores: p.scores || {},
    portability: p.portability,
    batteryScore: p.battery_score,
    image: p.variants?.find((v) => v.images.length)?.images[0]
      ? `${API_BASE}${p.variants.find((v) => v.images.length).images[0]}`
      : null,
    variants: (p.variants || []).map((v) => ({
      id: v.id,
      color: v.color,
      colorHex: v.color_hex,
      images: v.images.map((i) => `${API_BASE}${i}`),
      inStock: v.in_stock,
    })),
    inStock: p.total_stock,
    live: true,
  };
}

function fallback(p) {
  return { ...p, image: null, variants: [], inStock: null, live: false };
}

export async function fetchProducts() {
  try {
    const res = await fetch(`${API_BASE}/api/products`, {
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) throw new Error(`API ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) throw new Error("empty catalog");
    return { products: data.map(normalize), live: true };
  } catch {
    return { products: staticProducts.map(fallback), live: false };
  }
}

export async function fetchProduct(slug) {
  try {
    const res = await fetch(`${API_BASE}/api/products/${slug}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`API ${res.status}`);
    return normalize(await res.json());
  } catch {
    const p = staticProducts.find((x) => x.slug === slug);
    return p ? fallback(p) : null;
  }
}
