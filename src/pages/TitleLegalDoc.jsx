import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { Card, Field, PrimaryButton } from "../components/ui";
import { api } from "../lib/api";
import { drawings } from "../data/buyer";

const SURVEYORS = ["COREN Registered Surveyor", "Licensed Land Surveyor", "Quantity Surveyor"];

const TitleLegalDoc = () => {
  const [listings, setListings] = useState(null);
  const [listingId, setListingId] = useState("");
  const [date, setDate] = useState("");
  const [type, setType] = useState(SURVEYORS[0]);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api("/sale-listings?limit=50", { auth: false })
      .then((r) => { if (cancelled) return; const l = r.data ?? []; setListings(l); setListingId(l[0]?.id ?? ""); })
      .catch((e) => { if (!cancelled) { setError(e.message); setListings([]); } });
    return () => { cancelled = true; };
  }, []);

  const listing = listings?.find((l) => l.id === listingId);
  const docs = listing?.legalDocuments ?? [];

  const book = async (e) => {
    e.preventDefault();
    setError(""); setDone(false);
    if (!listing) return setError("Select a property");
    if (!date) return setError("Pick a preferred date");
    const scheduledAt = new Date(`${date}T09:00`);
    if (scheduledAt < new Date()) return setError("Preferred date must be in the future");
    setBusy(true);
    try {
      await api(`/sale-listings/${listing.id}/inspection-bookings`, { method: "POST", body: { scheduledAt: scheduledAt.toISOString(), scope: ["survey"], inspector: type, notes: `Surveyor booking: ${type}` } });
      setDate(""); setDone(true);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
  <div className="space-y-4 font-inter">
    <div className="flex items-center justify-between">
      <h1 className="hidden text-lg font-medium desktop:block">Title and Legal Document</h1>
      <select aria-label="Property" value={listingId} onChange={(e) => { setListingId(e.target.value); setDone(false); }} className="w-full rounded border border-neutral-200 bg-white px-2 py-1.5 text-sm tablet:w-72">
        {listings === null && <option>Loading…</option>}
        {listings?.length === 0 && <option>No properties for sale</option>}
        {listings?.map((l) => <option key={l.id} value={l.id}>{l.property?.title} — {l.property?.lga ?? l.property?.state}</option>)}
      </select>
    </div>

    <Card title="Title Verification" action={<span className={`hidden text-sm font-medium tablet:inline ${docs.length ? "text-green-600" : "text-neutral-500"}`}>{docs.length ? "Documents on file" : "No documents yet"}</span>}>
      {docs.length === 0 ? (
        <p className="text-sm text-neutral-500">The seller hasn't uploaded title documents for this property yet.</p>
      ) : (
      <ul className="grid grid-cols-2 gap-3 desktop:grid-cols-4 desktop:gap-4">
        {docs.map((d) => (
          <li key={d.type} className="flex flex-col items-center gap-1 rounded-lg bg-green-50 px-2 py-6 text-center desktop:py-10">
            <FileText size={20} className="mb-2 text-green-600" />
            <p className="text-xs font-medium desktop:text-sm">{d.type}</p>
            <p className="text-[11px] text-neutral-500 desktop:text-xs">{listing?.property?.state}</p>
            {d.url && <a href={d.url} target="_blank" rel="noreferrer" className="text-[11px] text-gold-dark underline">View</a>}
          </li>
        ))}
      </ul>
      )}
    </Card>

    <div className="grid items-start gap-4 desktop:grid-cols-2">
      <Card title="Architectural and Structural Drawings">
        <ul className="space-y-2">
          {drawings.map((d) => (
            <li key={d.id} className="flex items-start justify-between gap-3 rounded-lg border border-gold bg-cream px-3 py-2.5 desktop:items-center">
              <div className="text-sm">
                <p className="font-medium desktop:font-normal">{d.title}</p>
                <p className="text-xs text-neutral-600">{d.note}</p>
              </div>
              <span className="text-sm font-medium text-gold-dark">{d.status}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Book A Verified Surveyor">
        <form className="space-y-4" onSubmit={book}>
          <p className="rounded-xl bg-cream px-4 py-3 text-xs text-gold-dark desktop:text-sm">
            Always verify boundary markers with an independent COREN registered surveyor before completing purchase.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Preferred Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            <Field label="Property" readOnly value={listing?.property?.title ?? ""} />
          </div>
          <label className="block text-sm">Surveyor Type
            <select value={type} onChange={(e) => setType(e.target.value)} className="mt-2 block w-full rounded-lg border border-neutral-200 bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand">
              {SURVEYORS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          {done && <p className="text-sm text-positive">Surveyor booked. See it under Inspection &amp; Tour.</p>}
          <div className="pt-6"><PrimaryButton type="submit" disabled={busy}>{busy ? "Booking…" : "Book Verified Surveyor"}</PrimaryButton></div>
        </form>
      </Card>
    </div>
  </div>
  );
};

export default TitleLegalDoc;
