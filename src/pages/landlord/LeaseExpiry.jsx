import { useState } from "react";
import { Link } from "react-router";
import { useApi, naira, fmtDate, daysUntil } from "../../lib/tenant";
import { fullName } from "../../lib/people";
import { Avatar } from "./shared";
import LeaseModal from "./LeaseModal";

const LeaseExpiry = () => {
  const leases = useApi("/leases?limit=100");
  const dash = useApi("/landlord/dashboard").data;
  const [tab, setTab] = useState("all");
  const [lease, setLease] = useState(null);

  const rows = (leases.data ?? []).filter((l) => ["active", "expired"].includes(l.status)).map((l) => ({ l, days: daysUntil(new Date(l.endDate)) })).map((x) => ({ ...x, expired: x.l.status === "expired" || x.days < 0 })).sort((a, b) => a.days - b.days);
  const shown = rows.filter((r) => tab === "all" || (tab === "expired" ? r.expired : !r.expired));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl bg-white p-4"><p className="text-xs text-neutral-500">Leases ending in 90 days</p><p className="mt-2 text-2xl font-semibold">{dash?.expiringSoon ?? "—"}</p></div>
        <div className="rounded-xl bg-white p-4"><p className="text-xs text-neutral-500">Expired leases</p><p className="mt-2 text-2xl font-semibold">{rows.filter((r) => r.expired).length}</p></div>
        <div className="rounded-xl bg-white p-4"><p className="text-xs text-neutral-500">Monthly rent at stake (≤90 days)</p><p className="mt-2 text-2xl font-semibold">{naira(rows.filter((r) => !r.expired && r.days <= 90).reduce((t, r) => t + Number(r.l.monthlyRent), 0))}</p></div>
      </div>
      <section className="rounded-xl bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h1 className="text-base font-medium">Lease Expiry Timeline</h1>
          <div className="flex rounded-lg bg-neutral-100 p-1 text-xs">{[["expired", "Expired"], ["upcoming", "Upcoming"], ["all", "All Lease"]].map(([k, l]) => <button key={k} type="button" onClick={() => setTab(k)} className={`rounded-md px-3 py-1 ${tab === k ? "bg-brand text-white" : ""}`}>{l}</button>)}</div></div>
        {leases.data === null ? <p className="text-sm text-neutral-500">{leases.error || "Loading…"}</p> : shown.length === 0 ? <p className="text-sm text-neutral-500">Nothing here.</p> : (
          <ul className="divide-y divide-neutral-100">{shown.map(({ l, days, expired }) => (
            <li key={l.id} className="flex flex-wrap items-center gap-3 py-3 text-xs">
              <Avatar name={l.tenant?.firstName} /><div className="min-w-[8rem] flex-1"><p className="font-medium">{fullName(l.tenant)}</p><p className="text-neutral-500">{l.unit?.unitName}, {l.property?.title}</p></div>
              <p className="text-neutral-600">Start Date: {fmtDate(l.startDate)} &nbsp; End Date: {fmtDate(l.endDate)}</p>
              <p className={expired ? "text-red-600" : "text-green-700"}>• {expired ? "Expired" : "Upcoming"}</p><p>{expired ? `${-days} days ago` : `${days} days`}</p>
              <button type="button" onClick={() => setLease(l)} className="rounded border border-neutral-300 px-2 py-1">View Lease</button>
              <Link to={`/landlord/messages?to=${l.tenantId}`} className="rounded bg-brand px-2 py-1 text-white">Send Renewal</Link>
            </li>))}</ul>
        )}
      </section>
      {lease && <LeaseModal lease={lease} onClose={() => setLease(null)} />}
    </div>
  );
};

export default LeaseExpiry;
