import { api } from "./api";
import { useApi } from "./tenant";

/** Sale prices in this app are plain naira (same convention as the buyer app, see REVIEW.md). */
export const money = (n) => (n == null ? "—" : `₦${Number(n).toLocaleString("en-NG")}`);
export const short = (n) => {
  const v = Number(n);
  if (!Number.isFinite(v)) return "—";
  return v >= 1e9 ? `₦${(v / 1e9).toFixed(1)}B` : v >= 1e6 ? `₦${Math.round(v / 1e6)}M` : `₦${v.toLocaleString("en-NG")}`;
};
export const useMyListings = () => useApi("/sale-listings/mine?limit=50");
export const SELLER_FEES = { agent: 5, legal: 2, tax: 10 };

export const useReceivedOffers = () => {
  const res = useApi("/sale-listings/mine/offers?limit=100");
  return { ...res, offers: (res.data ?? []).map((o) => ({ ...o, listing: o.saleListing })) };
};

export const uploadMedia = async (file) => {
  const fd = new FormData(); fd.append("file", file);
  return (await api("/media/upload", { method: "POST", body: fd })).data;
};
