import { useEffect, useState } from "react";
import { api, ApiError } from "../../lib/api";
import { useApi, naira, fmtDate } from "../../lib/tenant";
import { fullName } from "../../lib/people";

const Photo = ({ photos, label }) => (photos?.length ? <img src={photos[0].url} alt={label} className="h-48 w-full rounded-lg object-cover" /> : <div className="grid h-48 place-items-center rounded-lg bg-neutral-100 text-xs text-neutral-400">No photo</div>);

const Inspections = () => {
  const leases = useApi("/leases?limit=100").data ?? [];
  const [pick, setPick] = useState("");
  const [data, setData] = useState({ id: "", state: "idle" });
  const lease = leases.find((l) => l.id === pick) ?? leases.find((l) => l.status === "expired") ?? leases[0];

  useEffect(() => {
    if (!lease) return;
    let cancelled = false;
    (async () => {
      try {
        const [rec, inn, out] = await Promise.all([api(`/leases/${lease.id}/move-out`), api(`/leases/${lease.id}/move-in/rooms`).catch(() => ({ data: [] })), api(`/leases/${lease.id}/move-out/rooms`)]);
        if (!cancelled) setData({ id: lease.id, state: "ok", rec: rec.data, inn: inn.data ?? [], out: out.data ?? [] });
      } catch (e) { if (!cancelled) setData({ id: lease.id, state: e instanceof ApiError && e.status === 404 ? "none" : "error", message: e.message }); }
    })();
    return () => { cancelled = true; };
  }, [lease]);

  const cur = data.id === lease?.id ? data : { state: "loading" };
  const deposit = Number(lease?.cautionFee ?? 0);
  const refund = Number(cur.rec?.refundEstimate ?? 0);

  return (
    <section className="rounded-xl bg-white p-5">
      <h1 className="text-base font-semibold">Move Out Inspection</h1><p className="mb-3 text-xs text-neutral-500">Side by side move-in vs move-out</p>
      <select aria-label="Lease" value={lease?.id ?? ""} onChange={(e) => setPick(e.target.value)} className="mb-4 w-full max-w-full rounded-md border border-neutral-200 bg-surface px-2 py-1.5 text-xs tablet:w-auto">
        {leases.map((l) => <option key={l.id} value={l.id}>{l.property?.title} · {l.unit?.unitName} · {fullName(l.tenant)} ({l.status})</option>)}
      </select>
      {!lease ? <p className="text-sm text-neutral-500">No leases yet.</p> : cur.state === "loading" ? <p className="text-sm text-neutral-500">Loading…</p> : cur.state === "none" ? <p className="text-sm text-neutral-500">This tenant hasn't started a move-out yet.</p> : cur.state === "error" ? <p role="alert" className="text-sm text-danger">{cur.message}</p> : (
        <div className="space-y-6">
          {cur.out.map((o) => { const i = cur.inn.find((r) => r.name === o.name); const changed = i && i.notes !== o.notes; return (
            <div key={o.id}>
              <div className="mb-2 flex items-center justify-between"><h2 className="text-sm font-medium">{o.name}</h2><span className={`rounded px-2 py-0.5 text-[10px] ${changed ? "bg-red-50 text-red-600" : "bg-green-50 text-green-700"}`}>{changed ? "Changes noted" : "No changes"}</span></div>
              <div className="grid gap-3 tablet:grid-cols-2">
                <div><p className="mb-1 text-[11px] text-green-700">Move-In Inspection</p><Photo photos={i?.photos} label={`${o.name} move-in`} /><p className="mt-1 text-[11px]">Condition: {i?.notes || "—"}</p></div>
                <div><p className="mb-1 text-[11px] text-red-600">Move-Out Inspection</p><Photo photos={o.photos} label={`${o.name} move-out`} /><p className="mt-1 text-[11px]">Condition: {o.notes || "—"}</p></div>
              </div>
            </div>); })}
          {cur.out.length === 0 && <p className="text-sm text-neutral-500">No rooms have been inspected yet.</p>}
          <div className="rounded-lg bg-neutral-50 p-4 text-xs">
            <h2 className="mb-2 text-sm font-medium">Security Deposit Deduction</h2>
            {cur.rec?.landlordNote && <p className="mb-2 text-neutral-600">Note: {cur.rec.landlordNote}</p>}
            <ul className="space-y-1"><li className="flex justify-between"><span>Original Deposit</span><span>{naira(deposit)}</span></li><li className="flex justify-between text-red-600"><span>Total Deductions</span><span>{naira(Math.max(deposit - refund, 0))}</span></li><li className="flex justify-between font-semibold text-green-700"><span>Refund Amount</span><span>{naira(refund)}</span></li></ul>
            {cur.rec?.scheduledInspectionDate && <p className="mt-2 text-neutral-500">Inspection on {fmtDate(cur.rec.scheduledInspectionDate)}</p>}
          </div>
        </div>
      )}
    </section>
  );
};

export default Inspections;
