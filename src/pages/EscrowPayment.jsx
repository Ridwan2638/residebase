import { useEffect, useState } from "react";
import { Check, Clock } from "lucide-react";
import { Card } from "../components/ui";
import { api, ApiError } from "../lib/api";
import { escrow as copy } from "../data/buyer";

const naira = (n) => `₦${Number(n).toLocaleString("en-NG")}`;
const statusColor = {
  Complete: "text-green-600",
  "In progress": "text-amber-500",
  "Not Started": "rounded bg-neutral-100 px-1 text-neutral-500",
};
const STEP_LABEL = {
  offer_accepted: "Offer accepted",
  survey_done: "Physical inspection of property",
  legal_search: "Title documents under review by solicitor",
  payment_confirmed: "Balance payment confirmed",
  title_transfer: "Title deed transferred",
  keys_handed: "Keys handed over",
};
const fmtDate = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

const EscrowPayment = () => {
  const [offers, setOffers] = useState(null);
  const [offerId, setOfferId] = useState("");
  const [detail, setDetail] = useState(null); // {escrow, conditions, steps}
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);

  const offer = offers?.find((o) => o.id === offerId);

  const loadDetail = async (id) => {
    const get = async (path) => {
      try { return (await api(path)).data; } catch (e) { if (e instanceof ApiError && e.status === 404) return null; throw e; }
    };
    const [escrow, conditions, steps] = await Promise.all([get(`/offers/${id}/escrow`), get(`/offers/${id}/escrow/conditions`), get(`/offers/${id}/closing`)]);
    return { escrow, conditions: conditions ?? [], steps: steps ?? [] };
  };

  useEffect(() => {
    let cancelled = false;
    api("/offers?limit=50").then((r) => {
      if (cancelled) return;
      const accepted = (r.data ?? []).filter((o) => o.status === "accepted");
      setOffers(accepted);
      if (accepted[0]) setOfferId(accepted[0].id);
    }).catch((e) => { if (!cancelled) { setError(e.message); setOffers([]); } });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!offerId) return;
    let cancelled = false;
    loadDetail(offerId).then((d) => { if (!cancelled) setDetail(d); }).catch((e) => { if (!cancelled) setError(e.message); });
    return () => { cancelled = true; };
  }, [offerId]);

  const deposit = async (e) => {
    e.preventDefault();
    setError("");
    const n = Number(amount);
    if (!n) return setError("Enter an amount");
    if (n > Number(offer.offerAmount)) return setError("Amount can't exceed the offer price");
    setBusy(true);
    try {
      await api(`/offers/${offerId}/escrow/deposit`, { method: "POST", body: { amount: n } });
      setDetail(await loadDetail(offerId));
      setAdding(false); setAmount("");
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  if (offers === null) return <p className="font-inter text-sm text-neutral-500">Loading…</p>;
  if (offers.length === 0) return (
    <div className="font-inter">
      <Card title="Escrow & Payment">
        <p className="text-sm text-neutral-500">{error || "You have no accepted offers yet. Escrow opens once a seller accepts your offer."}</p>
      </Card>
    </div>
  );

  const escrow = detail?.escrow;
  const balance = escrow ? Number(escrow.amount) : 0;
  const price = Number(offer?.offerAmount ?? 0);
  const depositDue = Number(offer?.depositAmount ?? 0) || Math.round(price / 10);
  const breakdown = [
    { label: "Deposit", amount: depositDue },
    { label: "Balance", amount: Math.max(price - depositDue, 0) },
  ];
  const total = price;

  // Backend only knows met / not met: first unmet condition is shown as in progress.
  const firstOpen = detail?.conditions.findIndex((c) => !c.isMet) ?? -1;
  const conditions = (detail?.conditions ?? []).map((c, i) => ({
    label: c.description,
    status: c.isMet ? "Complete" : i === firstOpen ? "In progress" : "Not Started",
  }));
  const done = conditions.filter((c) => c.status === "Complete").length;
  const pct = conditions.length ? Math.min(((done + 0.5) / conditions.length) * 100, 100) : 0;

  const stepsApi = detail?.steps ?? [];
  const tracker = stepsApi.map((t) => ({
    label: STEP_LABEL[t.step] ?? t.step,
    date: t.completedAt ? fmtDate(t.completedAt) : "",
    state: t.status === "completed" ? "done" : t.status === "in_progress" ? "current" : "todo",
  }));
  const trackerStatus = tracker.every((t) => t.state === "done") && tracker.length ? "Complete" : "In progress";

  return (
    <div className="flex flex-col gap-4 font-inter desktop:grid desktop:grid-cols-2 desktop:items-start">
      <div className="contents desktop:block desktop:space-y-4">
        <section className="order-1 rounded-xl bg-brand p-5 text-white">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs">Reside Escrow</p>
            {offers.length > 1 && (
              <select aria-label="Offer" value={offerId} onChange={(e) => { setDetail(null); setError(""); setAdding(false); setOfferId(e.target.value); }} className="max-w-[60%] truncate rounded bg-white/10 px-2 py-1 text-xs text-white outline-none">
                {offers.map((o) => <option key={o.id} value={o.id} className="text-black">{o.saleListing?.property?.title}</option>)}
              </select>
            )}
          </div>
          <p className="my-3 text-3xl font-bold desktop:text-4xl">{naira(balance)}</p>
          <div className="flex gap-3 text-sm">
            <button type="button" disabled={!!escrow} onClick={() => { setAdding(true); setAmount(String(depositDue)); }} className="rounded-lg bg-brand-accent px-5 py-2 disabled:opacity-50 desktop:px-14 desktop:py-3">Add Funds</button>
            <button type="button" disabled title="Funds are released to the seller once conditions are met" className="rounded-lg border border-white/20 px-5 py-2 opacity-50 desktop:px-14 desktop:py-3">Withdraw Funds</button>
          </div>
          {adding && !escrow && (
            <form onSubmit={deposit} className="mt-4 flex gap-2">
              <input aria-label="Amount" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} className="min-w-0 flex-1 rounded-lg bg-white/10 px-3 py-2 text-sm text-white outline-none" />
              <button type="submit" disabled={busy} className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-brand disabled:opacity-60">{busy ? "Paying…" : "Pay"}</button>
            </form>
          )}
          {error && <p role="alert" className="mt-3 text-sm text-red-200">{error}</p>}
        </section>

        <div className="order-2">
          <Card>
            <div className="mb-4 flex items-center gap-4 border-b border-neutral-200 pb-3">
              <h2 className="text-base font-semibold desktop:text-lg desktop:font-medium">Conditions</h2>
              <div className="h-1 flex-1 rounded bg-neutral-200"><div className="h-full rounded bg-brand" style={{ width: `${pct}%` }} /></div>
            </div>
            {conditions.length === 0 && <p className="text-sm text-neutral-500">Conditions appear once the deposit is in escrow.</p>}
            <ul className="space-y-3 text-sm">
              {conditions.map((c) => (
                <li key={c.label} className="flex items-center gap-2">
                  {c.status === "Complete" ? <Check size={16} className="text-green-600" /> : <Clock size={16} className="text-neutral-500" />}
                  <span className={c.status === "Not Started" ? "text-neutral-500" : ""}>{c.label}</span>
                  <span className={`text-sm ${statusColor[c.status]}`}>{c.status}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="order-3">
          <Card title="Title Verification Tracker" action={<span className="text-sm text-amber-500">{trackerStatus}</span>}>
            <ol className="space-y-4">
              {tracker.map((t, i) => (
                <li key={t.label} className="flex items-center gap-3">
                  {t.state === "done" && <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-white"><Check size={16} /></span>}
                  {t.state === "current" && <span className="grid size-8 shrink-0 place-items-center rounded-full border border-brand"><Clock size={14} /></span>}
                  {t.state === "todo" && <span className="grid size-8 shrink-0 place-items-center rounded-full bg-neutral-200 text-sm text-neutral-500">{i + 1}</span>}
                  <div className={`text-sm ${t.state === "todo" ? "text-neutral-500" : ""}`}>
                    <p>{t.label}</p>
                    {t.date && <p className="text-[11px]">{t.date}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>

      <div className="contents desktop:block desktop:space-y-4">
        <div className="order-5">
          <Card title="How Escrow Protects You">
            <ul className="space-y-3 text-sm">
              {copy.protections.map((p) => (
                <li key={p} className="flex items-start gap-2"><Check size={16} className="mt-0.5 shrink-0 text-green-600" />{p}</li>
              ))}
            </ul>
          </Card>
        </div>
        <div className="order-4">
          <Card title="Payment Breakdown">
            <ul className="space-y-3 text-sm">
              {breakdown.map((r) => (
                <li key={r.label} className="flex justify-between"><span className="text-neutral-500">{r.label}</span><span className="font-medium">{naira(r.amount)}</span></li>
              ))}
            </ul>
            <div className="mt-4 flex justify-between border-t border-neutral-200 pt-4 font-medium">
              <span>Total</span><span className="text-lg">{naira(total)}</span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default EscrowPayment;
