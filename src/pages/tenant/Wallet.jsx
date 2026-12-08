import { useState } from "react";
import { Eye, EyeOff, Trash2 } from "lucide-react";
import { Card } from "../../components/ui";
import Toggle from "../../components/Toggle";
import { api } from "../../lib/api";
import { useApi, useLease, naira, toKobo, fmtDate, downloadText } from "../../lib/tenant";

const field = "mt-2 block w-full rounded-lg border border-neutral-200 bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand";

const AmountDialog = ({ title, hint, children, onSubmit, onClose, confirm }) => {
  const [amount, setAmount] = useState("");
  const [extra, setExtra] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setError("");
    const kobo = toKobo(amount);
    if (!(kobo >= 10000)) return setError("Minimum amount is ₦100");
    setBusy(true);
    try { await onSubmit(kobo, extra); } catch (err) { setError(err.message); setBusy(false); }
  };
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-40 grid place-items-center bg-black/40 p-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-xl bg-white p-6">
        <h2 className="text-base font-semibold">{title}</h2><p className="mb-4 text-xs text-neutral-500">{hint}</p>
        <label className="block text-sm">Amount (₦)<input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))} className={field} /></label>
        {children?.(extra, setExtra)}
        {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
        <div className="mt-5 flex gap-3"><button type="button" onClick={onClose} className="flex-1 rounded-lg border border-neutral-200 py-3 text-sm">Cancel</button><button type="submit" disabled={busy} className="flex-1 rounded-lg bg-brand py-3 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Please wait…" : confirm}</button></div>
      </form>
    </div>
  );
};

