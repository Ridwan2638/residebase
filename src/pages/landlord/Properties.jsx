import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Building2, X } from "lucide-react";
import { api } from "../../lib/api";
import { useApi, naira } from "../../lib/tenant";

const UNIT_TYPES = [["studio", "Studio", 0], ["1_bed", "1 bedroom flat", 1], ["2_bed", "2 bedroom flat", 2], ["3_bed", "3 bedroom flat", 3], ["4_bed", "4 bedroom flat", 4], ["duplex", "Duplex", 4]];
const PROP_TYPES = ["apartment", "duplex", "bungalow", "studio", "storey_building", "terrace", "detached", "semi_detached", "penthouse", "commercial"];
const field = "mt-1 block w-full rounded-lg border border-neutral-200 bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand";

const Modal = ({ title, sub, onClose, children }) => (
  <div className="fixed inset-0 z-40 grid place-items-center bg-black/40 p-4" role="dialog" aria-label={title}>
    <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6">
      <div className="mb-1 flex items-start justify-between"><h2 className="text-base font-semibold">{title}</h2><button type="button" aria-label="Close" onClick={onClose}><X size={16} /></button></div>
      {sub && <p className="mb-4 text-xs text-neutral-500">{sub}</p>}{children}
    </div>
  </div>
);

const Card = ({ p, onPost, onEdit, focus }) => {
  const units = useApi(`/properties/${p.id}/units`).data ?? [];
  const occupied = units.filter((u) => u.status === "occupied");
  const revenue = occupied.reduce((t, u) => t + Number(u.rentAmount), 0);
  return (
    <article className={`rounded-xl bg-white p-2 ${focus ? "ring-2 ring-brand" : ""}`}>
      <div className="grid aspect-[16/9] place-items-center rounded-lg bg-gradient-to-br from-brand/25 to-brand/5 text-brand/40"><Building2 size={40} /></div>
      <div className="p-2">
        <h3 className="text-sm font-medium">{p.title}</h3><p className="text-[11px] text-neutral-500">{[p.address, p.lga].filter(Boolean).join(", ")}</p>
        <dl className="my-3 grid grid-cols-3 rounded-lg border border-neutral-200 py-2 text-center text-[10px] text-neutral-500">
          {[["Units", units.length], ["Occupied", occupied.length], ["Revenue/mo", naira(revenue)]].map(([k, v]) => <div key={k}><dd className="text-sm font-semibold text-black">{v}</dd><dt>{k}</dt></div>)}
        </dl>
        <div className="flex gap-2 text-[11px]">
          <Link to="/landlord/tenants" className="flex-1 rounded-md border border-neutral-300 py-1.5 text-center">Tenants</Link>
          <button type="button" onClick={() => onEdit(p)} className="flex-1 rounded-md border border-neutral-300 py-1.5">Edit Property</button>
          <button type="button" onClick={() => onPost(p.id)} className="flex-1 rounded-md bg-brand py-1.5 font-medium text-white">Post Unit</button>
        </div>
      </div>
    </article>
  );
};

