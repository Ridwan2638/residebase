import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, Check, Clock, UploadCloud, MapPin } from "lucide-react";
import MakePayment from "../../components/MakePayment";
import { api, ApiError } from "../../lib/api";
import { useApi, useLease, naira } from "../../lib/tenant";

const STEPS = ["Inspection Photos", "Make First Payment", "Set up Auto Pay"];
const DEFAULT_ROOMS = ["Living Room", "Master Bedroom", "2nd Room", "3rd Room", "Kitchen", "Bathroom 1", "Bathroom 2"];
const field = "mt-1 block w-full rounded-lg border border-neutral-200 bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand";

const MoveIn = () => {
  const { lease, loading } = useLease();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [rooms, setRooms] = useState(null);
  const [error, setError] = useState("");
  const leaseId = lease?.id;

  const loadRooms = async (id) => (await api(`/leases/${id}/move-in/rooms`)).data ?? [];

  // Make sure the move-in record and the default rooms exist.
  useEffect(() => {
    if (!leaseId) return;
    let cancelled = false;
    (async () => {
      try {
        let list;
        try { list = await loadRooms(leaseId); }
        catch (e) {
          if (!(e instanceof ApiError) || e.status !== 404) throw e;
          await api(`/leases/${leaseId}/move-in`, { method: "POST" });
          list = [];
        }
        if (list.length === 0) {
          for (const name of DEFAULT_ROOMS) await api(`/leases/${leaseId}/move-in/rooms`, { method: "POST", body: { name } });
          list = await loadRooms(leaseId);
        }
        if (!cancelled) setRooms(list);
      } catch (e) { if (!cancelled) { setError(e.message); setRooms([]); } }
    })();
    return () => { cancelled = true; };
  }, [leaseId]);

  const refresh = async () => setRooms(await loadRooms(leaseId));

  return (
    <div className="theme-tenant min-h-screen bg-surface font-inter">
      <header className="flex items-center gap-4 border-b border-neutral-200 bg-white px-4 py-3">
        <button type="button" aria-label="Back" onClick={() => navigate(-1)} className="tablet:hidden"><ArrowLeft size={18} /></button>
        <Link to="/tenant" className="hidden items-center gap-1 text-lg font-extrabold text-brand tablet:flex"><MapPin size={16} />RESIDE</Link>
        <p className="text-sm font-semibold tablet:hidden">Move In</p>
        <ol className="ml-auto flex items-center gap-3 text-[11px] tablet:mx-auto">
          {STEPS.map((s, i) => (
            <li key={s} className={`flex items-center gap-1 ${i + 1 === step ? "font-semibold text-brand" : i + 1 < step ? "text-green-700" : "text-neutral-400"}`}>
              <span className={`grid size-5 place-items-center rounded-full border text-[10px] ${i + 1 === step ? "border-brand" : i + 1 < step ? "border-green-700 bg-green-700 text-white" : "border-neutral-300"}`}>{i + 1 < step ? <Check size={10} /> : i + 1}</span>
              <span className="hidden tablet:inline">{s}</span>
            </li>))}
        </ol>
      </header>

      <div className="mx-auto max-w-6xl space-y-4 p-4">
        <section className="rounded-2xl bg-brand p-6 text-lg font-semibold leading-snug text-white tablet:text-xl">Upload your inspection photos, pay your first rent, and set up autopay all before you collect your keys</section>
        <div className="grid items-start gap-4 desktop:grid-cols-[2fr_1fr]">
          <div>
            {!lease ? <Box title="Move in"><p className="text-sm text-neutral-500">{loading ? "Loading…" : "You need an active lease to start move-in. Finish your application first."}</p></Box>
              : step === 1 ? <Photos leaseId={leaseId} rooms={rooms} error={error} refresh={refresh} onDone={() => setStep(2)} />
              : step === 2 ? <FirstPayment lease={lease} onDone={() => setStep(3)} />
              : <Autopay lease={lease} onDone={() => navigate("/tenant")} />}
          </div>
          <aside className="space-y-4">
            <Box title="YOUR UNIT" small>
              <p className="text-sm font-medium">{lease?.property?.title ?? "—"}{lease?.unit ? `, ${lease.unit.unitName}` : ""}</p>
              <p className="mb-3 text-xs text-neutral-500">{[lease?.property?.lga, lease?.property?.state].filter(Boolean).join(", ")}</p>
              <ul className="space-y-1.5 text-xs">{[["Monthly Rent", lease?.monthlyRent], ["Agreement Fee", lease?.agreementFee], ["Caution Fee", lease?.cautionFee]].map(([l, v]) => <li key={l} className="flex justify-between"><span className="text-neutral-500">{l}</span><span>{naira(v)}</span></li>)}</ul>
            </Box>
            <Box title="APPLICATION STATUS" small>
              <ul className="space-y-2 text-xs">{["Move in inspection in progress", "Make Payment", "Enable Autopay"].map((l, i) => <li key={l} className="flex items-center gap-2">{i + 1 < step ? <Check size={12} className="text-green-700" /> : <Clock size={12} className={i + 1 === step ? "text-brand" : "text-neutral-300"} />}<span className={i + 1 <= step ? "" : "text-neutral-400"}>{l}</span></li>)}</ul>
            </Box>
          </aside>
        </div>
      </div>
    </div>
  );
};