const Wallet = () => {
  const { lease } = useLease();
  const wallet = useApi("/wallet");
  const txs = useApi("/wallet/transactions?limit=50");
  const banks = useApi("/bank-accounts");
  const [hidden, setHidden] = useState(false);
  const [dialog, setDialog] = useState(null);
  const [msg, setMsg] = useState("");
  const w = wallet.data;

  const setting = async (body) => { setMsg(""); try { await api("/wallet/settings", { method: "PUT", body }); wallet.reload(); } catch (e) { setMsg(e.message); } };
  const removeBank = async (id) => { setMsg(""); try { await api(`/bank-accounts/${id}`, { method: "DELETE" }); banks.reload(); } catch (e) { setMsg(e.message); } };
  const deposit = async (kobo) => {
    const r = await api("/wallet/deposit", { method: "POST", body: { amount: kobo, idempotencyKey: `dep_${crypto.randomUUID().replace(/-/g, "").slice(0, 40)}`, callbackUrl: `${window.location.origin}/tenant/wallet` } });
    if (r.data?.authorizationUrl) window.location.assign(r.data.authorizationUrl); else throw new Error("No checkout link was returned.");
  };
  const withdraw = async (kobo, bankAccountId) => {
    if (!bankAccountId) throw new Error("Choose a bank account");
    await api("/wallet/withdraw", { method: "POST", body: { amount: kobo, bankAccountId } });
    setDialog(null); wallet.reload(); txs.reload();
  };
  const exportCsv = () => downloadText("wallet-transactions.csv", ["Date,Type,Description,Amount (NGN),Status", ...(txs.data ?? []).map((t) => `${new Date(t.createdAt).toISOString()},${t.type},${t.description ?? ""},${(t.amount / 100).toFixed(2)},${t.status}`)].join("\n"), "text/csv");

  return (
    <div className="space-y-4">
      <div className="grid gap-4 desktop:grid-cols-[1.4fr_1fr_1fr]">
        <section className="rounded-xl bg-brand p-5 text-white desktop:row-span-2">
          <p className="text-xs">Total available balance</p>
          <p className="my-3 flex items-center gap-2 text-3xl font-bold">{w ? (hidden ? "₦ ••••" : naira(w.balance)) : "—"}
            <button type="button" aria-label="Toggle balance" onClick={() => setHidden(!hidden)}>{hidden ? <Eye size={18} /> : <EyeOff size={18} />}</button></p>
          <div className="flex gap-2 text-xs font-medium">
            <button type="button" onClick={() => setDialog("deposit")} className="rounded-md bg-white px-4 py-2 text-brand">Deposit funds</button>
            <button type="button" onClick={() => setDialog("withdraw")} className="rounded-md border border-white/40 px-4 py-2">Withdraw funds</button>
          </div>
        </section>
        {[["Total Deposited", naira(w?.totalDeposited)], ["Total Spent", naira(w?.totalSpent)], ["Monthly Rent", lease ? naira(lease.monthlyRent) : "—"], ["Security Deposit", lease ? naira(lease.cautionFee) : "—"]].map(([l, v]) => (
          <div key={l} className="rounded-xl bg-white p-4"><p className="text-[11px] text-neutral-500">{l}</p><p className="mt-1 text-xl font-bold">{v}</p></div>
        ))}
      </div>

      <div className="grid items-start gap-4 desktop:grid-cols-[2fr_1fr]">
        <Card title="Transaction History" action={<button type="button" onClick={exportCsv} className="text-xs underline">Export CSV</button>}>
          {txs.data === null ? <p className="text-sm text-neutral-500">{txs.error || "Loading…"}</p> : txs.data.length === 0 ? <p className="text-sm text-neutral-500">No transactions yet.</p> : (
            <ul className="divide-y divide-neutral-100">{txs.data.map((t) => (
              <li key={t.id} className="flex items-center gap-3 py-3 text-sm"><div className="min-w-0 flex-1"><p className="truncate font-medium">{t.description || t.type.replace(/_/g, " ")}</p><p className="text-xs text-neutral-500">{fmtDate(t.createdAt)}</p></div>
                <div className="text-right"><p className={t.type === "deposit" || t.type === "refund" ? "font-medium text-green-700" : "font-medium"}>{t.type === "deposit" || t.type === "refund" ? "+" : "-"}{naira(t.amount)}</p><p className="text-xs capitalize text-neutral-500">{t.status}</p></div></li>))}</ul>
          )}
        </Card>

        <div className="space-y-4">
          <Card title="Linked Bank Account">
            {banks.data === null ? <p className="text-sm text-neutral-500">{banks.error || "Loading…"}</p> : (
              <ul className="space-y-2 text-sm">{banks.data.map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-2"><span>{b.bankName} ****{b.accountNumber.slice(-4)}</span><span className="flex items-center gap-2">{b.isDefault && <span className="rounded bg-green-50 px-1.5 text-[10px] text-green-700">Default</span>}<button type="button" aria-label={`Remove ${b.bankName}`} onClick={() => removeBank(b.id)} className="text-neutral-400"><Trash2 size={14} /></button></span></li>))}
                {banks.data.length === 0 && <li className="text-neutral-500">No bank accounts linked.</li>}</ul>
            )}
            <button type="button" onClick={() => setDialog("bank")} className="mt-3 w-full rounded-lg bg-brand py-2.5 text-xs font-semibold text-white">+ Add Bank Account</button>
          </Card>
          <Card title="Wallet Settings">
            <ul className="space-y-4 text-sm">
              <li className="flex items-center justify-between gap-3"><div><p>Auto save for rent</p><p className="text-[11px] text-neutral-500">Set aside rent automatically</p></div><Toggle label="Auto save for rent" checked={!!w?.autoSaveForRent} disabled={!w} onChange={(v) => setting({ autoSaveForRent: v })} /></li>
              <li className="flex items-center justify-between gap-3"><div><p>Interest Investment</p><p className="text-[11px] text-neutral-500">Add interest to monthly rent</p></div><Toggle label="Interest Investment" checked={!!w?.interestInvestment} disabled={!w} onChange={(v) => setting({ interestInvestment: v })} /></li>
              <li className="flex items-center justify-between gap-3"><div><p>Low balance alert</p><p className="text-[11px] text-neutral-500">Notify below {naira(w?.lowBalanceAlertThreshold)}</p></div><Toggle label="Low balance alert" checked={Number(w?.lowBalanceAlertThreshold) > 0} disabled={!w} onChange={(v) => setting({ lowBalanceAlertThreshold: v ? 500000 : 0 })} /></li>
            </ul>
          </Card>
        </div>
      </div>
      {msg && <p role="alert" className="text-sm text-danger">{msg}</p>}

      {dialog === "deposit" && <AmountDialog title="Deposit funds" hint="You'll be taken to Paystack to complete the deposit." confirm="Continue" onSubmit={deposit} onClose={() => setDialog(null)} />}
      {dialog === "withdraw" && (
        <AmountDialog title="Withdraw funds" hint="Money is sent to the bank account you choose." confirm="Withdraw" onSubmit={withdraw} onClose={() => setDialog(null)}>
          {(extra, setExtra) => (<label className="mt-3 block text-sm">Bank account<select value={extra} onChange={(e) => setExtra(e.target.value)} className={field}><option value="">Choose account</option>{(banks.data ?? []).map((b) => <option key={b.id} value={b.id}>{b.bankName} ****{b.accountNumber.slice(-4)}</option>)}</select></label>)}
        </AmountDialog>
      )}
      {dialog === "bank" && <BankDialog onClose={() => setDialog(null)} onDone={() => { setDialog(null); banks.reload(); }} />}
    </div>
  );
};

const BankDialog = ({ onClose, onDone }) => {
  const [form, setForm] = useState({ accountNumber: "", bankCode: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setError("");
    if (!/^\d{10}$/.test(form.accountNumber)) return setError("Account number must be 10 digits");
    if (!form.bankCode.trim()) return setError("Enter the bank code");
    setBusy(true);
    try { await api("/bank-accounts", { method: "POST", body: form }); onDone(); } catch (err) { setError(err.message); setBusy(false); }
  };
  return (
    <div role="dialog" aria-modal="true" aria-label="Add bank account" className="fixed inset-0 z-40 grid place-items-center bg-black/40 p-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-xl bg-white p-6">
        <h2 className="text-base font-semibold">Add Bank Account</h2><p className="mb-4 text-xs text-neutral-500">The account name is verified with your bank.</p>
        <label className="block text-sm">Account number<input inputMode="numeric" maxLength={10} value={form.accountNumber} onChange={(e) => setForm({ ...form, accountNumber: e.target.value.replace(/\D/g, "") })} className={field} /></label>
        <label className="mt-3 block text-sm">Bank code (e.g. 058 for GTBank)<input inputMode="numeric" value={form.bankCode} onChange={(e) => setForm({ ...form, bankCode: e.target.value.replace(/\D/g, "") })} className={field} /></label>
        {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
        <div className="mt-5 flex gap-3"><button type="button" onClick={onClose} className="flex-1 rounded-lg border border-neutral-200 py-3 text-sm">Cancel</button><button type="submit" disabled={busy} className="flex-1 rounded-lg bg-brand py-3 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Verifying…" : "Add account"}</button></div>
      </form>
    </div>
  );
};

export default Wallet;
