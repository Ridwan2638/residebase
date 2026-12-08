import { useAgentListings } from "../../lib/agent";
import { daysSince } from "../../lib/tenant";

const Bars = ({ title, rows, unit, color }) => {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <section className="rounded-xl bg-white p-5"><h2 className="mb-3 text-base font-medium">{title}</h2>
      {rows.length === 0 ? <p className="text-sm text-neutral-500">Nothing to show yet.</p> : <ul className="space-y-3">{rows.map((r) => <li key={r.label} className="text-[11px]"><p className="flex justify-between"><span>{r.label}</span><span>{r.value}{unit}</span></p><div className="mt-1 h-1 rounded bg-neutral-100"><div className={`h-1 rounded ${color}`} style={{ width: `${(r.value / max) * 100}%` }} /></div></li>)}</ul>}</section>
  );
};

const Analytics = () => {
  const { listings, data } = useAgentListings();
  if (data === null) return <p className="text-sm text-neutral-500">Loading…</p>;
  return (
    <div className="space-y-4">
      <p className="text-xs text-neutral-500">Listing views and inquiries aren't tracked yet, so these show applications and listing age instead.</p>
      <Bars title="Applications by Listing" color="bg-brand" unit="" rows={listings.map((l) => ({ label: l.property?.title, value: l.applications.length }))} />
      <Bars title="Approved Leases by Listing" color="bg-orange-500" unit="" rows={listings.map((l) => ({ label: l.property?.title, value: l.applications.filter((a) => a.status === "approved").length }))} />
      <Bars title="Average Days On Market" color="bg-blue-900" unit=" Days" rows={listings.map((l) => ({ label: l.property?.title, value: daysSince(l.property?.createdAt) }))} />
    </div>
  );
};

export default Analytics;