const Box = ({ title, small, children }) => (
  <section className="rounded-xl bg-white p-5"><h2 className={small ? "mb-3 text-[11px] font-semibold tracking-wide text-neutral-500" : "mb-4 text-[11px] font-semibold tracking-wide text-neutral-500"}>{small ? title : title.toUpperCase()}</h2>{children}</section>
);

const Photos = ({ leaseId, rooms, error: loadError, refresh, onDone }) => {
  const [active, setActive] = useState("");
  const [notes, setNotes] = useState({});
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);
  if (rooms === null) return <Box title="Inspection photos"><p className="text-sm text-neutral-500">Loading…</p></Box>;
  if (rooms.length === 0) return <Box title="Inspection photos"><p className="text-sm text-danger">{loadError || "Couldn't load rooms."}</p></Box>;

  const room = rooms.find((r) => r.id === active) ?? rooms[0];
  const note = notes[room.id] ?? room.notes ?? "";
  const allDone = rooms.every((r) => r.isComplete);

  const upload = async (file) => {
    if (!file) return;
    setMsg(""); setBusy(true);
    try {
      const fd = new FormData(); fd.append("file", file);
      const up = (await api("/media/upload", { method: "POST", body: fd })).data;
      await api(`/leases/${leaseId}/move-in/rooms/${room.id}/photos`, { method: "POST", body: { url: up.url, key: up.key } });
      await refresh();
    } catch (e) { setMsg(e.message); } finally { setBusy(false); }
  };
  const complete = async () => {
    setMsg("");
    if (!(room.photos?.length)) return setMsg("Add at least one photo of this room first");
    setBusy(true);
    try {
      await api(`/leases/${leaseId}/move-in/rooms/${room.id}`, { method: "PATCH", body: { isComplete: true, ...(note.trim() && { notes: note.trim() }) } });
      await refresh();
      const next = rooms.find((r) => r.id !== room.id && !r.isComplete);
      if (next) setActive(next.id);
    } catch (e) { setMsg(e.message); } finally { setBusy(false); }
  };
  const removePhoto = async (photoId) => { try { await api(`/leases/${leaseId}/move-in/rooms/${room.id}/photos/${photoId}`, { method: "DELETE" }); await refresh(); } catch (e) { setMsg(e.message); } };

  return (
    <Box title="Inspection photos">
      <ul className="mb-4 flex flex-wrap gap-2">{rooms.map((r) => (
        <li key={r.id}><button type="button" onClick={() => setActive(r.id)} className={`flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs ${r.id === room.id ? "border-brand bg-brand text-white" : "border-neutral-200"}`}>{r.name}{r.isComplete && <Check size={12} />}</button></li>))}</ul>
      <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className="grid w-full place-items-center gap-1 rounded-lg border border-dashed border-neutral-300 px-4 py-10 text-center text-[11px] text-neutral-500 disabled:opacity-60"><UploadCloud size={18} />Tap to take photo or upload image.<span>JPG,PNG or PDF. Max 5MB</span></button>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
      <label className="mt-3 block text-xs">Add notes about this room<textarea rows={2} className={`${field} resize-none`} value={note} onChange={(e) => setNotes({ ...notes, [room.id]: e.target.value })} /></label>
      {room.photos?.length > 0 && <ul className="mt-3 grid grid-cols-3 gap-2">{room.photos.map((p) => <li key={p.id} className="relative"><img src={p.url} alt="" className="aspect-[4/3] w-full rounded-lg object-cover" /><button type="button" aria-label="Remove photo" onClick={() => removePhoto(p.id)} className="absolute right-1 top-1 grid size-5 place-items-center rounded-full bg-black/60 text-xs text-white">×</button></li>)}</ul>}
      {msg && <p role="alert" className="mt-3 text-sm text-danger">{msg}</p>}
      <button type="button" onClick={complete} disabled={busy || room.isComplete} className="mt-4 w-full rounded-lg bg-brand py-3 text-sm font-semibold text-white disabled:opacity-60">{room.isComplete ? `${room.name} complete` : `Mark ${room.name} as Complete`}</button>
      {allDone && <button type="button" onClick={onDone} className="mt-3 w-full rounded-lg border border-brand py-3 text-sm font-semibold text-brand">Continue to payment</button>}
    </Box>
  );
};

