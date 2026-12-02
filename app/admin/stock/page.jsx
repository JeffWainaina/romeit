"use client";

import { useEffect, useMemo, useState } from "react";
import { adminApi, API_BASE } from "@/lib/adminApi";

export default function StockIntakePage() {
  const [models, setModels] = useState([]);
  const [units, setUnits] = useState([]);
  const [error, setError] = useState("");
  const [flash, setFlash] = useState("");

  // intake form
  const [modelId, setModelId] = useState("");
  const [variantId, setVariantId] = useState("");
  const [rows, setRows] = useState([{ serial: "", battery_health: "", grade: "A", notes: "" }]);
  const [busy, setBusy] = useState(false);

  const load = () =>
    Promise.all([adminApi.models(), adminApi.units("?status=in_stock")])
      .then(([m, u]) => {
        setModels(m || []);
        setUnits(u || []);
      })
      .catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, []);

  const model = useMemo(
    () => models.find((m) => String(m.id) === String(modelId)),
    [models, modelId]
  );
  const variant = useMemo(
    () => model?.variants.find((v) => String(v.id) === String(variantId)),
    [model, variantId]
  );

  const setRow = (i, key, val) =>
    setRows((r) => r.map((row, j) => (j === i ? { ...row, [key]: val } : row)));

  const submit = async (e) => {
    e.preventDefault();
    if (!variantId) return;
    setBusy(true);
    setError("");
    try {
      const payload = rows
        .filter((r) => r.serial.trim() || rows.length === 1)
        .map((r) => ({
          serial: r.serial.trim(),
          battery_health: r.battery_health ? Number(r.battery_health) : null,
          grade: r.grade,
          notes: r.notes,
        }));
      const res = await adminApi.addUnits(Number(variantId), payload);
      setFlash(
        `${res.created.length} unit${res.created.length > 1 ? "s" : ""} of ${model.name} (${variant.color}) added — live on the storefront now.`
      );
      setRows([{ serial: "", battery_health: "", grade: "A", notes: "" }]);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const markSold = async (id) => {
    try {
      await adminApi.setUnitStatus(id, "sold");
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-8">
      {flash && (
        <p className="rounded-2xl bg-sage/15 px-5 py-4 text-sm font-medium text-sage">
          ✓ {flash}
        </p>
      )}
      {error && (
        <p className="rounded-2xl bg-clay/10 px-5 py-4 text-sm font-medium text-clay">{error}</p>
      )}

      {/* ── Intake form ── */}
      <form onSubmit={submit} className="rounded-[2rem] bg-white p-7 ring-1 ring-ink/5">
        <h2 className="font-serif text-2xl">Log incoming stock</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Pick the model and colour — images come from the archive automatically.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-semibold">Model</span>
            <select
              value={modelId}
              onChange={(e) => {
                setModelId(e.target.value);
                setVariantId("");
              }}
              required
              className="mt-1.5 w-full rounded-full bg-cream px-5 py-3 outline-none ring-1 ring-ink/10"
            >
              <option value="">Select a model…</option>
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} · {m.ram}/{m.storage}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-semibold">Colour variant</span>
            <select
              value={variantId}
              onChange={(e) => setVariantId(e.target.value)}
              required
              disabled={!model}
              className="mt-1.5 w-full rounded-full bg-cream px-5 py-3 outline-none ring-1 ring-ink/10 disabled:opacity-50"
            >
              <option value="">{model ? "Select a colour…" : "Pick a model first"}</option>
              {model?.variants.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.color} ({v.in_stock} currently in stock)
                </option>
              ))}
            </select>
          </label>
        </div>

        {variant && (
          <div className="mt-4 flex items-center gap-4 rounded-2xl bg-cream p-4">
            {variant.images[0] ? (
              <img
                src={`${API_BASE}${variant.images[0]}`}
                alt={variant.color}
                className="h-16 w-24 rounded-xl object-cover"
              />
            ) : (
              <div className="h-16 w-24 rounded-xl bg-cream-dark" />
            )}
            <p className="text-sm text-ink-soft">
              <span className="font-semibold text-ink">{model.name} — {variant.color}.</span>{" "}
              This archived image will be used on the storefront. Nothing to upload.
            </p>
          </div>
        )}

        <div className="mt-6 space-y-3">
          {rows.map((row, i) => (
            <div key={i} className="grid gap-3 sm:grid-cols-[1fr_130px_110px_1fr_40px]">
              <input
                placeholder={`Serial no. (unit ${i + 1})`}
                value={row.serial}
                onChange={(e) => setRow(i, "serial", e.target.value)}
                className="rounded-full bg-cream px-5 py-3 text-sm outline-none ring-1 ring-ink/10"
              />
              <input
                placeholder="Battery %"
                type="number"
                min="1"
                max="100"
                value={row.battery_health}
                onChange={(e) => setRow(i, "battery_health", e.target.value)}
                className="rounded-full bg-cream px-5 py-3 text-sm outline-none ring-1 ring-ink/10"
              />
              <select
                value={row.grade}
                onChange={(e) => setRow(i, "grade", e.target.value)}
                className="rounded-full bg-cream px-4 py-3 text-sm outline-none ring-1 ring-ink/10"
              >
                {["A+", "A", "B"].map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
              <input
                placeholder="Notes (optional)"
                value={row.notes}
                onChange={(e) => setRow(i, "notes", e.target.value)}
                className="rounded-full bg-cream px-5 py-3 text-sm outline-none ring-1 ring-ink/10"
              />
              {rows.length > 1 && (
                <button
                  type="button"
                  onClick={() => setRows((r) => r.filter((_, j) => j !== i))}
                  className="rounded-full text-ink-soft hover:text-clay"
                  aria-label="Remove row"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setRows((r) => [...r, { serial: "", battery_health: "", grade: "A", notes: "" }])}
            className="rounded-full border border-ink/15 px-5 py-2.5 text-sm font-semibold hover:bg-cream-dark"
          >
            + Another unit
          </button>
          <button
            disabled={busy || !variantId}
            className="rounded-full bg-ink px-7 py-2.5 text-sm font-semibold text-cream transition hover:bg-night disabled:opacity-50"
          >
            {busy ? "Saving…" : `Add ${rows.length} unit${rows.length > 1 ? "s" : ""} to stock`}
          </button>
        </div>
      </form>

      {/* ── In-stock units ── */}
      <div className="rounded-[2rem] bg-white p-7 ring-1 ring-ink/5">
        <h2 className="font-serif text-2xl">In stock now ({units.length})</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-ink/10 text-xs uppercase tracking-wide text-ink-soft">
                <th className="py-2 pr-4">Model</th>
                <th className="py-2 pr-4">Colour</th>
                <th className="py-2 pr-4">Serial</th>
                <th className="py-2 pr-4">Battery</th>
                <th className="py-2 pr-4">Grade</th>
                <th className="py-2 pr-4">Received</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {units.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 pr-4 font-medium">{u.model_name}</td>
                  <td className="py-2.5 pr-4">{u.color}</td>
                  <td className="py-2.5 pr-4 text-ink-soft">{u.serial || "—"}</td>
                  <td className="py-2.5 pr-4">{u.battery_health ? `${u.battery_health}%` : "—"}</td>
                  <td className="py-2.5 pr-4">{u.grade}</td>
                  <td className="py-2.5 pr-4 text-ink-soft">
                    {new Date(u.received_at).toLocaleDateString()}
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      onClick={() => markSold(u.id)}
                      className="rounded-full border border-ink/15 px-4 py-1.5 text-xs font-semibold hover:bg-cream-dark"
                    >
                      Mark sold
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
