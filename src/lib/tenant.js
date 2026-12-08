import { useEffect, useState } from "react";
import { api } from "./api";

// Tenant-app money is stored in kobo (Paystack convention): 16600000 kobo = ₦166,000.
export const naira = (kobo) => `₦${(Number(kobo ?? 0) / 100).toLocaleString("en-NG", { maximumFractionDigits: 2 })}`;
export const toKobo = (nairaAmount) => Math.round(Number(nairaAmount) * 100);

export const fmtDate = (iso, opts = { day: "numeric", month: "long", year: "numeric" }) => (iso ? new Date(iso).toLocaleDateString("en-GB", opts) : "—");

/** GET a path once (and again after reload()). Pass null to skip. */
export function useApi(path) {
  const [state, setState] = useState({ data: null, meta: null, error: "", loading: !!path });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!path) return;
    let cancelled = false;
    api(path)
      .then((r) => { if (!cancelled) setState({ data: r.data, meta: r.meta ?? null, error: "", loading: false }); })
      .catch((e) => { if (!cancelled) setState({ data: null, meta: null, error: e.message, loading: false }); });
    return () => { cancelled = true; };
  }, [path, tick]);
  return { ...state, reload: () => setTick((t) => t + 1) };
}

/** The tenant's current lease (active first), or null. */
export function useLease() {
  const r = useApi("/leases?limit=20");
  const list = r.data ?? [];
  const lease = list.find((l) => l.status === "active") ?? list[0] ?? null;
  return { ...r, lease };
}

/** Next due date for monthly rent: same day-of-month as the lease start, on/after today. */
export function nextDueDate(lease) {
  if (!lease) return null;
  const start = new Date(lease.startDate);
  const today = new Date();
  const d = new Date(today.getFullYear(), today.getMonth(), Math.min(start.getDate(), 28));
  if (d < new Date(today.getFullYear(), today.getMonth(), today.getDate())) d.setMonth(d.getMonth() + 1);
  return d;
}

export const daysUntil = (date) => Math.ceil((date - new Date(new Date().toDateString())) / 864e5);
export const monthsSince = (iso) => {
  const s = new Date(iso); const n = new Date();
  return Math.max(0, (n.getFullYear() - s.getFullYear()) * 12 + n.getMonth() - s.getMonth());
};

/** Save text as a file in the browser (used for receipts / summaries until the API serves PDFs). */
export function downloadText(filename, text, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export const currentYear = () => new Date().getFullYear();
export const tomorrowIso = () => new Date(Date.now() + 864e5).toISOString().slice(0, 10);

export const ordinalDay = (n) => {
  if (!n) return "—";
  const s = ["th", "st", "nd", "rd"], v = n % 100;
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
};

export const daysSince = (iso) => (iso ? Math.max(0, Math.floor((new Date().getTime() - new Date(iso).getTime()) / 864e5)) : 0);
