import { useState } from "react";
import { api } from "../../lib/api";
import { useApi, fmtDate } from "../../lib/tenant";
import { money, short, useMyListings } from "../../lib/seller";

const field = "mt-1 block w-full rounded-lg border border-neutral-200 bg-cream px-3 py-2.5 text-sm outline-none focus:border-brand";
const ADDS = ["Solar Panels", "Pool", "Smart Security", "Generator", "Garden"];

const MarketValue = () => {
  const mine = useMyListings();
  const [pick, setPick] = useState("");
  const listings = (mine.data ?? []).filter((l) => l.status !== "withdrawn");
  const l = listings.find((x) => x.id === pick) ?? listings[0];
  const value = useApi(l ? `/sale-listings/${l.id}/market-value` : null).data;
  const comps = useApi(l ? `/sale-listings/${l.id}/comparable-sales` : null).data;
  const [f, setF] = useState({});
  const [msg, setMsg] = useState({ ok: false, text: "" });
  const [busy, setBusy] = useState(false);
  const est = value?.estimatedValue;
  const asking = Number(l?.askingPrice ?? 0);
  const diff = est ? ((asking - est) / est) * 100 : null;
  const amenities = f.adds ?? l?.property?.amenities ?? [];

  const save = async (e) => {
    e.preventDefault(); setMsg({ ok: false, text: "" }); setBusy(true);
    try {
      const body = { ...(f.area && { totalAreaSqm: Number(f.area) }), ...(f.location && { address: f.location }), ...(f.adds && { amenities: f.adds }) };
      if (Object.keys(body).length) await api(`/properties/${l.propertyId}`, { method: "PUT", body });
      if (f.price && Number(f.price) !== asking) await api(`/sale-listings/${l.id}`, { method: "PUT", body: { askingPrice: Number(f.price) } });
      setF({}); setMsg({ ok: true, text: "Property updated" }); await mine.reload();
    } catch (err) { setMsg({ ok: false, text: err.message }); } finally { setBusy(false); }
  };

  if (!mine.data) return <p className="text-sm text-neutral-500">{mine.error || "Loading…"}</p>;
  if (!l) return <p className="rounded-xl bg-white p-6 text-sm text-neutral-500">Create a listing to see its market value.</p>;
  return (
    <div className="space-y-4">
      <div><h1 className="text-base font-medium">Market Value Estimator</h1><p className="text-xs text-neutral-500">Price based on recent comparable sales in your area.</p></div>
      <select aria-label="Listing" value={l.id} onChange={(e) => { setPick(e.target.value); setF({}); }} className="rounded-md border border-neutral-200 bg-white px-2 py-1.5 text-xs">{listings.map((x) => <option key={x.id} value={x.id}>{x.property?.title}</option>)}</select>
      <div className="grid items-start gap-4 desktop:grid-cols-[1.5fr_1fr]">
        <section className="rounded-xl bg-white p-5"><h2 className="mb-3 text-sm font-medium">Estimated Value Range - {l.property?.address}</h2>
          {est ? (<><div className="grid grid-cols-2 gap-3 text-center"><div className="rounded-xl border border-neutral-200 p-4"><p className="text-2xl font-semibold">{short(est * 0.85)}</p><p className="text-xs text-neutral-500">Conservative (−15%)</p></div><div className="rounded-xl bg-brand p-4 text-white"><p className="text-2xl font-semibold">{short(est)}</p><p className="text-xs opacity-80">Recommended</p></div></div>
            <p className={`mt-3 rounded-lg p-3 text-xs ${diff > 5 ? "bg-amber-50 text-amber-800" : "bg-green-50 text-green-800"}`}>Your asking price of {money(asking)} is {Math.abs(diff).toFixed(1)}% {diff >= 0 ? "above" : "below"} the recommended value.</p></>) : <p className="text-sm text-neutral-500">Not enough comparable sales to estimate a value.</p>}
          <h3 className="mb-2 mt-5 text-sm font-medium">Comparable Sales</h3>
          {!comps ? <p className="text-sm text-neutral-500">Loading…</p> : comps.length === 0 ? <p className="text-sm text-neutral-500">No comparable sales found in {l.property?.lga ?? "this area"}.</p> : (
            <ul className="divide-y divide-neutral-100 text-xs">{comps.map((c) => { const d = est ? ((Number(c.salePrice) - est) / est) * 100 : 0; return <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5"><span><b className="font-medium">{c.address}</b><br /><span className="text-neutral-500">{c.bedroomCount} beds · {c.areaSqm} m² · sold {fmtDate(c.soldAt)}</span></span><span className="text-right"><b>{short(c.salePrice)}</b><br /><span className="text-neutral-500">{money(Math.round(Number(c.salePrice) / Number(c.areaSqm)))}/m²</span></span><span className={d < 0 ? "text-red-600" : "text-green-700"}>{d > 0 ? "+" : ""}{d.toFixed(1)}%</span></li>; })}</ul>)}
        </section>
        <section className="rounded-xl bg-white p-5"><h2 className="mb-3 text-sm font-medium">Edit your property details</h2>
          <form onSubmit={save} className="space-y-3">
            <label className="block text-xs">Total Area (m²)<input className={field} inputMode="numeric" defaultValue={l.property?.totalAreaSqm ?? ""} key={`a${l.id}`} onChange={(e) => setF({ ...f, area: e.target.value.replace(/\D/g, "") })} /></label>
            <label className="block text-xs">Location<input className={field} defaultValue={l.property?.address} key={`l${l.id}`} onChange={(e) => setF({ ...f, location: e.target.value })} /></label>
            <div><p className="mb-1 text-xs">Value Adds</p><div className="flex flex-wrap gap-1.5">{ADDS.map((a) => { const on = amenities.includes(a); return <button key={a} type="button" onClick={() => setF({ ...f, adds: on ? amenities.filter((x) => x !== a) : [...amenities, a] })} className={`rounded-full border px-2.5 py-1 text-[11px] ${on ? "border-brand bg-brand text-white" : "border-neutral-300"}`}>{a}</button>; })}</div></div>
            <label className="block text-xs">Current Value (₦)<input className={field} inputMode="numeric" defaultValue={asking} key={`p${l.id}`} onChange={(e) => setF({ ...f, price: e.target.value.replace(/\D/g, "") })} /></label>
            {msg.text && <p role={msg.ok ? "status" : "alert"} className={`text-sm ${msg.ok ? "text-green-700" : "text-danger"}`}>{msg.text}</p>}
            <button type="submit" disabled={busy} className="w-full rounded-lg bg-brand py-3 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Saving…" : "Update Property"}</button>
          </form></section>
      </div>
    </div>
  );
};

export default MarketValue;
