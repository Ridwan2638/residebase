import { useEffect, useState } from "react";
import { Card, Field, TextArea, PrimaryButton, Pill } from "../components/ui";
import { api } from "../lib/api";
import { offerTips } from "../data/buyer";

const OFFER_TYPES = ["Outright Purchase", "Mortgage", "Instalment Plan"];
const naira = (n) => `₦${Number(n).toLocaleString("en-NG")}`;
const STATUS = { pending: "Pending", countered: "Countered", accepted: "Accepted", rejected: "Rejected", withdrawn: "Withdrawn" };
const EMPTY = { listingId: "", price: "", type: OFFER_TYPES[0], closing: "", deposit: "", note: "", expiry: "" };

const DigitalOffer = () => {
  const [listings, setListings] = useState([]);
  const [offers, setOffers] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const num = (k) => (e) => setForm({ ...form, [k]: e.target.value.replace(/\D/g, "") });

  const loadOffers = async () => {
    try {
      const r = await api("/offers?limit=50");
      setOffers(r.data ?? []);
    } catch (e) {
      setError(e.message);
      setOffers([]);
    }
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([api("/sale-listings?limit=50", { auth: false }), api("/offers?limit=50")])
      .then(([l, o]) => {
        if (cancelled) return;
        setListings(l.data ?? []);
        setOffers(o.data ?? []);
      })
      .catch((e) => {
        if (cancelled) return;
        setError(e.message);
        setOffers([]);
      });
    return () => { cancelled = true; };
  }, []);

  const selected = listings.find((l) => l.id === form.listingId);

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setDone(false);
    if (!form.listingId) return setError("Select a property");
    const price = Number(form.price);
    if (!price) return setError("Enter your offer price");
    const deposit = form.deposit ? Number(form.deposit) : undefined;
    if (deposit !== undefined && deposit > price) return setError("Deposit can't be higher than the offer price");
    if (form.expiry && new Date(form.expiry) < new Date(new Date().toDateString())) return setError("Expiry date is in the past");
    const body = {
      offerAmount: price,
      offerType: form.type,
      ...(form.closing && { preferredClosing: form.closing }),
      ...(deposit !== undefined && { depositAmount: deposit }),
      ...(form.note.trim() && { message: form.note.trim() }),
      ...(form.expiry && { expiresAt: new Date(`${form.expiry}T23:59:59`).toISOString() }),
    };
    setBusy(true);
    try {
      await api(`/sale-listings/${form.listingId}/offers`, { method: "POST", body });
      setForm(EMPTY);
      setDone(true);
      await loadOffers();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const withdraw = async (id) => {
    setError("");
    try {
      await api(`/offers/${id}/withdraw`, { method: "PATCH" });
      await loadOffers();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="grid items-start gap-4 font-inter desktop:grid-cols-2">
      <Card title="Digital Offers">
        <form className="space-y-4" onSubmit={submit}>
          <label className="block text-sm">
            Select Property
            <select value={form.listingId} onChange={set("listingId")} className="mt-2 block w-full rounded-lg border border-neutral-200 bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand">
              <option value="">Choose a property for sale</option>
              {listings.map((l) => (
                <option key={l.id} value={l.id}>{l.property?.title} — {l.property?.lga ?? l.property?.state}</option>
              ))}
            </select>
          </label>
          {selected && <p className="text-xs text-neutral-500">Asking price {naira(selected.askingPrice)}{selected.negotiable ? " (negotiable)" : ""}</p>}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Your Offer Price" inputMode="numeric" value={form.price} onChange={num("price")} />
            <label className="block text-sm">
              Offer Type
              <select value={form.type} onChange={set("type")} className="mt-2 block w-full rounded-lg border border-neutral-200 bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand">
                {OFFER_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
            <Field label="Preferred Closing" type="date" value={form.closing} onChange={set("closing")} />
            <Field label="Deposit" inputMode="numeric" value={form.deposit} onChange={num("deposit")} />
          </div>
          <TextArea label="Conditions/ Note" value={form.note} onChange={set("note")} />
          <Field label="Expiry" type="date" value={form.expiry} onChange={set("expiry")} />
          {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          {done && <p className="text-sm text-positive">Offer submitted.</p>}
          <div className="pt-4"><PrimaryButton type="submit" disabled={busy}>{busy ? "Submitting…" : "Submit Offer"}</PrimaryButton></div>
        </form>
      </Card>

      <div className="space-y-4">
        <Card title="Offer Strategy Tips">
          <ul className="space-y-2">
            {offerTips.map((t) => (
              <li key={t} className="whitespace-pre-line rounded-xl border border-gold bg-cream px-3 py-3 text-sm">{t}</li>
            ))}
          </ul>
        </Card>

        <Card title="Your Offers">
          {offers === null ? (
            <p className="text-sm text-neutral-500">Loading…</p>
          ) : offers.length === 0 ? (
            <p className="text-sm text-neutral-500">You haven't made any offers yet.</p>
          ) : (
            <ul className="space-y-2">
              {offers.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 rounded-xl border border-gold bg-cream px-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{o.saleListing?.property?.title ?? "Property"}</p>
                    <p className="text-xs text-neutral-600">
                      {naira(o.offerAmount)}{o.counterAmount ? ` · counter ${naira(o.counterAmount)}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Pill>{STATUS[o.status] ?? o.status}</Pill>
                    {(o.status === "pending" || o.status === "countered") && (
                      <button type="button" onClick={() => withdraw(o.id)} className="rounded-full border border-danger px-3 py-1 text-xs font-medium text-danger">Withdraw</button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
};

export default DigitalOffer;
