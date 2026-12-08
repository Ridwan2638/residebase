import { useState } from "react";
import { Check, Clock } from "lucide-react";
import { api } from "../../lib/api";
import { useApi, fmtDate } from "../../lib/tenant";
import { money, useMyListings } from "../../lib/seller";

const LABEL = { offer_accepted: "Offer accepted", survey_done: "Survey done", legal_search: "Legal search", payment_confirmed: "Payment confirmed", title_transfer: "Title transfer", keys_handed: "Keys handed over" };

const Closing = () => {
  const mine = useMyListings();
  const deals = (mine.data ?? []).filter((l) => l.acceptedOffer);
  const [pick, setPick] = useState("");
  const deal = deals.find((d) => d.id === pick) ?? deals[0];
  const steps = useApi(deal ? `/offers/${deal.acceptedOffer.id}/closing` : null);
  const [error, setError] = useState("");

  const setStep = async (step, status) => {
    setError("");
    try { await api(`/offers/${deal.acceptedOffer.id}/closing/${step.step}`, { method: "PATCH", body: { status } }); await steps.reload(); }
    catch (e) { setError(e.message); }
  };

  return (
    <section className="rounded-xl bg-white p-5">
      <h1 className="text-base font-medium">Closing Tracker</h1><p className="mb-4 text-xs text-neutral-500">Move accepted offers through to handover</p>
      {mine.data === null ? <p className="text-sm text-neutral-500">Loading…</p> : deals.length === 0 ? <p className="text-sm text-neutral-500">No accepted offers yet. Accept an offer to start tracking the closing.</p> : (<>
        <select aria-label="Deal" value={deal.id} onChange={(e) => setPick(e.target.value)} className="mb-4 rounded-md border border-neutral-200 bg-surface px-2 py-1.5 text-xs">{deals.map((d) => <option key={d.id} value={d.id}>{d.property?.title} · {money(d.acceptedOffer.amount)}</option>)}</select>
        {error && <p role="alert" className="mb-3 text-sm text-danger">{error}</p>}
        {steps.data === null ? <p className="text-sm text-neutral-500">{steps.error || "Loading…"}</p> : (
          <ol className="space-y-3">{steps.data.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-neutral-200 p-3 text-sm">
              <span className={`grid size-6 place-items-center rounded-full ${s.status === "completed" ? "bg-green-700 text-white" : "border border-neutral-300 text-neutral-400"}`}>{s.status === "completed" ? <Check size={13} /> : <Clock size={13} />}</span>
              <div className="min-w-0 flex-1"><p className="font-medium">{LABEL[s.step] ?? s.step}</p><p className="text-[11px] text-neutral-500">{s.status === "completed" ? `Completed ${fmtDate(s.completedAt)}` : s.status.replace("_", " ")}</p></div>
              {s.status !== "completed" && <div className="flex gap-2 text-xs">{s.status === "pending" && <button type="button" onClick={() => setStep(s, "in_progress")} className="rounded-full border border-neutral-300 px-3 py-1">Start</button>}<button type="button" onClick={() => setStep(s, "completed")} className="rounded-full bg-brand px-3 py-1 text-white">Mark complete</button></div>}
            </li>))}</ol>
        )}</>)}
    </section>
  );
};

export default Closing;
