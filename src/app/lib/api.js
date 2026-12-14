import { getTokenFromClient } from "./getTokenFromClient";
export const SERVER_URL = (process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000").replace(/\/+$/, "");
export const CATEGORIES = ["Classic Pizzas","Vegetarian Pizzas","Meat Lovers","Specialty / Gourmet Pizzas","Sides & Appetizers","Beverages & Desserts"];
export async function apiFetch(path, { auth = true, ...opts } = {}) {
  const headers = { "Content-Type": "application/json", ...(opts.headers || {}) };
  if (auth) { const t = await getTokenFromClient().catch(() => null); if (t) headers.Authorization = `Bearer ${t}`; }
  let res;
  try { res = await fetch(`${SERVER_URL}${path}`, { credentials: "include", cache: "no-store", ...opts, headers }); }
  catch { throw new Error("Cannot reach PizzaHub server. Make sure the Express server is running."); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || `Request failed (${res.status})`);
  return data;
}
export const getMe = () => apiFetch("/api/me").then(d => d.user).catch(() => null);
export const dashboardPathFor = (role) => role === "admin" ? "/dashboard/admin" : role === "vendor" ? "/dashboard/vendor" : "/dashboard/customer";
export async function uploadImage(file) {
  const { getTokenFromClient: g } = await import("./getTokenFromClient");
  const token = await g().catch(() => null);
  const fd = new FormData(); fd.append("image", file);
  const res = await fetch(`${SERVER_URL}/api/upload/menu-image`, { method: "POST", credentials: "include", headers: token ? { Authorization: `Bearer ${token}` } : {}, body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Image upload failed");
  return data.url;
}
