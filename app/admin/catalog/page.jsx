"use client";

import { useEffect, useState } from "react";
import { adminApi, API_BASE } from "@/lib/adminApi";

const emptyModel = {
  slug: "", name: "", line: "", brand: "Apple", year: 2023, chip: "",
  ram: "", storage: "", screen: "", battery: "", blurb: "",
  price: "", oldPrice: "", badge: "",
};

export default function CatalogPage() {
  const [models, setModels] = useState([]);
  const [error, setError] = useState("");
  const [flash, setFlash] = useState("");

  // new variant form
  const [vModelId, setVModelId] = useState("");
  const [vColor, setVColor] = useState("");
  const [vHex, setVHex] = useState("#888888");
  const [vFiles, setVFiles] = useState(null);
  const [vBusy, setVBusy] = useState(false);

  // new model form
  const [showModelForm, setShowModelForm] = useState(false);
  const [m, setM] = useState(emptyModel);
  const [mBusy, setMBusy] = useState(false);

  // variant editor
  const [editing, setEditing] = useState(null); // variant id
  const [eColor, setEColor] = useState("");
  const [eHex, setEHex] = useState("#888888");
  const [eFiles, setEFiles] = useState(null);
  const [eReplace, setEReplace] = useState(false);
  const [eBusy, setEBusy] = useState(false);

  const openEditor = (v) => {
    setEditing(v.id);
    setEColor(v.color);
    setEHex(v.color_hex);
    setEFiles(null);
    setEReplace(false);
  };

  const saveVariant = async (v) => {
    setEBusy(true);
    setError("");
    try {
      if (eColor !== v.color || eHex !== v.color_hex) {
        await adminApi.updateVariant(v.id, eColor, eHex);
      }
      if (eFiles?.length) {
        const fd = new FormData();
        if (eReplace) fd.append("replace", "1");
        for (const f of eFiles) fd.append("images", f);
        await adminApi.addVariantImages(v.id, fd);
      }
      setFlash(`Variant "${eColor}" updated.`);
      setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setEBusy(false);
    }
  };

  const removeImage = async (v, imageId) => {
    setError("");
    try {
      await adminApi.deleteVariantImage(v.id, imageId);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const removeVariant = async (v) => {
    if (!confirm(`Delete variant "${v.color}"? Its photos are removed from the archive.`)) return;
    setError("");
    try {
      await adminApi.deleteVariant(v.id);
      setFlash(`Variant "${v.color}" deleted.`);
      setEditing(null);
      await load();
    } catch (err) {
      if (err.status === 409) {
        if (
          confirm(
            `${err.message}\n\nDelete anyway? This also removes those units, including sold history.`
          )
        ) {
          try {
            await adminApi.deleteVariant(v.id, true);
            setFlash(`Variant "${v.color}" and its units deleted.`);
            setEditing(null);
            await load();
            return;
          } catch (e2) {
            setError(e2.message);
            return;
          }
        }
        return;
      }
      setError(err.message);
    }
  };

  const load = () =>
    adminApi
      .models()
      .then((data) => setModels(data || []))
      .catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, []);

  const createVariant = async (e) => {
    e.preventDefault();
    if (!vModelId || !vColor || !vFiles?.length) return;
    setVBusy(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("model_id", vModelId);
      fd.append("color", vColor);
      fd.append("color_hex", vHex);
      for (const f of vFiles) fd.append("images", f);
      await adminApi.createVariant(fd);
      setFlash(`Variant "${vColor}" archived — future stock of this colour needs no images.`);
      setVColor("");
      setVFiles(null);
      e.target.reset();
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setVBusy(false);
    }
  };

  const createModel = async (e) => {
    e.preventDefault();
    setMBusy(true);
    setError("");
    try {
      await adminApi.createModel({
        ...m,
        year: Number(m.year) || 0,
        price: Number(m.price) || 0,
        oldPrice: Number(m.oldPrice) || 0,
        portability: 5,
        batteryScore: 5,
      });
      setFlash(`Model "${m.name}" created — now add its colour variants below.`);
      setM(emptyModel);
      setShowModelForm(false);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setMBusy(false);
    }
  };

  const field = (key, label, type = "text", span = "") => (
    <label className={`block ${span}`}>
      <span className="text-sm font-semibold">{label}</span>
      <input
        type={type}
        value={m[key]}
        onChange={(e) => setM((s) => ({ ...s, [key]: e.target.value }))}
        className="mt-1.5 w-full rounded-full bg-cream px-5 py-3 text-sm outline-none ring-1 ring-ink/10"
      />
    </label>
  );

  return (
    <div className="space-y-8">
      {flash && (
        <p className="rounded-2xl bg-sage/15 px-5 py-4 text-sm font-medium text-sage">✓ {flash}</p>
      )}
      {error && (
        <p className="rounded-2xl bg-clay/10 px-5 py-4 text-sm font-medium text-clay">{error}</p>
      )}

      {/* ── Add a colour variant (image archived once) ── */}
      <form onSubmit={createVariant} className="rounded-[2rem] bg-white p-7 ring-1 ring-ink/5">
        <h2 className="font-serif text-2xl">Add a colour variant to the archive</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Upload photos once. Every future unit of this colour reuses them.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block lg:col-span-2">
            <span className="text-sm font-semibold">Model</span>
            <select
              value={vModelId}
              onChange={(e) => setVModelId(e.target.value)}
              required
              className="mt-1.5 w-full rounded-full bg-cream px-5 py-3 text-sm outline-none ring-1 ring-ink/10"
            >
              <option value="">Select…</option>
              {models.map((mo) => (
                <option key={mo.id} value={mo.id}>{mo.name}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-semibold">Colour name</span>
            <input
              value={vColor}
              onChange={(e) => setVColor(e.target.value)}
              placeholder="e.g. Midnight"
              required
              className="mt-1.5 w-full rounded-full bg-cream px-5 py-3 text-sm outline-none ring-1 ring-ink/10"
            />
          </label>
          <label className="block">
            <span className="text-sm font-semibold">Swatch</span>
            <input
              type="color"
              value={vHex}
              onChange={(e) => setVHex(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-full bg-cream px-2 ring-1 ring-ink/10"
            />
          </label>
        </div>
        <label className="mt-4 block">
          <span className="text-sm font-semibold">Photos (png/jpg/webp, first = main)</span>
          <input
            type="file"
            accept=".png,.jpg,.jpeg,.webp"
            multiple
            required
            onChange={(e) => setVFiles(e.target.files)}
            className="mt-1.5 w-full rounded-full bg-cream px-5 py-2.5 text-sm ring-1 ring-ink/10 file:mr-4 file:rounded-full file:border-0 file:bg-ink file:px-4 file:py-1.5 file:text-xs file:font-semibold file:text-cream"
          />
        </label>
        <button
          disabled={vBusy}
          className="mt-5 rounded-full bg-ink px-7 py-2.5 text-sm font-semibold text-cream hover:bg-night disabled:opacity-50"
        >
          {vBusy ? "Uploading…" : "Archive variant"}
        </button>
      </form>

      {/* ── Catalog list ── */}
      <div className="rounded-[2rem] bg-white p-7 ring-1 ring-ink/5">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl">Catalog ({models.length} models)</h2>
          <button
            onClick={() => setShowModelForm((s) => !s)}
            className="rounded-full border border-ink/15 px-5 py-2.5 text-sm font-semibold hover:bg-cream-dark"
          >
            {showModelForm ? "Cancel" : "+ New model"}
          </button>
        </div>

        {showModelForm && (
          <form onSubmit={createModel} className="mt-5 grid gap-4 rounded-2xl bg-cream p-5 sm:grid-cols-2 lg:grid-cols-3">
            {field("name", "Name (e.g. MacBook Air 13″ M3)")}
            {field("slug", "Slug (e.g. macbook-air-m3-2024)")}
            {field("brand", "Brand")}
            {field("line", "Line (MacBook / Omen / Legion)")}
            {field("year", "Year", "number")}
            {field("chip", "Chip / CPU")}
            {field("ram", "RAM")}
            {field("storage", "Storage")}
            {field("screen", "Screen")}
            {field("battery", "Battery text")}
            {field("price", "Price (KES)", "number")}
            {field("oldPrice", "Compare-at price (KES)", "number")}
            {field("badge", "Badge (optional)")}
            <label className="block sm:col-span-2 lg:col-span-3">
              <span className="text-sm font-semibold">Blurb</span>
              <textarea
                value={m.blurb}
                onChange={(e) => setM((s) => ({ ...s, blurb: e.target.value }))}
                rows={2}
                className="mt-1.5 w-full rounded-2xl bg-white px-5 py-3 text-sm outline-none ring-1 ring-ink/10"
              />
            </label>
            <button
              disabled={mBusy}
              className="w-fit rounded-full bg-ink px-7 py-2.5 text-sm font-semibold text-cream hover:bg-night disabled:opacity-50"
            >
              {mBusy ? "Creating…" : "Create model"}
            </button>
          </form>
        )}

        <div className="mt-5 space-y-4">
          {models.map((mo) => (
            <div key={mo.id} className="rounded-2xl bg-cream p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-serif text-lg">{mo.name}</p>
                <p className="text-sm text-ink-soft">
                  KSh {Number(mo.price).toLocaleString()} · {mo.total_stock} in stock
                </p>
              </div>
              <div className="mt-3 flex flex-wrap gap-3">
                {mo.variants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => (editing === v.id ? setEditing(null) : openEditor(v))}
                    className={`flex items-center gap-2.5 rounded-xl bg-white p-2 pr-4 text-left ring-1 transition hover:ring-ink/30 ${
                      editing === v.id ? "ring-2 ring-ink" : "ring-ink/5"
                    }`}
                  >
                    {v.images[0] ? (
                      <img
                        src={`${API_BASE}${v.images[0]}`}
                        alt={v.color}
                        className="h-10 w-14 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="h-10 w-14 rounded-lg bg-cream-dark" />
                    )}
                    <div>
                      <p className="text-sm font-semibold">{v.color}</p>
                      <p className="text-xs text-ink-soft">
                        {v.in_stock} in stock · {v.images.length} photo{v.images.length === 1 ? "" : "s"}
                      </p>
                    </div>
                    <span
                      className="ml-1 h-4 w-4 rounded-full ring-1 ring-ink/10"
                      style={{ backgroundColor: v.color_hex }}
                    />
                    <span className="text-xs font-semibold text-ink-soft underline underline-offset-2">
                      {editing === v.id ? "Close" : "Edit"}
                    </span>
                  </button>
                ))}
                {mo.variants.length === 0 && (
                  <p className="text-sm text-ink-soft">No variants yet — add one above.</p>
                )}
              </div>

              {mo.variants
                .filter((v) => editing === v.id)
                .map((v) => (
                  <div key={`edit-${v.id}`} className="mt-4 rounded-2xl bg-white p-5 ring-2 ring-ink">
                    <p className="font-serif text-lg">
                      Edit {mo.name} — {v.color}
                    </p>

                    {/* photos */}
                    <p className="mt-4 text-sm font-semibold">Archive photos</p>
                    <div className="mt-2 flex flex-wrap gap-3">
                      {v.images.map((src, i) => (
                        <div key={src} className="group relative">
                          <img
                            src={`${API_BASE}${src}`}
                            alt=""
                            className="h-20 w-28 rounded-xl object-cover ring-1 ring-ink/10"
                          />
                          <button
                            onClick={() => {
                              if (v.images.length === 1 && !confirm("This is the last photo — the storefront will fall back to the illustration. Delete it?")) return;
                              removeImage(v, v.image_ids[i]);
                            }}
                            className="absolute -right-2 -top-2 hidden h-6 w-6 rounded-full bg-clay text-xs font-bold text-white group-hover:block"
                            title="Delete photo"
                          >
                            ✕
                          </button>
                          {i === 0 && (
                            <span className="absolute bottom-1 left-1 rounded-full bg-ink/80 px-2 py-0.5 text-[10px] font-semibold text-cream">
                              main
                            </span>
                          )}
                        </div>
                      ))}
                      {v.images.length === 0 && (
                        <p className="text-sm text-ink-soft">No photos — using the fallback illustration.</p>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-4">
                      <input
                        type="file"
                        accept=".png,.jpg,.jpeg,.webp"
                        multiple
                        onChange={(e) => setEFiles(e.target.files)}
                        className="rounded-full bg-cream px-4 py-2 text-sm ring-1 ring-ink/10 file:mr-3 file:rounded-full file:border-0 file:bg-ink file:px-3 file:py-1 file:text-xs file:font-semibold file:text-cream"
                      />
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={eReplace}
                          onChange={(e) => setEReplace(e.target.checked)}
                        />
                        Replace existing photos (instead of adding)
                      </label>
                    </div>

                    {/* name + swatch */}
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <label className="block">
                        <span className="text-sm font-semibold">Colour name</span>
                        <input
                          value={eColor}
                          onChange={(e) => setEColor(e.target.value)}
                          className="mt-1.5 w-full rounded-full bg-cream px-5 py-2.5 text-sm outline-none ring-1 ring-ink/10"
                        />
                      </label>
                      <label className="block">
                        <span className="text-sm font-semibold">Swatch</span>
                        <input
                          type="color"
                          value={eHex}
                          onChange={(e) => setEHex(e.target.value)}
                          className="mt-1.5 h-10 w-full rounded-full bg-cream px-2 ring-1 ring-ink/10"
                        />
                      </label>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        onClick={() => saveVariant(v)}
                        disabled={eBusy}
                        className="rounded-full bg-ink px-6 py-2.5 text-sm font-semibold text-cream hover:bg-night disabled:opacity-50"
                      >
                        {eBusy ? "Saving…" : "Save changes"}
                      </button>
                      <button
                        onClick={() => setEditing(null)}
                        className="rounded-full border border-ink/15 px-6 py-2.5 text-sm font-semibold hover:bg-cream-dark"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => removeVariant(v)}
                        className="ml-auto rounded-full bg-clay/10 px-6 py-2.5 text-sm font-semibold text-clay hover:bg-clay/20"
                      >
                        Delete variant
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
