import { useState } from "react";
import { Link } from "react-router";
import { Home, X } from "lucide-react";
import { api } from "../../lib/api";
import { useApi } from "../../lib/tenant";
import { money, useMyListings } from "../../lib/seller";

const field = "mt-1 block w-full rounded-lg border border-neutral-200 bg-cream px-3 py-2.5 text-sm outline-none focus:border-brand";
const STATUS = { active: "Live", under_offer: "Under offer", draft: "Draft", sold: "Sold", withdrawn: "Cancelled" };
const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-40 grid place-items-center bg-black/40 p-4" role="dialog" aria-label={title}>
    <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-6"><div className="mb-3 flex items-start justify-between"><h2 className="text-base font-semibold">{title}</h2><button type="button" aria-label="Close" onClick={onClose}><X size={16} /></button></div>{children}</div>
  </div>
);

const Listings = () => {
  const mine = useMyListings();
  const props = useApi("/properties/mine?limit=50").data ?? [];
  const [modal, setModal] = useState(null);
  const [f, setF] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const close = () => { setModal(null); setF({}); setError(""); };
  const rows = (mine.data ?? []).filter((l) => l.status !== "sold");
  const listedIds = new Set((mine.data ?? []).filter((l) => l.status !== "withdrawn").map((l) => l.propertyId));
  const options = props.filter((p) => !listedIds.has(p.id));

  const run = async (fn) => { setError(""); setBusy(true); try { await fn(); close(); await mine.reload(); } catch (e) { setError(e.message); } finally { setBusy(false); } };
  const submit = (e) => {
    e.preventDefault();
    if (modal.kind === "cancel") return run(() => api(`/sale-listings/${modal.l.id}/status`, { method: "PATCH", body: { status: "withdrawn" } }));
    if (modal.kind === "edit") {
      const price = Number(f.price ?? modal.l.askingPrice);
      if (!price) return setError("Enter an asking price");
      return run(() => api(`/sale-listings/${modal.l.id}`, { method: "PUT", body: { askingPrice: price, negotiable: (f.negotiable ?? String(modal.l.negotiable)) === "true", ...(f.note !== undefined && { sellerNote: f.note }) } }));
    }
    if (!(f.property ?? options[0]?.id)) return setError("Choose a property");
    if (!Number(f.price)) return setError("Enter an asking price");
    return run(async () => {
      const l = (await api("/sale-listings", { method: "POST", body: { propertyId: f.property ?? options[0].id, askingPrice: Number(f.price), negotiable: f.negotiable !== "false" } })).data;
      await api(`/sale-listings/${l.id}/status`, { method: "PATCH", body: { status: "active" } });
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="text-sm font-medium">My Listings</h1><button type="button" onClick={() => setModal({ kind: "add" })} className="rounded-full bg-brand px-4 py-1.5 text-xs font-medium text-white">+ Add new listing</button></div>
      {mine.data === null ? <p className="text-sm text-neutral-500">{mine.error || "Loading…"}</p> : rows.length === 0 ? <p className="rounded-xl bg-white p-6 text-sm text-neutral-500">No listings yet.</p> : (
        <div className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-3">{rows.map((l) => {
          const age = Math.floor((new Date().getTime() - new Date(l.createdAt).getTime()) / 864e5);
          return (
            <article key={l.id} className="rounded-xl bg-white p-2">
              <div className="grid aspect-[16/9] place-items-center rounded-lg bg-gradient-to-br from-black/15 to-black/5 text-black/30"><Home size={36} /></div>
              <div className="p-2"><h3 className="text-sm font-medium">{l.property?.title}</h3><p className="text-[11px] text-neutral-500">{[l.property?.address, l.property?.state].filter(Boolean).join(", ")}</p>
                <p className="mt-1 text-sm font-semibold">{money(l.askingPrice)}{l.negotiable && <span className="ml-1 text-[10px] font-normal text-neutral-500">negotiable</span>}</p>
                <dl className="my-3 grid grid-cols-3 rounded-lg border border-neutral-200 py-2 text-center text-[10px] text-neutral-500">{[["Offers", l.offerCount], ["Days Listed", age], ["Status", STATUS[l.status] ?? l.status]].map(([k, v]) => <div key={k}><dd className="text-sm font-semibold text-black">{v}</dd><dt>{k}</dt></div>)}</dl>
                <div className="flex gap-2 text-[11px]"><Link to="/seller/offers" className="flex-1 rounded-full bg-brand py-1.5 text-center font-medium text-white">View Offers</Link><button type="button" onClick={() => { setF({}); setModal({ kind: "edit", l }); }} className="flex-1 rounded-full border border-neutral-300 py-1.5">Edit Property</button>{l.status !== "withdrawn" && <button type="button" onClick={() => setModal({ kind: "cancel", l })} className="flex-1 rounded-full border border-neutral-300 py-1.5">Cancel Listing</button>}</div></div>
            </article>); })}</div>
      )}
      {modal && (
        <Modal title={modal.kind === "cancel" ? "Cancel Listing" : modal.kind === "edit" ? "Edit listing" : "Add new listing"} onClose={close}>
          <form onSubmit={submit} className="space-y-3">
            {modal.kind === "cancel" && (<><p className="text-xs text-neutral-500">While cancelled, your listing is unavailable to buyers. No new inquiries or offers will come through. Reactivate anytime.</p><label className="block text-xs">Reasons for cancelling<textarea rows={3} className={`${field} resize-none`} value={f.reason ?? ""} onChange={set("reason")} placeholder="Type reason here" /></label></>)}
            {modal.kind === "edit" && (<><label className="block text-xs">Asking price (₦)<input className={field} inputMode="numeric" defaultValue={modal.l.askingPrice} onChange={(e) => setF({ ...f, price: e.target.value.replace(/\D/g, "") })} /></label>
              <label className="block text-xs">Negotiable<select className={field} defaultValue={String(modal.l.negotiable)} onChange={set("negotiable")}><option value="true">Yes</option><option value="false">No</option></select></label>
              <label className="block text-xs">Note to buyers<textarea rows={3} className={`${field} resize-none`} defaultValue={modal.l.sellerNote} onChange={set("note")} /></label></>)}
            {modal.kind === "add" && (<>{options.length === 0 ? <p className="text-xs text-neutral-500">All of your properties are already listed for sale.</p> : (<><label className="block text-xs">Property<select className={field} value={f.property ?? options[0]?.id} onChange={set("property")}>{options.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
              <label className="block text-xs">Asking price (₦)<input className={field} inputMode="numeric" value={f.price ?? ""} onChange={(e) => setF({ ...f, price: e.target.value.replace(/\D/g, "") })} /></label>
              <label className="block text-xs">Negotiable<select className={field} value={f.negotiable ?? "true"} onChange={set("negotiable")}><option value="true">Yes</option><option value="false">No</option></select></label></>)}</>)}
            {error && <p role="alert" className="text-sm text-danger">{error}</p>}
            <button type="submit" disabled={busy || (modal.kind === "add" && options.length === 0)} className="w-full rounded-lg bg-brand py-3 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Saving…" : modal.kind === "cancel" ? "Cancel Listing" : modal.kind === "edit" ? "Save" : "Publish listing"}</button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Listings;
