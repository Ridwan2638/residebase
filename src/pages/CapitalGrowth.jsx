import { useEffect, useState } from "react";
import { Card, Field } from "../components/ui";
import { api } from "../lib/api";
import { growth } from "../data/buyer";

const naira = (n) => `₦${Math.round(n).toLocaleString("en-NG")}`;

const CapitalGrowth = () => {
  const [listings, setListings] = useState([]);
  const [listingId, setListingId] = useState("");
  const [price, setPrice] = useState(""); // "" = follow the selected listing's asking price
  const [years, setYears] = useState("");

  useEffect(() => {
    let cancelled = false;
    api("/sale-listings?limit=50", { auth: false })
      .then((r) => { if (cancelled) return; const l = r.data ?? []; setListings(l); setListingId(l[0]?.id ?? ""); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);
  const listing = listings.find((l) => l.id === listingId);
  const place = listing?.property?.lga ?? listing?.property?.state ?? "Area";
  const shownPrice = price !== "" ? price : listing ? String(listing.askingPrice) : "";

  const p = Number(shownPrice.replace(/,/g, ""));
  const y = Number(years);
  const ready = p > 0 && y > 0;
  const projected = ready ? p * (1 + growth.cagr / 100) ** y : 0;
  const gain = projected - p;
  const max = Math.max(...growth.values.map((v) => v.index));

  return (
    <div className="space-y-4 font-inter">
      <div className="flex items-center justify-between">
        <h1 className="hidden text-lg font-medium desktop:block">Capital Growth</h1>
        <select aria-label="Property" value={listingId} onChange={(e) => { setListingId(e.target.value); setPrice(""); }} className="rounded border border-neutral-200 bg-white px-2 py-1.5 text-xs">
          {listings.length === 0 && <option>No properties</option>}
          {listings.map((l) => <option key={l.id} value={l.id}>{l.property?.title} — {l.property?.lga ?? l.property?.state}</option>)}
        </select>
      </div>

      <div className="space-y-4 desktop:max-w-4xl">
        <Card title="Property Growth- 5 years">
          <div className="flex items-center justify-between rounded-lg border border-gold bg-cream px-4 py-3">
            <span className="text-xs">{place} 5 years average CAGR</span>
            <span className="text-2xl font-medium desktop:text-3xl">+{growth.fiveYearCagr}%</span>
          </div>
          <ul className="mt-6 flex h-44 items-end gap-2 desktop:h-48 desktop:gap-3">
            {growth.values.map((v, i) => (
              <li key={v.year} className="flex h-full flex-1 flex-col justify-end text-center text-xs text-neutral-500">
                <div
                  className={i === growth.values.length - 1 ? "bg-gold-dark" : "bg-[#c8aa80]"}
                  style={{ height: `${(v.index / max) * 85}%` }}
                />
                <span className="mt-1">{v.year}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Investment Projection">
          <div className="space-y-4">
            <Field label="Purchase Price" inputMode="numeric" value={shownPrice} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))} />
            <Field label="Holding Period (years)" inputMode="numeric" value={years} onChange={(e) => setYears(e.target.value)} />
            <div className="rounded-lg border border-gold bg-cream p-4">
              <p className="text-xs text-neutral-600">Projected value at {growth.cagr}% CAGR</p>
              <p className="my-2 text-2xl font-bold desktop:text-3xl">{ready ? naira(projected) : "—"}</p>
              {ready && <p className="text-xs text-neutral-600">Gain: {naira(gain)} (+{Math.round((gain / p) * 100)}%)</p>}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default CapitalGrowth;
