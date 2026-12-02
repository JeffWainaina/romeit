"use client";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers:
      options.body && !(options.body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : undefined,
    ...options,
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }
  if (!res.ok) {
    const msg = data?.error || `Request failed (${res.status})`;
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const adminApi = {
  login: (username, password) =>
    request("/api/admin/login", { method: "POST", body: JSON.stringify({ username, password }) }),
  logout: () => request("/api/admin/logout", { method: "POST" }),
  me: () => request("/api/admin/me"),
  summary: () => request("/api/admin/summary"),
  models: () => request("/api/admin/models"),
  createModel: (model) =>
    request("/api/admin/models", { method: "POST", body: JSON.stringify(model) }),
  createVariant: (formData) =>
    request("/api/admin/variants", { method: "POST", body: formData }),
  updateVariant: (id, color, colorHex) =>
    request(`/api/admin/variants/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ color, color_hex: colorHex }),
    }),
  deleteVariant: (id, force = false) =>
    request(`/api/admin/variants/${id}${force ? "?force=1" : ""}`, { method: "DELETE" }),
  addVariantImages: (id, formData) =>
    request(`/api/admin/variants/${id}/images`, { method: "POST", body: formData }),
  deleteVariantImage: (variantId, imageId) =>
    request(`/api/admin/variants/${variantId}/images/${imageId}`, { method: "DELETE" }),
  units: (params = "") => request(`/api/admin/units${params}`),
  addUnits: (variantId, units) =>
    request("/api/admin/units", {
      method: "POST",
      body: JSON.stringify({ variant_id: variantId, units }),
    }),
  setUnitStatus: (id, status) =>
    request(`/api/admin/units/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
};
