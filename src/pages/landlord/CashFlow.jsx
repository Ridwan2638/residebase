import { useApi, naira, fmtDate } from "../../lib/tenant";
import { fullName } from "../../lib/people";
import { Avatar } from "./shared";

const TYPE = { rent: "Rent", agreement_fee: "Agreement fee", caution_fee: "Caution fee" };

const CashFlow = () => {
  const d = useApi("/landlord/dashboard").data;
  const pays = useApi("/landlord/payouts?limit=50");
  if (!d) return <p className="text-sm text-neutral-500">Loading…</p>;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 desktop:grid-cols-4">
        {[["Total Collected (all time)", naira(d.totalRentCollected), "text-green-700", "Rent payments received"], ["Collected this year", naira(d.yearCollected), "text-green-700", "Since 1 January"], ["Outstanding", naira(d.outstandingRent), "text-red-600", `${d.overdueTenants} tenant${d.overdueTenants === 1 ? "" : "s"} overdue`], ["Expected this month", naira(d.expectedMonthlyRent), "text-neutral-500", `${d.activeLeases} active leases`]].map(([l, v, c, s]) => (
          <div key={l} className="rounded-xl bg-white p-4"><p className="text-xs text-neutral-500">{l}</p><p className="mt-1 text-xl font-semibold">{v}</p><p className={`mt-1 text-[11px] ${c}`}>{s}</p></div>))}
      </div>
      <section className="rounded-xl bg-white p-5">
        <h1 className="mb-3 text-base font-medium">Payments received</h1>
        {pays.data === null ? <p className="text-sm text-neutral-500">{pays.error || "Loading…"}</p> : pays.data.length === 0 ? <p className="text-sm text-neutral-500">No payments received yet.</p> : (
          <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-xs">
            <thead className="text-neutral-500"><tr>{["Tenant", "Unit", "For", "Amount", "Date"].map((h) => <th key={h} className="pb-2 font-normal">{h}</th>)}</tr></thead>
            <tbody>{pays.data.map((p) => <tr key={p.id} className="border-t border-neutral-100"><td className="py-2.5"><span className="flex items-center gap-2"><Avatar name={p.tenant?.firstName} />{fullName(p.tenant)}</span></td><td>{p.lease?.unit?.unitName}, {p.lease?.property?.title}</td><td>{TYPE[p.type] ?? p.type}</td><td className="font-medium">{naira(p.amount)}</td><td>{p.paidAt ? fmtDate(p.paidAt) : "—"}</td></tr>)}</tbody>
          </table></div>
        )}
      </section>
    </div>
  );
};

export default CashFlow;
