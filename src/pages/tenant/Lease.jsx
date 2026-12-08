import { useState } from "react";
import { Link } from "react-router";
import { Download, Check } from "lucide-react";
import { Card } from "../../components/ui";
import { api } from "../../lib/api";
import { useApi, useLease, naira, fmtDate, downloadText } from "../../lib/tenant";

const ITEMS = {
  keys_returned: "Return all keys.", utilities_cleared: "Settle all outstanding balances.", repairs_done: "Repair all damage not in move in report.",
  cleaning_done: "Vacuum and mop all floors.", belongings_removed: "Remove all personal belongings.", forwarding_address: "Leave a forwarding address.",
  meter_reading: "Take final meter readings.", inspection_booked: "Book the final inspection.",
};
const input = "mt-1 block w-full rounded-lg border border-neutral-200 bg-surface px-3 py-2 text-sm outline-none focus:border-brand";

const Lease = () => {
  const { lease: base } = useLease();
  const detail = useApi(base ? `/leases/${base.id}` : null);
  const pays = useApi("/payments?limit=100");
  const moveOut = useMoveOut(base?.id);
  const renewals = useApi(base ? `/leases/${base.id}/renewal-requests` : null);
  const [months, setMonths] = useState(12);
  const [msg, setMsg] = useState("");
  const [insp, setInsp] = useState({ date: "", time: "", note: "" });

  const lease = detail.data ?? base;
  if (!lease) return <p className="text-sm text-neutral-500">{detail.error || "No lease found."}</p>;

  const total = Math.max(1, Math.round((new Date(lease.endDate) - new Date(lease.startDate)) / (30.44 * 864e5)));
  const paid = (pays.data ?? []).filter((p) => p.type === "rent" && p.status === "success").length;
  const contact = lease.application?.agent ?? lease.landlord;
  const record = moveOut.data;
  const checklist = record?.checklist ?? [];
  const done = checklist.filter((c) => c.isCompleted).length;
  const pending = (renewals.data ?? []).find((r) => r.status === "pending");
  const run = async (fn) => { setMsg(""); try { await fn(); } catch (e) { setMsg(e.message); } };

  const startMoveOut = () => run(async () => { await api(`/leases/${lease.id}/move-out`, { method: "POST" }); moveOut.reload(); });
  const toggleItem = (c) => run(async () => { if (!c.isCompleted) { await api(`/leases/${lease.id}/move-out/checklist`, { method: "PATCH", body: { item: c.item } }); moveOut.reload(); } });
  const renew = () => run(async () => { await api(`/leases/${lease.id}/renewal-request`, { method: "POST", body: { durationMonths: months } }); renewals.reload(); setMsg(`${months}-month renewal requested.`); });
  const book = (e) => {
    e.preventDefault();
    run(async () => {
      if (!record) throw new Error("Start your move-out first");
      if (!insp.date || !insp.time) throw new Error("Pick a preferred date and time");
      await api(`/leases/${lease.id}/move-out/inspection-schedule`, { method: "POST", body: { scheduledInspectionDate: new Date(`${insp.date}T${insp.time}`).toISOString() } });
      if (insp.note.trim()) await api(`/leases/${lease.id}/move-out/note`, { method: "POST", body: { note: insp.note.trim() } });
      moveOut.reload(); setMsg("Final inspection booked.");
    });
  };
  const agreement = () => downloadText("lease-agreement-summary.txt", [
    "RESIDE LEASE SUMMARY", `Property: ${lease.property?.title ?? ""}`, `Unit: ${lease.unit?.unitName ?? ""}`,
    `Term: ${fmtDate(lease.startDate)} to ${fmtDate(lease.endDate)}`, `Monthly rent: ${naira(lease.monthlyRent)}`, `Agreement fee: ${naira(lease.agreementFee)}`, `Caution fee: ${naira(lease.cautionFee)}`,
  ].join("\n"));

  return (
    <div className="grid items-start gap-4 desktop:grid-cols-2">
      <div className="space-y-4">
        <Card title="Rent Split - Monthly Autopay">
          <p className="-mt-2 mb-3 text-xs text-neutral-500">{naira(lease.monthlyRent)} on the 1st of every month</p>
          <div className="flex gap-1">{Array.from({ length: Math.min(total, 12) }, (_, i) => <span key={i} className={`h-1.5 flex-1 rounded ${i < paid ? "bg-green-700" : "bg-neutral-200"}`} />)}</div>
          <p className="mt-2 text-xs font-medium text-green-700">{paid} of {total} months paid</p>
        </Card>

        <Card title="Move Out Checklist" action={<span className="text-sm">{done}/{checklist.length || 8} Complete</span>}>
          {!record ? (
            <div><p className="mb-3 text-xs text-neutral-500">Planning to leave? Start your move-out to get your checklist.</p><button type="button" onClick={startMoveOut} className="rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white">Start move-out</button></div>
          ) : (
            <ul className="space-y-2 text-xs">{checklist.map((c) => (
              <li key={c.id}><button type="button" onClick={() => toggleItem(c)} disabled={c.isCompleted} className="flex w-full items-center gap-2 text-left">
                <span className={`grid size-4 place-items-center rounded-full border ${c.isCompleted ? "border-brand bg-brand text-white" : "border-neutral-300"}`}>{c.isCompleted && <Check size={10} />}</span>
                <span className={c.isCompleted ? "text-neutral-400 line-through" : ""}>{ITEMS[c.item] ?? c.item}</span></button></li>
            ))}</ul>
          )}
        </Card>

        <Card title="Schedule Final Inspection">
          <form onSubmit={book} className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs">Preferred Date<input type="date" className={input} value={insp.date} onChange={(e) => setInsp({ ...insp, date: e.target.value })} /></label>
              <label className="block text-xs">Preferred Time<input type="time" className={input} value={insp.time} onChange={(e) => setInsp({ ...insp, time: e.target.value })} /></label>
            </div>
            <label className="block text-xs">Note for Landlord<textarea rows={3} className={`${input} resize-none`} value={insp.note} onChange={(e) => setInsp({ ...insp, note: e.target.value })} /></label>
            {record?.scheduledInspectionDate && <p className="text-xs text-green-700">Scheduled for {fmtDate(record.scheduledInspectionDate)}</p>}
            <button type="submit" className="w-full rounded-lg bg-brand py-3 text-sm font-semibold text-white">Book Inspection</button>
          </form>
        </Card>
      </div>

      <div className="space-y-4">
        <Card title="House Agent Details">
          <div className="flex items-center gap-3 text-sm">
            <span className="grid size-9 place-items-center rounded-full bg-brand/10 font-semibold text-brand">{contact?.firstName?.[0] ?? "?"}</span>
            <div className="flex-1"><p>{contact ? `${contact.firstName} ${contact.lastName}` : "—"}</p><p className="text-xs text-neutral-500">{contact?.phone}</p></div>
            {contact && <Link to={`/tenant/messages?to=${contact.id}`} className="rounded bg-brand/10 px-3 py-1 text-xs font-medium text-brand">Message</Link>}
          </div>
        </Card>

        <Card title="Renewal Options">
          <div className="space-y-2">
            {[12, 6].map((m) => (
              <button key={m} type="button" onClick={() => setMonths(m)} className={`block w-full rounded-lg border px-3 py-3 text-left text-sm ${months === m ? "border-green-600 bg-green-50" : "border-neutral-200"}`}>
                <span className="flex justify-between text-xs"><span>{m} Months Renewal</span>{m === 12 && <span className="text-green-700">Recommended</span>}</span>
                <span className="font-semibold">{naira(Number(lease.monthlyRent) * m)}</span>
              </button>
            ))}
          </div>
          {pending && <p className="mt-3 text-xs text-amber-700">A {pending.durationMonths}-month renewal request is pending.</p>}
          <button type="button" onClick={renew} disabled={!!pending} className="mt-3 w-full rounded-lg bg-brand py-3 text-sm font-semibold text-white disabled:opacity-60">Renew {months} Months</button>
        </Card>

        <Card title="Deposit Refund Estimate">
          <ul className="space-y-2 text-sm">
            <li className="flex justify-between"><span className="text-neutral-500">Security Deposit</span><span>{naira(lease.cautionFee)}</span></li>
            <li className="flex justify-between"><span className="text-neutral-500">Deduction Estimate</span><span className="text-danger">{record?.refundEstimate != null ? naira(Number(lease.cautionFee) - Number(record.refundEstimate)) : "₦0"}</span></li>
            <li className="flex justify-between border-t border-neutral-100 pt-2 font-medium"><span>Est. Refund</span><span>{naira(record?.refundEstimate ?? lease.cautionFee)}</span></li>
          </ul>
        </Card>

        <Card title="Lease Documents">
          <ul className="space-y-2 text-sm">
            <li className="flex items-center justify-between"><span className="text-neutral-600">Lease Agreement</span><button type="button" aria-label="Download lease summary" onClick={agreement}><Download size={14} /></button></li>
            <li className="flex items-center justify-between text-neutral-400"><span>Move In Inspection Report</span><span className="text-[11px]">Not available</span></li>
          </ul>
        </Card>
        {msg && <p role="alert" className="text-xs text-neutral-700">{msg}</p>}
      </div>
    </div>
  );
};

/** Move-out record for a lease; 404 just means "not started". */
function useMoveOut(leaseId) {
  const r = useApi(leaseId ? `/leases/${leaseId}/move-out` : null);
  return { ...r, data: r.data };
}

export default Lease;
