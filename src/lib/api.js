// Fallback is the hosted API; set VITE_API_URL (e.g. in .env.local) to use a local backend. `||` so an empty build arg also falls back.
const BASE = import.meta.env.VITE_API_URL || "https://reside-server.onrender.com/v1";
const KEY = "residebase.session";

export const session = {
  get: () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } },
  set: (s) => localStorage.setItem(KEY, JSON.stringify(s)),
  clear: () => localStorage.removeItem(KEY),
};

export class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

let refreshing = null;
const refresh = async () => {
  const s = session.get();
  if (!s?.refreshToken) throw new ApiError("Session expired", 401);
  const res = await fetch(`${BASE}/auth/refresh`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken: s.refreshToken }),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) { session.clear(); throw new ApiError(body?.message ?? "Session expired", 401); }
  session.set({ ...s, ...body.data });
};

/** Returns `{ data, meta }` from the server envelope. Retries once after a token refresh on 401. */
export async function api(path, { method = "GET", body, auth = true, retry = true } = {}) {
  const headers = {};
  const isForm = body instanceof FormData;
  if (body !== undefined && !isForm) headers["Content-Type"] = "application/json";
  const s = session.get();
  if (auth && s?.accessToken) headers.Authorization = `Bearer ${s.accessToken}`;

  const res = await fetch(`${BASE}${path}`, { method, headers, body: body === undefined ? undefined : isForm ? body : JSON.stringify(body) });
  const json = await res.json().catch(() => null);

  if (res.status === 401 && auth && retry && s?.refreshToken) {
    refreshing ??= refresh().finally(() => { refreshing = null; });
    await refreshing;
    return api(path, { method, body, auth, retry: false });
  }
  if (!res.ok) throw new ApiError(json?.message ?? `Request failed (${res.status})`, res.status);
  return { data: json?.data ?? null, meta: json?.meta };
}
