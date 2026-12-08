import { useState } from "react";
import { useSearchParams } from "react-router";
import ListingCard from "../../components/ListingCard";
import { api } from "../../lib/api";
import { useApi } from "../../lib/tenant";

const TYPES = ["apartment", "duplex", "studio", "bungalow", "terrace", "penthouse"];
// ₦ ranges per year, expressed in kobo for the API
const RANGES = [["₦0 - ₦500K", 0, 50000000], ["₦500K - ₦2M", 50000000, 200000000], ["₦2M - ₦10M", 200000000, 1000000000], ["₦10M Above", 1000000000, null]];

const Browse = () => {
  const [params] = useSearchParams();
  const [type, setType] = useState("");
  const [range, setRange] = useState(-1);
  const [onlySaved, setOnlySaved] = useState(false);
  const [saved, setSaved] = useState(null); // propertyId -> true
  const q = params.get("q") ?? "";

  const qs = new URLSearchParams({ purpose: "rent", limit: "40" });
  if (type) qs.set("type", type);
  if (range >= 0) { qs.set("minPrice", String(RANGES[range][1])); if (RANGES[range][2]) qs.set("maxPrice", String(RANGES[range][2])); }
  const list = useApi(`/properties?${qs}`);
  const featured = useApi("/properties/featured");
  const favs = useApi("/favourites?limit=100");
  const savedIds = saved ?? Object.fromEntries((favs.data ?? []).map((f) => [f.propertyId, true]));

  const toggle = async (p) => {
    const was = !!savedIds[p.id];
    setSaved({ ...savedIds, [p.id]: !was });
    try { await api(was ? `/favourites/${p.id}` : "/favourites", was ? { method: "DELETE" } : { method: "POST", body: { propertyId: p.id } }); }
    catch { setSaved({ ...savedIds, [p.id]: was }); }
  };

  const needle = q.trim().toLowerCase();
  const rows = (list.data ?? []).filter((p) => (!needle || `${p.title} ${p.lga} ${p.state} ${p.address}`.toLowerCase().includes(needle)) && (!onlySaved || savedIds[p.id]));
  const feat = (featured.data ?? []).filter((p) => p.purpose !== "sale").slice(0, 4);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 p-4 desktop:flex-row">
      <aside className="shrink-0 space-y-5 rounded-xl bg-white p-4 text-xs desktop:w-52 desktop:self-start">
        <fieldset><legend className="mb-2 font-semibold uppercase text-neutral-500">Property type</legend>
          {TYPES.map((t) => <label key={t} className="flex items-center gap-2 py-1 capitalize"><input type="radio" name="type" checked={type === t} onChange={() => setType(t)} />{t}</label>)}
          <button type="button" onClick={() => setType("")} className="mt-1 text-brand underline">Any type</button></fieldset>
        <fieldset><legend className="mb-2 font-semibold text-neutral-500">Price range</legend>
          {RANGES.map(([l], i) => <label key={l} className="flex items-center gap-2 py-1"><input type="radio" name="range" checked={range === i} onChange={() => setRange(i)} />{l}</label>)}
          <button type="button" onClick={() => setRange(-1)} className="mt-1 text-brand underline">Any price</button></fieldset>
        <label className="flex items-center gap-2"><input type="checkbox" checked={onlySaved} onChange={(e) => setOnlySaved(e.target.checked)} />Favourites</label>
      </aside>

      <main className="min-w-0 flex-1 space-y-8">
        {feat.length > 0 && !needle && !type && range < 0 && (
          <section><h2 className="mb-3 text-base font-semibold">Featured Apartments</h2>
            <div className="grid grid-cols-2 gap-4 tablet:grid-cols-4">{feat.map((p) => <ListingCard key={p.id} property={p} saved={!!savedIds[p.id]} onToggleSave={toggle} />)}</div></section>
        )}
        <section><h2 className="mb-3 text-base font-semibold">{needle ? `Results for “${q}”` : "Apartments for rent"}</h2>
          {list.data === null ? <p className="text-sm text-neutral-500">{list.error || "Loading…"}</p> : rows.length === 0 ? <p className="text-sm text-neutral-500">No apartments match these filters.</p> : (
            <div className="grid grid-cols-2 gap-4 tablet:grid-cols-3 desktop:grid-cols-4">{rows.map((p) => <ListingCard key={p.id} property={p} saved={!!savedIds[p.id]} onToggleSave={toggle} />)}</div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Browse;
