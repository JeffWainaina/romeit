"use client";

import { useState } from "react";
import LaptopVisual from "./LaptopVisual";

export default function VariantGallery({ product }) {
  const withImages = product.variants?.filter((v) => v.images.length) || [];
  const [selected, setSelected] = useState(withImages[0] || product.variants?.[0] || null);
  const [imgIdx, setImgIdx] = useState(0);

  const images = selected?.images || [];

  return (
    <div>
      <div className="overflow-hidden rounded-3xl bg-cream-dark">
        {images[imgIdx] ? (
          <img
            src={images[imgIdx]}
            alt={`${product.name} — ${selected.color}`}
            className="aspect-[8/5] w-full object-cover"
          />
        ) : (
          <div className="p-8">
            <LaptopVisual gradient={product.gradient} id={`pdp-${product.slug}`} className="w-full" />
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div className="mt-3 flex gap-2">
          {images.map((src, i) => (
            <button
              key={src}
              onClick={() => setImgIdx(i)}
              className={`overflow-hidden rounded-xl ring-2 transition ${
                i === imgIdx ? "ring-ink" : "ring-transparent hover:ring-ink/30"
              }`}
            >
              <img src={src} alt="" className="h-14 w-20 object-cover" />
            </button>
          ))}
        </div>
      )}

      {product.variants?.length > 0 && (
        <div className="mt-5">
          <p className="text-sm font-semibold">
            Colour: <span className="font-normal text-ink-soft">{selected?.color}</span>
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {product.variants.map((v) => (
              <button
                key={v.id}
                onClick={() => {
                  setSelected(v);
                  setImgIdx(0);
                }}
                disabled={v.inStock === 0}
                className={`flex items-center gap-2 rounded-full border-2 py-1.5 pl-2 pr-4 text-sm font-medium transition ${
                  selected?.id === v.id
                    ? "border-ink bg-white"
                    : "border-transparent bg-white ring-1 ring-ink/10 hover:border-ink/30"
                } ${v.inStock === 0 ? "opacity-40" : ""}`}
              >
                <span
                  className="h-5 w-5 rounded-full ring-1 ring-ink/15"
                  style={{ backgroundColor: v.colorHex }}
                />
                {v.color}
                <span className={`text-xs ${v.inStock > 0 ? "text-sage" : "text-clay"}`}>
                  {v.inStock > 0 ? `${v.inStock} left` : "out"}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
