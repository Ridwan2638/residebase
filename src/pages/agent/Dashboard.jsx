import { Link } from "react-router";
import { useApi, naira, fmtDate } from "../../lib/tenant";
import { useAgentListings } from "../../lib/agent";
import { fullName } from "../../lib/people";

const Stat = ({ label, value, sub, subClass = "text-neutral-500" }) => <div className="rounded-xl bg-white p-4"><p className="text-xs text-neutral-500">{label}</p><p className="mt-1 text-2xl font-semibold">{value}</p><p className={`mt-1 text-[11px] ${subClass}`}>{sub}</p></div>;

const Dashboard = () => {
  const d = useApi("/agent/dashboard").data;
  const comms = useApi("/agent/commissions?limit=6").data;
  const { listings } = useAgentListings();
  if (!d) return <p className="text-sm text-neutral-500">Loading…</p>;
  const max = Math.max(1, ...d.trend.map((t) => t.total));
  const change = d.commissionLastMonth ? Math.round(((d.commissionThisMonth - d.commissionLastMonth) / d.commissionLastMonth) * 100) : null;
  const top = [...listings].sort((a, b) => b.applications.length - a.applications.length).slice(0, 3);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 desktop:grid-cols-4">
        <Stat label="Active Listings" value={d.activeListings} sub={`${d.landlords} landlord${d.landlords === 1 ? "" : "s"}, ${d.cities} cit${d.cities === 1 ? "y" : "ies"}`} subClass="text-green-700" />
        <Stat label="Commission this month" value={naira(d.commissionThisMonth)} sub={change == null ? "No earlier month to compare" : `${change >= 0 ? "+" : ""}${change}% from last month`} subClass={change != null && change < 0 ? "text-red-600" : "text-green-700"} />
        <Stat label="New Application" value={d.newApplications} sub="Awaiting your review" />
        <Stat label="Open applications" value={d.openApplications} sub="Assigned to you" />
      </div>
      <div className="grid items-start gap-4 desktop:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0 space-y-4">
          <section className="rounded-xl bg-white p-5"><div className="mb-3 flex items-center justify-between"><h2 className="text-base font-medium">Commission Trend</h2><span className="text-xs text-amber-600">{naira(d.commissionThisMonth)} this month</span></div>
            <div className="flex h-40 items-end gap-3">{d.trend.map((t, i) => <div key={`${t.month}${t.year}`} className="flex flex-1 flex-col items-center gap-1"><div className={`w-full rounded-t ${i === d.trend.length - 1 ? "bg-brand" : "bg-brand/30"}`} style={{ height: `${Math.max(4, (t.total / max) * 100)}%` }} title={naira(t.total)} /><span className="text-[10px] text-neutral-500">{t.month}</span></div>)}</div></section>
          <section className="rounded-xl bg-white p-5"><h2 className="mb-3 text-base font-medium">Payment Notification</h2>
            {!comms ? <p className="text-sm text-neutral-500">Loading…</p> : comms.length === 0 ? <p className="text-sm text-neutral-500">No commissions yet.</p> : <ul className="space-y-2">{comms.map((c, i) => <li key={c.id} className={`rounded-lg px-3 py-2 text-xs ${i < 2 ? "bg-brand/10" : ""}`}><p className="font-medium">Commission {c.status === "paid" ? "Received" : "Pending"} - {c.lease?.property?.title}</p><p className="text-neutral-500">{naira(c.amount)} for {c.lease?.unit?.unitName} · {fmtDate(c.createdAt)}</p></li>)}</ul>}</section>
        </div>
        <section className="min-w-0 rounded-xl bg-white p-5"><h2 className="mb-3 text-base font-medium">Top Performing Listings</h2>
          {top.length === 0 ? <p className="text-sm text-neutral-500">Nothing yet.</p> : <ul className="space-y-2">{top.map((l) => <li key={l.property?.id} className="rounded-lg bg-cream p-3 text-xs"><p className="font-medium">{l.property?.title}</p><p className="text-neutral-500">{l.applications.length} application{l.applications.length === 1 ? "" : "s"} · {l.applications[0]?.tenant ? fullName(l.applications[0].tenant) : ""}</p></li>)}</ul>}
          <Link to="/agent/listings" className="mt-3 block rounded-lg bg-brand py-2 text-center text-xs font-semibold text-white">View all {listings.length} Listings</Link></section>
      </div>
    </div>
  );
};

export default Dashboard;
