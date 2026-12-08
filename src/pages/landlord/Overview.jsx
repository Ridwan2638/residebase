import { Link } from "react-router";
import { useAuth } from "../../lib/auth";
import { useApi, naira, daysUntil } from "../../lib/tenant";
import { fullName } from "../../lib/people";
import { Avatar } from "./shared";

const Stat = ({ label, value, sub, subClass = "text-neutral-500" }) => (
  <div className="rounded-xl bg-white p-4"><p className="text-xs text-neutral-500">{label}</p><p className="mt-1 text-2xl font-semibold">{value}</p><p className={`mt-1 text-[11px] ${subClass}`}>{sub}</p></div>
);

const Overview = () => {
  const { user } = useAuth();
  const d = useApi("/landlord/dashboard").data;
  const leases = useApi("/leases?limit=100").data;
  const apps = useApi("/applications?limit=100").data;
  const pays = useApi("/landlord/payouts?limit=5").data;
  if (!d) return <p className="text-sm text-neutral-500">Loading…</p>;

  const expiring = (leases ?? []).filter((l) => l.status === "active").map((l) => ({ l, days: daysUntil(new Date(l.endDate)) })).filter((x) => x.days <= 90).sort((a, b) => a.days - b.days);
  const pending = (apps ?? []).filter((a) => ["submitted", "under_review"].includes(a.status));
  const total = d.activeLeases;
  const vacant = d.totalUnits - d.occupiedUnits;

  return (
    <div className="space-y-4">
      {user && user.isVerifiedByAdmin === false && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Your account isn't verified yet. <Link to="/landlord/kyc" className="font-medium underline">Complete verification</Link></p>}
      <div className="grid grid-cols-2 gap-3 desktop:grid-cols-4">
        <Stat label="Collected This Month" value={naira(d.collectedThisMonth)} sub={`${d.paidTenants}/${total} tenants paid`} subClass="text-green-700" />
        <Stat label="Outstanding Rent" value={naira(d.outstandingRent)} sub={`${d.overdueTenants} tenant${d.overdueTenants === 1 ? "" : "s"} overdue`} subClass="text-red-600" />
        <Stat label="Occupancy Rate" value={`${d.occupancyRate}%`} sub={`${vacant} unit${vacant === 1 ? "" : "s"} vacant`} subClass="text-red-600" />
        <Stat label="New Application" value={d.pendingApplications} sub="Waiting for review" />
      </div>

      <div className="grid grid-cols-1 items-start gap-4 desktop:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <section className="rounded-xl bg-white p-5">
            <h2 className="text-base font-medium">Yearly Cashflow</h2><p className="mb-3 text-xs text-neutral-500">Rent collected so far this year vs this month's outstanding rent</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-green-700 p-3"><p className="text-xs text-green-700">Collected</p><p className="text-xl font-semibold">{naira(d.yearCollected)}</p><div className="mt-2 h-1 rounded bg-neutral-200"><div className="h-1 rounded bg-green-700" style={{ width: `${total ? (d.paidTenants / total) * 100 : 0}%` }} /></div><p className="mt-1 text-[10px] text-neutral-500">{d.paidTenants}/{total} tenants paid this month</p></div>
              <div className="rounded-lg border border-red-300 p-3"><p className="text-xs text-red-600">Outstanding</p><p className="text-xl font-semibold">{naira(d.outstandingRent)}</p><div className="mt-2 h-1 rounded bg-neutral-200"><div className="h-1 rounded bg-red-500" style={{ width: `${total ? ((total - d.paidTenants) / total) * 100 : 0}%` }} /></div><p className="mt-1 text-[10px] text-neutral-500">{d.overdueTenants} tenants overdue</p></div>
            </div>
          </section>
          <section className="rounded-xl bg-white p-5">
            <h2 className="mb-3 text-base font-medium">Payment Notification</h2>
            {!pays ? <p className="text-sm text-neutral-500">Loading…</p> : pays.length === 0 ? <p className="text-sm text-neutral-500">No payments received yet.</p> : (
              <ul className="space-y-2">{pays.map((p, i) => (
                <li key={p.id} className={`rounded-lg px-3 py-2 text-xs ${i < 2 ? "bg-green-50" : ""}`}>
                  <p className="font-medium">Rent Received - {fullName(p.tenant)}</p>
                  <p className="text-neutral-500 [overflow-wrap:anywhere]">{naira(p.amount)}. {p.lease?.unit?.unitName ?? ""} {p.lease?.property?.title ?? ""}</p>
                </li>))}</ul>
            )}
          </section>
        </div>
        <div className="min-w-0 space-y-4">
          <section className="rounded-xl bg-white p-5">
            <h2 className="mb-3 text-base font-medium">Rent Expiring in 90 Days</h2>
            {!leases ? <p className="text-sm text-neutral-500">Loading…</p> : expiring.length === 0 ? <p className="text-sm text-neutral-500">No leases are ending soon.</p> : (
              <ul className="space-y-3">{expiring.slice(0, 5).map(({ l, days }) => (
                <li key={l.id} className="flex items-center gap-3 text-xs"><Avatar name={l.tenant?.firstName} /><div className="min-w-0 flex-1"><p className="font-medium">{fullName(l.tenant)}</p><p className="truncate text-neutral-500">{l.unit?.unitName}, {l.property?.title}</p></div><p className="text-right"><b>{Math.max(days, 0)}</b><br />Days left</p></li>))}</ul>
            )}
          </section>
          <section className="rounded-xl bg-white p-5">
            <h2 className="mb-3 text-base font-medium">Pending Applications</h2>
            {!apps ? <p className="text-sm text-neutral-500">Loading…</p> : pending.length === 0 ? <p className="text-sm text-neutral-500">No applications waiting for review.</p> : (
              <ul className="space-y-3">{pending.slice(0, 6).map((a) => (
                <li key={a.id} className="flex items-center gap-3 text-xs"><Avatar name={a.tenant?.firstName} /><div className="min-w-0 flex-1"><p className="font-medium">{fullName(a.tenant)}</p><p className="truncate text-neutral-500">{a.unit?.unitName}, {a.property?.title}</p></div><Link to="/landlord/applications" className="rounded-md border border-neutral-300 px-3 py-1">Review</Link></li>))}</ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default Overview;