const Properties = () => {
  const mine = useApi("/properties/mine?limit=50");
  const [params] = useSearchParams();
  const focus = params.get("focus");
  const [modal, setModal] = useState(null); // {kind:'post'|'add'|'edit', ...}
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const num = (k) => (e) => setF({ ...f, [k]: e.target.value.replace(/\D/g, "") });
  const close = () => { setModal(null); setError(""); setF({}); };
  const props = mine.data ?? [];

  const save = async (e) => {
    e.preventDefault(); setError("");
    try {
      setBusy(true);
      if (modal.kind === "post") {
        const t = UNIT_TYPES.find((x) => x[0] === (f.type ?? "2_bed"));
        const pid = f.property || modal.propertyId || props[0]?.id;
        if (!pid) throw new Error("Choose a property");
        if (!f.name?.trim()) throw new Error("Give the unit a name, e.g. Flat 3B");
        if (!Number(f.rent)) throw new Error("Enter the annual rent");
        await api(`/properties/${pid}/units`, { method: "POST", body: { unitName: f.name.trim(), type: t[0], bedroomCount: t[2], bathroomCount: Math.max(1, t[2] - 1), rentAmount: Math.round((Number(f.rent) * 100) / 12) } });
        if (f.date) await api(`/properties/${pid}`, { method: "PUT", body: { availableFrom: new Date(f.date).toISOString() } });
      } else if (modal.kind === "add") {
        if (!f.title?.trim() || !f.address?.trim() || !f.state?.trim()) throw new Error("Title, address and state are required");
        if (!Number(f.rent)) throw new Error("Enter the annual rent");
        const created = (await api("/properties", { method: "POST", body: { title: f.title.trim(), type: f.type ?? "apartment", purpose: "rent", address: f.address.trim(), state: f.state.trim(), ...(f.lga?.trim() && { lga: f.lga.trim() }), totalUnits: Number(f.units) || 1, basePrice: Number(f.rent) * 100 } })).data;
        try { await api(`/properties/${created.id}/status`, { method: "PATCH", body: { status: "published" } }); } catch { /* stays as draft/pending */ }
      } else {
        await api(`/properties/${modal.property.id}`, { method: "PUT", body: { title: f.title ?? modal.property.title, address: f.address ?? modal.property.address, ...(f.description !== undefined && { description: f.description }) } });
      }
      close(); await mine.reload();
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><h1 className="text-sm font-medium">My Property Overview</h1>
        <div className="flex gap-2 text-xs"><Link to="/landlord/announcements" className="rounded-md px-3 py-1.5">Announce</Link><button type="button" onClick={() => { setF({}); setModal({ kind: "add" }); }} className="rounded-md bg-brand px-3 py-1.5 font-medium text-white">+ Add new property</button></div></div>
      {mine.data === null ? <p className="text-sm text-neutral-500">{mine.error || "Loading…"}</p> : props.length === 0 ? <p className="rounded-xl bg-white p-6 text-sm text-neutral-500">You haven't added a property yet.</p> : (
        <div className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-3">{props.map((p) => <Card key={p.id} p={p} focus={p.id === focus} onPost={(id) => { setF({ property: id }); setModal({ kind: "post", propertyId: id }); }} onEdit={(pp) => { setF({}); setModal({ kind: "edit", property: pp }); }} />)}</div>
      )}

      {modal && (
        <Modal title={modal.kind === "post" ? "Post Vacant Unit" : modal.kind === "add" ? "Add new property" : "Edit Property"} sub={modal.kind === "post" ? "Your property details are auto filled from your profile, review and publish in seconds" : undefined} onClose={close}>
          <form onSubmit={save} className="space-y-3">
            {modal.kind === "post" && (<>
              <div className="grid grid-cols-2 gap-3">
                <label className="text-xs">Property<select className={field} value={f.property ?? props[0]?.id} onChange={set("property")}>{props.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
                <label className="text-xs">Unit Type<select className={field} value={f.type ?? "2_bed"} onChange={set("type")}>{UNIT_TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
                <label className="text-xs">Unit name<input className={field} value={f.name ?? ""} onChange={set("name")} placeholder="Flat 3B" /></label>
                <label className="text-xs">Annual Rent (₦)<input className={field} inputMode="numeric" value={f.rent ?? ""} onChange={num("rent")} /></label>
                <label className="text-xs">Availability<input type="date" className={field} value={f.date ?? ""} onChange={set("date")} /></label>
              </div>
            </>)}
            {modal.kind === "add" && (<>
              <label className="block text-xs">Title<input className={field} value={f.title ?? ""} onChange={set("title")} /></label>
              <div className="grid grid-cols-2 gap-3">
                <label className="text-xs">Type<select className={field} value={f.type ?? "apartment"} onChange={set("type")}>{PROP_TYPES.map((t) => <option key={t} value={t}>{t.replace("_", " ")}</option>)}</select></label>
                <label className="text-xs">Number of units<input className={field} inputMode="numeric" value={f.units ?? "1"} onChange={num("units")} /></label>
                <label className="col-span-2 text-xs">Address<input className={field} value={f.address ?? ""} onChange={set("address")} /></label>
                <label className="text-xs">Area / LGA<input className={field} value={f.lga ?? ""} onChange={set("lga")} /></label>
                <label className="text-xs">State<input className={field} value={f.state ?? ""} onChange={set("state")} /></label>
                <label className="col-span-2 text-xs">Annual Rent (₦)<input className={field} inputMode="numeric" value={f.rent ?? ""} onChange={num("rent")} /></label>
              </div>
            </>)}
            {modal.kind === "edit" && (<>
              <label className="block text-xs">Title<input className={field} defaultValue={modal.property.title} onChange={set("title")} /></label>
              <label className="block text-xs">Address<input className={field} defaultValue={modal.property.address} onChange={set("address")} /></label>
              <label className="block text-xs">Description<textarea rows={3} className={`${field} resize-none`} defaultValue={modal.property.description} onChange={set("description")} /></label>
            </>)}
            {error && <p role="alert" className="text-sm text-danger">{error}</p>}
            <button type="submit" disabled={busy} className="w-full rounded-lg bg-brand py-3 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Saving…" : modal.kind === "post" ? "List Property" : "Save"}</button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Properties;
