import { useEffect, useState } from "react";
import { Check, TriangleAlert } from "lucide-react";
import { Card } from "../components/ui";
import { api } from "../lib/api";
import { safety as sample } from "../data/buyer";

const AreaSafety = () => {
  const [listings, setListings] = useState([]);
  const [listingId, setListingId] = useState("");
  useEffect(() => {
    let cancelled = false;
    api("/sale-listings?limit=50", { auth: false })
      .then((r) => { if (cancelled) return; const l = r.data ?? []; setListings(l); setListingId(l[0]?.id ?? ""); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);
  const prop = listings.find((l) => l.id === listingId)?.property;
  const area = prop ? [prop.lga, prop.state].filter(Boolean).join(", ") : sample.area;
  // Safety figures have no backend source yet: indicative sample data, area name is real (see REVIEW.md).
  const safety = { ...sample, area, landmarks: prop?.nearestLandmark ? [{ name: prop.nearestLandmark, km: "—", drive: "—" }, ...sample.landmarks.slice(0, 3)] : sample.landmarks };
  return (
  <div className="space-y-4 font-inter">
    <div className="flex items-center justify-between">
      <h1 className="hidden text-lg font-medium desktop:block">Area Safety</h1>
      <select aria-label="Property" value={listingId} onChange={(e) => setListingId(e.target.value)} className="w-full rounded border border-neutral-200 bg-white px-2 py-1.5 text-sm tablet:w-72">
        {listings.length === 0 && <option>No properties</option>}
        {listings.map((l) => <option key={l.id} value={l.id}>{l.property?.title} — {l.property?.lga ?? l.property?.state}</option>)}
      </select>
    </div>

    <div className="grid items-start gap-4 desktop:grid-cols-3">
      <div className="space-y-4 desktop:col-span-2">
        <Card title={`Safety Overview- ${safety.area}`} action={<span className="hidden text-sm font-medium text-green-600 tablet:inline">Low Risk Area</span>}>
          <ul className="grid grid-cols-3 gap-2 desktop:gap-4">
            {safety.tiles.map((t) => (
              <li key={t.label} className="flex flex-col rounded-lg bg-surface p-2 text-center desktop:min-h-36 desktop:justify-between desktop:bg-orange-50 desktop:p-3 desktop:text-right">
                <span className="hidden text-sm desktop:block">{t.level}</span>
                <div>
                  <p className="text-xs font-medium desktop:text-sm">{t.label}</p>
                  <p className="text-xs font-semibold desktop:font-normal desktop:text-neutral-500">
                    <span className="desktop:hidden">Safe for Living</span>
                    <span className="hidden desktop:inline">Safe for living</span>
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <h3 className="mb-3 mt-6 text-sm font-medium">Crime Category Breakdown</h3>
          <ul className="space-y-3">
            {safety.crimes.map((c) => (
              <li key={c.label}>
                <div className="flex justify-between text-sm desktop:text-xs desktop:text-neutral-600">
                  <span>{c.label}</span><span>{c.level}</span>
                </div>
                <div className="mt-1 h-1 rounded bg-neutral-200">
                  <div className="h-full rounded bg-brand" style={{ width: `${c.pct}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card title={`Distance to ${safety.area.split(" ")[0]} Landmarks`}>
          <ul className="space-y-3 desktop:space-y-0 desktop:divide-y desktop:divide-neutral-100">
            {safety.landmarks.map((l) => (
              <li key={l.name} className="rounded-xl border border-neutral-100 p-3 desktop:flex desktop:items-center desktop:justify-between desktop:rounded-none desktop:border-0 desktop:px-5 desktop:py-4">
                <p className="mb-2 font-medium desktop:mb-0 desktop:text-sm desktop:font-normal">{l.name}</p>
                <div className="flex gap-2 desktop:block desktop:text-right">
                  <div className="rounded-lg bg-surface px-4 py-2 text-center desktop:bg-transparent desktop:p-0">
                    <p className="text-[11px] desktop:hidden">Distance</p>
                    <p className="text-sm font-semibold desktop:font-medium desktop:text-gold-dark">{l.km}<span className="desktop:hidden">KM</span><span className="hidden desktop:inline"> Km</span></p>
                  </div>
                  <div className="rounded-lg bg-surface px-4 py-2 text-center desktop:bg-transparent desktop:p-0">
                    <p className="text-[11px] desktop:hidden">Drive</p>
                    <p className="text-sm font-semibold desktop:font-normal desktop:text-neutral-500">{l.drive}<span className="desktop:hidden"> mins</span><span className="hidden desktop:inline"> min Drive</span></p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="hidden tablet:block">
        <Card title="Flood Risk Assesment">
          <p className="text-sm font-medium text-green-600">{safety.flood.level}</p>
          <p className="mb-4 text-xs text-neutral-500">{safety.flood.summary}</p>
          <ul className="space-y-3 text-xs text-neutral-600">
            {safety.flood.points.map((p) => (
              <li key={p.text} className="flex items-start gap-2">
                {p.ok ? <Check size={14} className="mt-0.5 shrink-0" /> : <TriangleAlert size={14} className="mt-0.5 shrink-0" />}
                {p.text}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  </div>
);
};

export default AreaSafety;
