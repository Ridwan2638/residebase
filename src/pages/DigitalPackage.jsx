import { useEffect, useState } from "react";
import { Card } from "../components/ui";
import { api } from "../lib/api";

const fmt = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

// Documents in the closing package are assembled from real records of the selected accepted offer:
// the offer agreement, the escrow receipt (once funded) and the seller's uploaded title documents.
// Only documents with a file URL can be downloaded (see REVIEW.md).
const DigitalPackage = () => {
  const [offers, setOffers] = useState(null);
  const [offerId, setOfferId] = useState("");
  const [escrow, setEscrow] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api("/offers?limit=50")
      .then((r) => { if (cancelled) return; const a = (r.data ?? []).filter((o) => o.status === "accepted"); setOffers(a); setOfferId(a[0]?.id ?? ""); })
      .catch((e) => { if (!cancelled) { setError(e.message); setOffers([]); } });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!offerId) return;
    let cancelled = false;
    api(`/offers/${offerId}/escrow`)
      .then((r) => { if (!cancelled) setEscrow(r.data); })
      .catch(() => { if (!cancelled) setEscrow(null); });
    return () => { cancelled = true; };
  }, [offerId]);

  if (offers === null) return <p className="font-inter text-sm text-neutral-500">Loading…</p>;

  const offer = offers.find((o) => o.id === offerId);
  const items = offer ? [
    { id: "offer", name: "Signed Offer Agreement", meta: "Accepted offer.", date: fmt(offer.updatedAt), url: "" },
    ...(escrow ? [{ id: "escrow", name: "Escrow Payment Receipt", meta: "Funded.", date: fmt(escrow.fundedAt), url: "" }] : []),
    ...(offer.saleListing?.legalDocuments ?? []).map((d) => ({ id: d.type, name: d.type, meta: "Title document.", date: "", url: d.url })),
  ] : [];

  return (
    <div className="space-y-3 font-inter">
      <h1 className="hidden text-lg font-medium desktop:block">Final Closing Package</h1>
      <div className="desktop:max-w-4xl">
        <Card
          title="Download Closing Package"
          action={<button type="button" disabled={!items.some((d) => d.url)} onClick={() => items.filter((d) => d.url).forEach((d) => window.open(d.url, "_blank", "noopener"))} className="rounded-lg bg-brand px-3 py-1.5 text-[11px] font-medium text-white disabled:opacity-50">Download All</button>}
        >
          {offers.length > 1 && (
            <select aria-label="Offer" value={offerId} onChange={(e) => { setEscrow(null); setOfferId(e.target.value); }} className="mb-3 w-full rounded border border-neutral-200 bg-white px-2 py-1.5 text-sm tablet:w-72">
              {offers.map((o) => <option key={o.id} value={o.id}>{o.saleListing?.property?.title}</option>)}
            </select>
          )}
          {offers.length === 0 ? (
            <p className="text-sm text-neutral-500">{error || "Your closing package is assembled once a seller accepts your offer."}</p>
          ) : (
            <ul className="divide-y divide-neutral-100">
              {items.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="text-sm">
                    <p className="font-medium">{d.name}</p>
                    <p className="text-xs text-neutral-500">{d.meta} {d.date}</p>
                  </div>
                  {d.url ? (
                    <a href={d.url} target="_blank" rel="noreferrer" className="rounded-lg border border-neutral-200 px-4 py-1.5 text-[11px] font-medium">Download</a>
                  ) : (
                    <span className="rounded-lg border border-neutral-100 px-4 py-1.5 text-[11px] font-medium text-neutral-400">Pending</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
};

export default DigitalPackage;
