import { useState } from "react";
import { Link } from "react-router";
import { Building2 } from "lucide-react";
import { useApi, naira, ordinalDay } from "../../lib/tenant";
import { fullName } from "../../lib/people";
import { Avatar } from "../landlord/shared";
import LeaseModal from "../landlord/LeaseModal";

const STATE = { paid: ["Paid", "text-green-700"], overdue: ["Overdue", "text-red-600"], due: ["Due", "text-amber-600"] };

const Clients = () => {
  const res = useApi("/agent/clients");
  const [lease, setLease] = useState(null);
  const d = res.data;
  if (!d) return <p className="text-sm text-neutral-500">{res.error || "Loading…"}</p>;
  return (
    <div className="space-y-4">
      <h1 className="text-sm font-medium">All Landlords & Client</h1>
      {d.landlords.length === 0 ? <p className="rounded-xl bg-white p-6 text-sm text-neutral-500">No landlords yet.</p> : (
        <div className="grid gap-4 tablet:grid-cols-2">{d.landlords.map((l) => (
          <article key={l.landlord?.id} className="rounded-xl bg-white p-2">
            <div className="grid aspect-[16/6] place-items-center rounded-lg bg-gradient-to-br from-brand/25 to-brand/5 text-brand/40"><Building2 size={32} /></div>
            <div className="p-2"><h3 className="text-sm font-medium">{fullName(l.landlord)}</h3><p className="text-[11px] text-neutral-500">{l.properties.map((p) => p.title).join(", ")}</p>
              <dl className="my-3 grid grid-cols-3 rounded-lg border border-neutral-200 py-2 text-center text-[10px] text-neutral-500">{[["Properties", l.properties.length], ["Total Rent/Year", naira(l.totalRent)], ["Commission", naira(l.commission)]].map(([k, v]) => <div key={k}><dd className="text-xs font-semibold text-black">{v}</dd><dt>{k}</dt></div>)}</dl>
              <Link to={`/agent/messages?to=${l.landlord?.id}`} className="inline-block rounded-md bg-brand px-4 py-1.5 text-[11px] text-white">Message</Link></div>
          </article>))}</div>
      )}
      <section className="rounded-xl bg-white p-5"><h2 className="mb-3 text-sm font-medium">All Tenants</h2>
        {d.tenants.length === 0 ? <p className="text-sm text-neutral-500">No tenants yet.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-xs"><thead className="text-neutral-500"><tr>{["Tenant", "Unit", "Rent / month", "Status", "Due Date", "Action"].map((h) => <th key={h} className="pb-2 font-normal">{h}</th>)}</tr></thead>
          <tbody>{d.tenants.map((l) => { const [label, color] = STATE[l.rentStatus] ?? ["—", ""]; return <tr key={l.id} className="border-t border-neutral-100"><td className="py-3"><span className="flex items-center gap-2"><Avatar name={l.tenant?.firstName} />{fullName(l.tenant)}</span></td><td>{l.unit?.unitName}, {l.property?.title}</td><td>{naira(l.monthlyRent)}</td><td className={color}>• {label}</td><td>{ordinalDay(l.dueDay)} monthly</td><td><span className="flex gap-1.5"><Link to={`/agent/messages?to=${l.tenantId}`} className="rounded border border-neutral-300 px-2 py-1">Chat</Link><button type="button" onClick={() => setLease(l)} className="rounded border border-neutral-300 px-2 py-1">View lease</button></span></td></tr>; })}</tbody></table></div>}
      </section>
      {lease && <LeaseModal lease={lease} onClose={() => setLease(null)} />}
    </div>
  );
};

export default Clients;
