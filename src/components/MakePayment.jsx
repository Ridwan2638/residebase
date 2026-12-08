import { useState } from "react";
import { X } from "lucide-react";
import { api } from "../lib/api";
import { toKobo } from "../lib/tenant";

const PURPOSES = [
  { label: "Monthly Rent Payment", type: "rent" },
  { label: "Key Replacement", type: "service" },
  { label: "Plumbing Service", type: "service" },
  { label: "Electrical Services", type: "service" },
  { label: "Carpentry Services", type: "service" },
  { label: "Utility Bill", type: "utility" },
  { label: "Others", type: "service" },
];
const METHODS = ["Bank Transfer", "Debit Card", "USSD"];
const input = "mt-2 block w-full rounded-lg border border-neutral-200 bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand";

/** "Make Payment" dialog: initiates a Paystack transaction and redirects to its checkout. */
const MakePayment = ({ lease, defaultAmount = "", fixed, onClose }) => {
  const [purpose, setPurpose] = useState(PURPOSES[0].label);
  const [amount, setAmount] = useState(defaultAmount);
  const [method, setMethod] = useState(METHODS[0]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [key] = useState(() => `pay_${crypto.randomUUID().replace(/-/g, "").slice(0, 40)}`);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const kobo = toKobo(amount);
    if (!(kobo >= 100)) return setError("Enter an amount of at least ₦1");
    setBusy(true);
    try {
      const type = fixed?.type ?? PURPOSES.find((p) => p.label === purpose).type;
      const r = await api("/payments/initiate", {
        method: "POST",
        body: { type, amount: kobo, idempotencyKey: key, ...(lease && { leaseId: lease.id }), callbackUrl: `${window.location.origin}/tenant/payments` },
      });
      if (r.data?.authorizationUrl) window.location.assign(r.data.authorizationUrl);
      else setError("Payment started, but no checkout link was returned.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Make Payment" className="fixed inset-0 z-40 grid place-items-center bg-black/40 p-4">
      <form onSubmit={submit} className="relative w-full max-w-md rounded-xl bg-white p-6">
        <button type="button" aria-label="Close" onClick={onClose} className="absolute right-4 top-4 text-neutral-400"><X size={18} /></button>
        <h2 className="text-base font-semibold">Make Payment</h2>
        <p className="mb-4 text-xs text-neutral-500">Instantly make payment for your rent or other services</p>
        <label className="block text-sm">What are you paying for?
          <select value={purpose} onChange={(e) => setPurpose(e.target.value)} className={input}>{PURPOSES.map((p) => <option key={p.label}>{p.label}</option>)}</select>
        </label>
        <label className="mt-3 block text-sm">Amount (₦)
          <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))} className={input} />
        </label>
        <label className="mt-3 block text-sm">Payment method
          <select value={method} onChange={(e) => setMethod(e.target.value)} className={input}>{METHODS.map((m) => <option key={m}>{m}</option>)}</select>
        </label>
        {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
        <button type="submit" disabled={busy} className="mt-5 w-full rounded-lg bg-brand py-3 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Starting…" : "Complete Payment"}</button>
      </form>
    </div>
  );
};

export default MakePayment;
