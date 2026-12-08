import { useState } from "react";
import { Link } from "react-router";
import { api } from "../../lib/api";
import { fmtDate } from "../../lib/tenant";
import { fullName } from "../../lib/people";
import { money, useReceivedOffers } from "../../lib/seller";

const Offers = () => {
  const res = useReceivedOffers();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [counter, setCounter] = useState(null);
  const [amount, setAmount] = useState("");
  const open = res.offers.filter((o) => ["pending", "countered"].includes(o.status));
  const best = Math.max(0, ...open.map((o) => Number(o.offerAmount)));

  const act = async (o, action, body) => {
    setError(""); setBusy(o.id);
    try { await api(`/offers/${o.id}/${action}`, { method: "PATCH", ...(body && { body }) }); setCounter(null); await res.reload(); }
    catch (e) { setError(e.message); } finally { setBusy(""); }
  };

  return (
    <section className="rounded-xl bg-white p-5">
      <h1 className="text-base font-medium">Manage Offers</h1><p className="mb-4 text-xs text-neutral-500">Review and compare offers from potential buyers</p>
      {error && <p role="alert" className="mb-3 text-sm text-danger">{error}</p>}
      {res.data === null ? <p className="text-sm text-neutral-500">{res.error || "Loading…"}</p> : res.offers.length === 0 ? <p className="text-sm text-neutral-500">No offers yet.</p> : (
        <ul className="space-y-4">{res.offers.map((o) => {
          const isOpen = ["pending", "countered"].includes(o.status);
          return (
            <li key={o.id} className="rounded-xl border border-neutral-200 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-sm font-medium">{fullName(o.buyer)}</p><p className="text-[11px] text-neutral-500">{o.listing?.property?.title} · received {fmtDate(o.createdAt)}</p></div>
                <div className="text-right"><p className="text-lg font-semibold">{money(o.offerAmount)}</p><p className={`text-[11px] ${isOpen && Number(o.offerAmount) === best ? "text-green-700" : "text-neutral-500"}`}>{isOpen && Number(o.offerAmount) === best ? "• Best Offer" : o.status}{o.counterAmount ? ` · countered ${money(o.counterAmount)}` : ""}</p></div></div>
              <dl className="my-3 grid grid-cols-2 rounded-lg border border-neutral-200 py-2 text-center text-[10px] text-neutral-500 tablet:grid-cols-4">{[["Payment", o.offerType ?? "—"], ["Closing", o.preferredClosing ? fmtDate(o.preferredClosing) : "—"], ["Deposit", o.depositAmount ? money(o.depositAmount) : "—"], ["Expires", o.expiresAt ? fmtDate(o.expiresAt) : "—"]].map(([k, v]) => <div key={k}><dd className="text-xs font-semibold text-black">{v}</dd><dt>{k}</dt></div>)}</dl>
              {o.message && <p className="mb-3 text-xs text-neutral-600">“{o.message}”</p>}
              {isOpen ? (<div className="flex flex-wrap gap-2 text-xs"><button type="button" disabled={busy === o.id} onClick={() => act(o, "accept")} className="rounded-full bg-brand px-4 py-1.5 font-medium text-white">Accept Offer</button><button type="button" onClick={() => { setCounter(o.id); setAmount(""); }} className="rounded-full border border-neutral-300 px-4 py-1.5">Counter Offer</button><button type="button" disabled={busy === o.id} onClick={() => act(o, "reject")} className="rounded-full border border-red-300 px-4 py-1.5 text-red-600">Reject Offer</button></div>)
                : o.status === "accepted" ? <Link to="/seller/closing" className="text-xs text-brand underline">Track closing</Link> : null}
              {counter === o.id && <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!Number(amount)) return setError("Enter a counter amount"); act(o, "counter", { counterAmount: Number(amount) }); }}><input aria-label="Counter amount" inputMode="numeric" placeholder="Counter amount (₦)" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} className="flex-1 rounded-lg border border-neutral-200 bg-cream px-3 py-2 text-sm outline-none focus:border-brand" /><button type="submit" className="rounded-lg bg-brand px-4 text-xs font-semibold text-white">Send</button></form>}
            </li>); })}</ul>
      )}
    </section>
  );
};

export default Offers;
