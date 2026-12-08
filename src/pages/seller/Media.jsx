import { useRef, useState } from "react";
import { UploadCloud, Trash2 } from "lucide-react";
import { api } from "../../lib/api";
import { useApi } from "../../lib/tenant";
import { useMyListings, uploadMedia as upload } from "../../lib/seller";

const AMENITIES = { "Energy efficient features": ["Solar Panels", "Insulated Roof", "Inverter Backup", "Low- Flow Fittings", "Battery Storage", "Natural Ventilation", "Smart Thermostat"], "Other Amenities": ["Swimming Pool", "Elevator", "Garden/ Yard", "Fibre Internet", "Roof Terrace", "Gym", "3 parking spaces", "Event Space", "Water supply", "24h electricity", "Security"] };

const Media = () => {
  const mine = useMyListings();
  const props = [...new Map((mine.data ?? []).map((l) => [l.propertyId, l.property])).values()];
  const [pick, setPick] = useState("");
  const [tab, setTab] = useState("photos");
  const prop = props.find((p) => p.id === pick) ?? props[0];
  const photos = useApi(prop ? `/properties/${prop.id}/photos` : null);
  const plans = useApi(prop ? `/properties/${prop.id}/floor-plans` : null);
  const [adds, setAdds] = useState(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);
  const planRef = useRef(null);
  const chosen = adds ?? prop?.amenities ?? [];

  const guard = async (fn) => { setMsg(""); setBusy(true); try { await fn(); } catch (e) { setMsg(e.message); } finally { setBusy(false); } };
  const addPhotos = (files) => guard(async () => {
    const out = [];
    for (const f of files) { const u = await upload(f); out.push({ url: u.url, key: u.key }); }
    await api(`/properties/${prop.id}/photos`, { method: "POST", body: { photos: out } }); await photos.reload();
  });
  const addPlan = (file) => guard(async () => { const u = await upload(file); await api(`/properties/${prop.id}/floor-plans`, { method: "POST", body: { url: u.url, key: u.key } }); await plans.reload(); });
  const removePhoto = (id) => guard(async () => { await api(`/properties/${prop.id}/photos/${id}`, { method: "DELETE" }); await photos.reload(); });
  const removePlan = (id) => guard(async () => { await api(`/properties/${prop.id}/floor-plans/${id}`, { method: "DELETE" }); await plans.reload(); });
  const saveAmenities = () => guard(async () => { await api(`/properties/${prop.id}`, { method: "PUT", body: { amenities: chosen } }); setMsg("Saved"); await mine.reload(); });

  if (!mine.data) return <p className="text-sm text-neutral-500">{mine.error || "Loading…"}</p>;
  if (!prop) return <p className="rounded-xl bg-white p-6 text-sm text-neutral-500">Create a listing first.</p>;
  return (
    <div className="space-y-4">
      <div><h1 className="text-base font-medium">Photos, and Floor Plan</h1><p className="text-xs text-neutral-500">Upload professional media of property.</p></div>
      <div className="flex flex-wrap items-center gap-3"><select aria-label="Property" value={prop.id} onChange={(e) => { setPick(e.target.value); setAdds(null); }} className="rounded-md border border-neutral-200 bg-white px-2 py-1.5 text-xs">{props.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select>
        <div className="flex rounded-full bg-neutral-100 p-1 text-xs">{[["photos", "Photos"], ["plan", "Floor Plan"], ["amenities", "Amenities"]].map(([k, l]) => <button key={k} type="button" onClick={() => setTab(k)} className={`rounded-full px-4 py-1 ${tab === k ? "bg-brand text-white" : ""}`}>{l}</button>)}</div></div>
      {msg && <p role="alert" className="text-sm text-danger">{msg}</p>}
      <section className="rounded-xl bg-white p-5">
        {tab === "photos" && (<><h2 className="mb-3 text-sm font-medium">Property photos</h2>
          {photos.data === null ? <p className="text-sm text-neutral-500">Loading…</p> : <ul className="grid grid-cols-2 gap-3 tablet:grid-cols-4">{photos.data.map((p) => <li key={p.id} className="relative"><img src={p.url} alt={p.caption ?? ""} className="aspect-[4/3] w-full rounded-lg object-cover" /><button type="button" aria-label="Remove photo" onClick={() => removePhoto(p.id)} className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-black/60 text-white"><Trash2 size={12} /></button></li>)}</ul>}
          <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className="mt-4 grid w-full place-items-center gap-1 rounded-lg border border-dashed border-neutral-300 py-8 text-[11px] text-neutral-500"><UploadCloud size={18} />Upload Images of Your Property. JPG,PNG or PDF. Max 5MB</button>
          <input ref={fileRef} type="file" multiple accept="image/*" className="hidden" onChange={(e) => { addPhotos([...e.target.files]); e.target.value = ""; }} /></>)}
        {tab === "plan" && (<><h2 className="mb-3 text-sm font-medium">Floor Plan</h2>
          {plans.data === null ? <p className="text-sm text-neutral-500">Loading…</p> : plans.data.length === 0 ? <p className="text-sm text-neutral-500">No floor plan uploaded.</p> : <ul className="grid gap-3 tablet:grid-cols-2">{plans.data.map((p) => <li key={p.id} className="relative"><img src={p.url} alt="Floor plan" className="max-h-72 w-full rounded-lg border border-neutral-200 object-contain" /><button type="button" aria-label="Remove floor plan" onClick={() => removePlan(p.id)} className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-black/60 text-white"><Trash2 size={12} /></button></li>)}</ul>}
          <button type="button" disabled={busy} onClick={() => planRef.current?.click()} className="mt-4 rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white">Edit Plan</button>
          <input ref={planRef} type="file" accept="image/*" className="hidden" onChange={(e) => { if (e.target.files?.[0]) addPlan(e.target.files[0]); e.target.value = ""; }} /></>)}
        {tab === "amenities" && (<div className="space-y-4">{Object.entries(AMENITIES).map(([group, list]) => <div key={group}><h2 className="mb-2 text-sm font-medium">{group}</h2><div className="flex flex-wrap gap-1.5">{[...new Set([...list, ...(group === "Other Amenities" ? chosen.filter((c) => !Object.values(AMENITIES).flat().includes(c)) : [])])].map((a) => { const on = chosen.includes(a); return <button key={a} type="button" onClick={() => setAdds(on ? chosen.filter((x) => x !== a) : [...chosen, a])} className={`rounded-full border px-3 py-1 text-[11px] ${on ? "border-brand bg-brand text-white" : "border-neutral-300"}`}>{a}</button>; })}</div></div>)}
          <button type="button" disabled={busy} onClick={saveAmenities} className="w-full rounded-lg bg-brand py-3 text-sm font-semibold text-white">Save Changes</button></div>)}
      </section>
    </div>
  );
};

export default Media;
