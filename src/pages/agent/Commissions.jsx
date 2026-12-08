import { useApi, naira, fmtDate, downloadText } from "../../lib/tenant";
import { fullName } from "../../lib/people";

const Commissions = () => {
  const d = useApi("/agent/dashboard").data;
  const list = useApi("/agent/commissions?limit=100");
  const rows = list.data ?? [];
  const allTime = rows.filter((c) => c.status === "paid").reduce((t, c) => t + Number(c.amount), 0);
  const rent = rows.reduce((t, c) => t + Number(c.lease?.monthlyRent ?? 0) * 12, 0);
  const total = rows.reduce((t, c) => t + Number(c.amount), 0);
  const receipt = (c) => downloadText(`commission-${c.id.slice(0, 8)}.txt`, [`Commission receipt`, `Property: ${c.lease?.property?.title} (${c.lease?.unit?.unitName})`, `Landlord: ${fullName(c.lease?.landlord)}`, `Tenant: ${fullName(c.lease?.tenant)}`, `Amount: ${naira(c.amount)}`, `Status: ${c.status}`, `Date: ${fmtDate(c.paidAt ?? c.createdAt)}`].join("\n"), "text/plain");

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 desktop:grid-cols-4">
        {[["This month", d ? naira(d.commissionThisMonth) : "—", "Earned in the current month"], ["All Time Earnings", naira(allTime), "Paid commissions"], ["Pending Payout", d ? naira(d.commissions.pendingAmount) : "—", `${d?.commissions.pending ?? 0} pending`], ["Average Commission Rate", rent ? `${((total / rent) * 100).toFixed(1)}%` : "—", "Of first-year rent"]].map(([l, v, s]) => <div key={l} className="rounded-xl bg-white p-4"><p className="text-xs text-neutral-500">{l}</p><p className="mt-1 text-2xl font-semibold">{v}</p><p className="mt-1 text-[11px] text-neutral-500">{s}</p></div>)}
      </div>
      <section className="rounded-xl bg-white p-5">
        {list.data === null ? <p className="text-sm text-neutral-500">{list.error || "Loading…"}</p> : rows.length === 0 ? <p className="text-sm text-neutral-500">No commissions yet.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-xs"><thead className="text-neutral-500"><tr>{["Date", "Property", "Type", "Landlord", "Amount", "Status", "Receipt"].map((h) => <th key={h} className="pb-2 font-normal">{h}</th>)}</tr></thead>
          <tbody>{rows.map((c) => <tr key={c.id} className="border-t border-neutral-100"><td className="py-3">{fmtDate(c.createdAt, { day: "numeric", month: "short" })}</td><td>{c.lease?.unit?.unitName}, {c.lease?.property?.title}</td><td>Agency Fee</td><td>{fullName(c.lease?.landlord)}</td><td>{naira(c.amount)}</td><td className={c.status === "paid" ? "text-green-700" : "text-amber-600"}>• {c.status === "paid" ? "Paid" : "Pending"}</td><td><button type="button" onClick={() => receipt(c)} className="rounded border border-neutral-300 px-2 py-1">Download</button></td></tr>)}</tbody></table></div>}
      </section>
    </div>
  );
};

export default Commissions;
