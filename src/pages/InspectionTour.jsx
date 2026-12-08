import { useEffect, useState } from "react";
import { CircleCheck, Circle, Star, Play } from "lucide-react";
import { Card, Pill, Field, PrimaryButton } from "../components/ui";
import { api } from "../lib/api";
import { inspectionScope, inspectors, tourRooms } from "../data/buyer";

const naira = (n) => `₦${n.toLocaleString("en-NG")}`;

const when = (iso) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

const InspectionTour = () => {
  const [listings, setListings] = useState([]);
  const [bookings, setBookings] = useState(null);
  const [form, setForm] = useState({ listingId: "", date: "", time: "" });
  const [inspector, setInspector] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const loadBookings = async () => {
    try { setBookings((await api("/sale-listings/bookings/mine")).data ?? []); } catch (e) { setError(e.message); setBookings([]); }
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([api("/sale-listings?limit=50", { auth: false }), api("/sale-listings/bookings/mine")])
      .then(([l, b]) => { if (!cancelled) { setListings(l.data ?? []); setBookings(b.data ?? []); } })
      .catch((e) => { if (!cancelled) { setError(e.message); setBookings([]); } });
    return () => { cancelled = true; };
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setDone(false);
    if (!form.listingId) return setError("Select a property to inspect");
    if (!form.date || !form.time) return setError("Pick an inspection date and time");
    if (scope.length === 0) return setError("Select at least one inspection scope");
    const scheduledAt = new Date(`${form.date}T${form.time}`);
    if (scheduledAt < new Date()) return setError("Inspection time must be in the future");
    setBusy(true);
    try {
      await api(`/sale-listings/${form.listingId}/inspection-bookings`, {
        method: "POST",
        body: { scheduledAt: scheduledAt.toISOString(), scope, ...(inspector && { inspector }) },
      });
      setForm({ listingId: "", date: "", time: "" }); setInspector(""); setDone(true);
      await loadBookings();
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const cancel = async (id) => {
    setError("");
    try { await api(`/sale-listings/bookings/${id}/cancel`, { method: "PATCH" }); await loadBookings(); } catch (err) { setError(err.message); }
  };

  const [scope, setScope] = useState(inspectionScope.map((s) => s.id));
  const [room, setRoom] = useState(tourRooms[0]);
  const toggle = (id) => setScope(scope.includes(id) ? scope.filter((x) => x !== id) : [...scope, id]);

  return (
    <div className="space-y-6 font-inter">
      <div className="grid items-start gap-4 desktop:grid-cols-2">
        <Card title="Book Professional Inspection">
          <form className="space-y-4" onSubmit={submit}>
            <label className="block text-sm">
              Property to Inspect
              <select value={form.listingId} onChange={set("listingId")} className="mt-2 block w-full rounded-lg border border-neutral-200 bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand">
                <option value="">Choose a property</option>
                {listings.map((l) => <option key={l.id} value={l.id}>{l.property?.title} — {l.property?.lga ?? l.property?.state}</option>)}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Inspection Date" type="date" value={form.date} onChange={set("date")} />
              <Field label="Inspection Time" type="time" value={form.time} onChange={set("time")} />
            </div>
            <fieldset>
              <legend className="mb-3 text-sm font-medium">Inspection Scope</legend>
              <ul className="space-y-3">
                {inspectionScope.map((s) => {
                  const on = scope.includes(s.id);
                  return (
                    <li key={s.id}>
                      <button type="button" aria-pressed={on} onClick={() => toggle(s.id)} className="flex w-full items-center gap-3 text-left">
                        {on ? <CircleCheck size={18} className="shrink-0 text-brand" /> : <Circle size={18} className="shrink-0 text-neutral-300" />}
                        <span className="flex-1 text-sm">
                          {s.label}
                          <span className="block text-xs text-neutral-500">{s.note}</span>
                        </span>
                        <span className="text-xs font-medium">{naira(s.price)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </fieldset>
            {inspector && <p className="text-xs text-neutral-600">Inspector: {inspector}</p>}
            <p className="text-sm font-medium">Estimated cost: {naira(inspectionScope.filter((s) => scope.includes(s.id)).reduce((t, s) => t + s.price, 0))}</p>
            {error && <p role="alert" className="text-sm text-danger">{error}</p>}
            {done && <p className="text-sm text-positive">Inspection booked.</p>}
            <div className="pt-2"><PrimaryButton type="submit" disabled={busy}>{busy ? "Booking…" : "Book Inspection"}</PrimaryButton></div>
          </form>
        </Card>

        <Card title="Inspectors Near You">
          <ul className="space-y-2">
            {inspectors.map((i) => (
              <li key={i.id} className="flex items-center justify-between gap-3 rounded-xl border border-gold bg-cream px-3 py-2">
                <div className="text-sm">
                  <p className="font-medium desktop:font-normal">{i.name}</p>
                  <p className="flex flex-wrap items-center gap-x-1 text-neutral-700">
                    {i.cert}. {i.fee}. <Star size={12} className="fill-current" />{i.rating}
                    <span className="hidden desktop:inline">({i.reviews} reviews)</span>
                  </p>
                </div>
                <button type="button" onClick={() => setInspector(i.name)} className="rounded-full"><Pill>Book</Pill></button>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card title="Your Inspections">
        {bookings === null ? <p className="text-sm text-neutral-500">Loading…</p> : bookings.length === 0 ? (
          <p className="text-sm text-neutral-500">No inspections booked yet.</p>
        ) : (
          <ul className="space-y-2">
            {bookings.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 rounded-xl border border-gold bg-cream px-3 py-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium">{b.property?.title ?? "Property"}</p>
                  <p className="text-xs text-neutral-600">{when(b.scheduledAt)}{b.inspector ? ` · ${b.inspector}` : ""}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Pill>{b.status[0].toUpperCase() + b.status.slice(1)}</Pill>
                  {(b.status === "pending" || b.status === "confirmed") && (
                    <button type="button" onClick={() => cancel(b.id)} className="rounded-full border border-danger px-3 py-1 text-xs font-medium text-danger">Cancel</button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <section>
        <h2 className="mb-3 text-base font-semibold desktop:text-lg desktop:font-medium">Virtual Tour</h2>

        <div className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 desktop:hidden">
          {tourRooms.map((r) => (
            <button key={r} onClick={() => setRoom(r)} className={`shrink-0 rounded-full border px-5 py-1.5 text-sm ${room === r ? "border-brand bg-brand text-white" : "border-neutral-200 bg-white"}`}>{r}</button>
          ))}
        </div>

        <div className="overflow-hidden rounded-2xl desktop:bg-black">
          <div className="hidden justify-end p-4 desktop:flex">
            <span className="rounded-full border border-green-500 px-3 py-1 text-[11px] font-medium text-green-400">● Live preview</span>
          </div>
          <div aria-label={`${room} 360° preview`} className="grid h-52 place-items-center bg-green-600 desktop:h-[28rem] desktop:bg-neutral-700">
            <span className="grid size-14 place-items-center rounded-full bg-white"><Play size={20} className="text-neutral-700" /></span>
          </div>
          <div className="hidden gap-3 p-4 desktop:flex">
            {tourRooms.map((r) => (
              <button key={r} onClick={() => setRoom(r)} className={`rounded-lg border px-3 py-1.5 text-[11px] text-white ${room === r ? "border-white/60 bg-white/20" : "border-white/20"}`}>{r}</button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex gap-3">
          <button className="rounded-lg bg-brand px-6 py-2.5 text-xs font-medium text-white">Share Tour Link</button>
          <button className="rounded-lg border border-neutral-200 bg-white px-6 py-2.5 text-xs font-medium">Embed Code</button>
        </div>
      </section>
    </div>
  );
};

export default InspectionTour;