const FirstPayment = ({ lease, onDone }) => {
  const pays = useApi("/payments?limit=100");
  const [paying, setPaying] = useState(null);
  const done = (type) => (pays.data ?? []).some((p) => p.leaseId === lease.id && p.type === type && p.status === "success");
  const items = [["agreement_fee", "Agreement fee", lease.agreementFee], ["caution_fee", "Caution fee", lease.cautionFee], ["rent", "First month's rent", lease.monthlyRent]];
  return (
    <Box title="Make first payment">
      <ul className="space-y-3">{items.map(([type, label, amount]) => (
        <li key={type} className="flex items-center justify-between rounded-lg border border-neutral-100 p-3 text-sm"><div><p>{label}</p><p className="text-xs text-neutral-500">{naira(amount)}</p></div>
          {done(type) ? <span className="flex items-center gap-1 text-xs text-green-700"><Check size={12} />Paid</span> : <button type="button" onClick={() => setPaying({ type, amount })} className="rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white">Pay</button>}</li>))}</ul>
      <button type="button" onClick={onDone} className="mt-4 w-full rounded-lg border border-brand py-3 text-sm font-semibold text-brand">Continue</button>
      {paying && <MakePayment lease={lease} fixed={paying} defaultAmount={String(Number(paying.amount) / 100)} onClose={() => setPaying(null)} />}
    </Box>
  );
};

const Autopay = ({ lease, onDone }) => {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const enable = async () => {
    setError(""); setBusy(true);
    try {
      const pm = (await api("/payment-methods")).data?.[0];
      if (!pm) throw new Error("Add a payment card first (from Settings > Payment & Wallet)");
      await api("/autopay", { method: "POST", body: { leaseId: lease.id, frequency: "monthly", preferredDay: 1, paymentMethodId: pm.id } });
      onDone();
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  return (
    <Box title="Set up autopay">
      <p className="mb-4 text-sm">Pay {naira(lease.monthlyRent)} automatically on the 1st of every month so you never miss rent.</p>
      {error && <p role="alert" className="mb-3 text-sm text-danger">{error}</p>}
      <button type="button" onClick={enable} disabled={busy} className="w-full rounded-lg bg-brand py-3 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Enabling…" : "Enable Autopay"}</button>
      <button type="button" onClick={onDone} className="mt-3 w-full text-xs text-neutral-500 underline">Skip for now</button>
    </Box>
  );
};

export default MoveIn;
