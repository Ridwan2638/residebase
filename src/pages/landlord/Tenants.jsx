import { useState } from "react";
import { Link } from "react-router";
import { useApi, naira, ordinalDay } from "../../lib/tenant";
import { fullName } from "../../lib/people";
import { Avatar } from "./shared";
import LeaseModal from "./LeaseModal";

const STATE = { paid: ["Paid", "text-green-700"], overdue: ["Overdue", "text-red-600"], due: ["Due", "text-amber-600"] };

const Tenants = () => {
  const res = useApi("/landlord/tenants?limit=100");
  const [prop, setProp] = useState("");
  const [lease, setLease] = useState(null);
  const all = res.data ?? [];
  const props = [...new Map(all.map((l) => [l.propertyId, l.property?.title])).entries()];
  const rows = all.filter((l) => !prop || l.propertyId === prop);

  return (
    <section className="rounded-xl bg-white p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div><h1 className="text-base font-semibold">All Tenants</h1><p className="text-xs text-neutral-500">{all.length} active tenants across all properties</p></div>
        <select aria-label="Filter by property" value={prop} onChange={(e) => setProp(e.target.value)} className="rounded-md border border-neutral-200 bg-surface px-2 py-1 text-xs"><option value="">All properties</option>{props.map(([id, t]) => <option key={id} value={id}>{t}</option>)}</select>
      </div>
      {res.data === null ? <p className="text-sm text-neutral-500">{res.error || "Loading…"}</p> : rows.length === 0 ? <p className="text-sm text-neutral-500">No active tenants yet.</p> : (
        <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-xs">
          <thead className="text-neutral-500"><tr>{["Tenant", "Unit", "Rent / month", "Status", "Due Date", "Action"].map((h) => <th key={h} className="pb-2 font-normal">{h}</th>)}</tr></thead>
          <tbody>{rows.map((l) => { const [label, color] = STATE[l.rentStatus] ?? ["—", ""]; return (
            <tr key={l.id} className="border-t border-neutral-100">
              <td className="py-3"><span className="flex items-center gap-2"><Avatar name={l.tenant?.firstName} />{fullName(l.tenant)}</span></td>
              <td>{l.unit?.unitName}, {l.property?.title}</td><td>{naira(l.monthlyRent)}</td>
              <td className={color}>• {label}</td><td>{ordinalDay(l.dueDay)} monthly</td>
              <td><span className="flex flex-wrap gap-1.5">
                <Link to={`/landlord/messages?to=${l.tenantId}`} className="rounded border border-neutral-300 px-2 py-1">Chat</Link>
                <button type="button" onClick={() => setLease(l)} className="rounded border border-neutral-300 px-2 py-1">View lease</button>
                {l.rentStatus === "overdue" && <Link to={`/landlord/messages?to=${l.tenantId}`} className="rounded border border-red-300 px-2 py-1 text-red-600">Remind</Link>}
              </span></td>
            </tr>); })}</tbody>
        </table></div>
      )}
      {lease && <LeaseModal lease={lease} onClose={() => setLease(null)} />}
    </section>
  );
};

export default Tenants;
