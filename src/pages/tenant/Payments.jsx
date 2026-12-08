import { useState } from "react";
import { Download, FileText } from "lucide-react";
import { Card } from "../../components/ui";
import Toggle from "../../components/Toggle";
import MakePayment from "../../components/MakePayment";
import { api } from "../../lib/api";
import { useApi, useLease, naira, fmtDate, nextDueDate, daysUntil, downloadText, currentYear } from "../../lib/tenant";

const typeLabel = (t) => t.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());

const Payments = () => {
  const { lease } = useLease();
  const pays = useApi("/payments?limit=100");
  const autopay = useApi("/autopay");
  const [filter, setFilter] = useState("all");
  const [paying, setPaying] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const list = pays.data ?? [];
  const year = currentYear();
  const paidThisYear = list.filter((p) => p.status === "success" && new Date(p.paidAt ?? p.createdAt).getFullYear() === year).reduce((t, p) => t + Number(p.amount), 0);
  const due = nextDueDate(lease);
  const monthly = Number(lease?.monthlyRent ?? 0);
  const rows = list.filter((p) => filter === "all" || p.type === filter);
  const ap = autopay.data;
  const years = [year, year - 1];

  const patchAutopay = async (body) => {
    setMsg(""); setBusy(true);
    try { await api("/autopay", { method: "PUT", body }); autopay.reload(); } catch (e) { setMsg(e.message); } finally { setBusy(false); }
  };

  const toggleAutopay = async (on) => {
    setMsg(""); setBusy(true);
    try {
      if (!on) await api("/autopay", { method: "DELETE" });
      else {
        const pm = (await api("/payment-methods")).data?.[0];
        if (!pm || !lease) throw new Error("Add a payment method first");
        await api("/autopay", { method: "POST", body: { leaseId: lease.id, frequency: "monthly", preferredDay: 1, paymentMethodId: pm.id } });
      }
      autopay.reload();
    } catch (e) { setMsg(e.message); } finally { setBusy(false); }
  };

  const receipt = (p) => downloadText(`receipt-${p.paystackReference ?? p.id}.txt`, [
    "RESIDE PAYMENT RECEIPT", `Reference: ${p.paystackReference ?? p.id}`, `Date: ${fmtDate(p.paidAt ?? p.createdAt)}`,
    `Description: ${typeLabel(p.type)}`, `Amount: ${naira(p.amount)}`, `Status: ${p.status}`,
  ].join("\n"));

  const taxSummary = async (y) => {
    setMsg("");
    try {
      const { data } = await api(`/payments/tax-summary?year=${y}`);
      downloadText(`reside-${y}-annual-summary.csv`, ["Type,Payments,Total (NGN)", ...data.byType.map((r) => `${r.type},${r.count},${(r.total / 100).toFixed(2)}`), `Total,,${(data.totalPaid / 100).toFixed(2)}`].join("\n"), "text/csv");
    } catch (e) { setMsg(e.message); }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 desktop:grid-cols-4">
        {[
          ["Total Rent", lease ? naira(monthly * 12) : "—", lease ? `Due in ${fmtDate(lease.endDate, { month: "long", year: "numeric" })}` : ""],
          ["Monthly Payment", naira(monthly), due ? `Due in ${daysUntil(due)} days` : "", "text-danger"],
          [`Total paid (${year})`, naira(paidThisYear), "From successful payments"],
          ["Next payment", due ? fmtDate(due, { month: "long" }) : "—", due ? `Due in ${daysUntil(due)} days` : "", "text-danger"],
        ].map(([l, v, s, c]) => (
          <div key={l} className="rounded-xl bg-white p-4"><p className="text-[11px] text-neutral-500">{l}</p><p className="my-1 text-xl font-bold desktop:text-2xl">{v}</p><p className={`text-[11px] ${c ?? "text-neutral-500"}`}>{s}</p></div>
        ))}
      </div>

      <div className="grid items-start gap-4 desktop:grid-cols-[2fr_1fr]">
        <Card title="Payment History" action={
          <select aria-label="Filter" value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded border border-neutral-200 px-2 py-1 text-xs">
            <option value="all">All</option>{["rent", "agreement_fee", "caution_fee", "utility", "service"].map((t) => <option key={t} value={t}>{typeLabel(t)}</option>)}
          </select>}>
          {pays.data === null ? <p className="text-sm text-neutral-500">{pays.error || "Loading…"}</p> : rows.length === 0 ? <p className="text-sm text-neutral-500">No payments to show.</p> : (
            <ul className="divide-y divide-neutral-100">
              {rows.map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-3 text-sm">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand"><FileText size={16} /></span>
                  <div className="min-w-0 flex-1"><p className="truncate font-medium">{typeLabel(p.type)}</p><p className="text-xs text-neutral-500">{fmtDate(p.paidAt ?? p.createdAt)}</p></div>
                  <div className="text-right"><p className="font-medium">{naira(p.amount)}</p><p className={`text-xs ${p.status === "success" ? "text-green-700" : "text-amber-600"}`}>{p.status === "success" ? "Paid" : typeLabel(p.status)}</p></div>
                  <button type="button" aria-label="Download receipt" onClick={() => receipt(p)} className="text-neutral-400"><Download size={16} /></button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-4">
          <Card title="Autopay Settings">
            <ul className="space-y-4 text-sm">
              <li className="flex items-center justify-between gap-3"><div><p>Monthly Autopay</p><p className="text-[11px] text-neutral-500">{ap ? `${naira(ap.lease?.monthlyRent ?? monthly)} on day ${ap.preferredDay} of every month` : "Off"}</p></div><Toggle label="Monthly Autopay" checked={!!ap} disabled={busy || autopay.loading} onChange={toggleAutopay} /></li>
              <li className="flex items-center justify-between gap-3"><div><p>SMS Reminder</p><p className="text-[11px] text-neutral-500">Before each payment is due</p></div><Toggle label="SMS Reminder" checked={!!ap?.smsReminders} disabled={busy || !ap} onChange={(v) => patchAutopay({ smsReminders: v })} /></li>
              <li className="flex items-center justify-between gap-3"><div><p>Payment Method</p><p className="text-[11px] text-neutral-500">{ap?.paymentMethod ? `${typeLabel(ap.paymentMethod.type)} · ${ap.paymentMethod.bankName ?? ""}` : "None set"}</p></div></li>
            </ul>
            {msg && <p role="alert" className="mt-3 text-xs text-danger">{msg}</p>}
          </Card>
          <Card title="Tax Documents">
            <ul className="space-y-2">{years.map((y) => (
              <li key={y}><button type="button" onClick={() => taxSummary(y)} className="flex w-full items-center justify-between rounded-lg border border-neutral-100 px-3 py-3 text-sm"><span>{y} Annual Summary</span><Download size={14} /></button></li>
            ))}</ul>
          </Card>
          <button type="button" onClick={() => setPaying(true)} className="w-full rounded-lg bg-brand py-3 text-sm font-semibold text-white">Pay Now (Early Payment)</button>
        </div>
      </div>
      {paying && <MakePayment lease={lease} defaultAmount={String(monthly / 100)} onClose={() => setPaying(false)} />}
    </div>
  );
};

export default Payments;
