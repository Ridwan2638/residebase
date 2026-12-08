import { useState } from "react";
import { useApi, naira, fmtDate, downloadText } from "../../lib/tenant";
import { fullName } from "../../lib/people";
import { useAgentListings } from "../../lib/agent";
import { useAuth } from "../../lib/auth";

const field = "mt-1 block w-full rounded-lg border border-neutral-200 bg-cream px-3 py-2.5 text-sm outline-none focus:border-brand";

const Documents = () => {
  const { user } = useAuth();
  const clients = useApi("/agent/clients").data;
  const { listings } = useAgentListings();
  const [leaseId, setLeaseId] = useState("");
  const [clause, setClause] = useState("");
  const [inv, setInv] = useState({ landlordId: "", propertyId: "", value: "", type: "Agency Fee" });
  const [recent, setRecent] = useState([]);
  const [msg, setMsg] = useState("");
  const tenants = clients?.tenants ?? [];
  const lease = tenants.find((l) => l.id === leaseId);

  const agreement = (e) => {
    e.preventDefault();
    if (!lease) return setMsg("Choose a lease first");
    const text = ["TENANCY AGREEMENT", "", `Landlord: ${fullName(lease.landlord)}`, `Tenant: ${fullName(lease.tenant)}`, `Property: ${lease.unit?.unitName}, ${lease.property?.title}`, `Rent: ${naira(lease.monthlyRent)} per month`, `Lease start: ${fmtDate(lease.startDate)}`, `Lease end: ${fmtDate(lease.endDate)}`, clause.trim() && `\nSpecial clause: ${clause.trim()}`, `\nPrepared by agent ${fullName(user)}`].filter((x) => x !== "" || true).join("\n");
    downloadText(`tenancy-agreement-${lease.id.slice(0, 8)}.txt`, text);
    setRecent([{ title: `Tenancy agreement for ${fullName(lease.tenant)}`, sub: `${lease.property?.title}. Generated ${fmtDate(new Date().toISOString())}`, text, name: `tenancy-agreement-${lease.id.slice(0, 8)}.txt` }, ...recent]);
    setMsg("Agreement generated and downloaded");
  };
  const invoice = (e) => {
    e.preventDefault();
    const l = (clients?.landlords ?? []).find((x) => x.landlord?.id === inv.landlordId);
    const p = listings.find((x) => x.property?.id === inv.propertyId)?.property;
    if (!l || !p || !Number(inv.value)) return setMsg("Choose a landlord, a property and enter the transaction value");
    const text = ["AGENCY INVOICE", "", `Landlord: ${fullName(l.landlord)}`, `Property: ${p.title}`, `Type: ${inv.type}`, `Transaction value: ₦${Number(inv.value).toLocaleString("en-NG")}`, `Agent: ${fullName(user)}`, `Date: ${fmtDate(new Date().toISOString())}`].join("\n");
    const name = `invoice-${Date.now()}.txt`;
    downloadText(name, text);
    setRecent([{ title: `${inv.type} invoice for ${fullName(l.landlord)}`, sub: `${p.title}. Generated ${fmtDate(new Date().toISOString())}`, text, name }, ...recent]);
    setMsg("Invoice generated and downloaded");
  };

  return (
    <div className="space-y-4">
      {msg && <p role="status" className="text-sm text-green-700">{msg}</p>}
      <div className="grid items-start gap-4 desktop:grid-cols-2">
        <section className="rounded-xl bg-white p-5"><h2 className="mb-3 text-base font-medium">Generate Tenancy Agreement</h2>
          <form onSubmit={agreement} className="space-y-3">
            <label className="block text-xs">Lease<select className={field} value={leaseId} onChange={(e) => setLeaseId(e.target.value)}><option value="">Choose a lease</option>{tenants.map((l) => <option key={l.id} value={l.id}>{fullName(l.tenant)} · {l.property?.title}</option>)}</select></label>
            {lease && <p className="rounded-lg bg-cream p-3 text-xs text-neutral-600">{fullName(lease.landlord)} → {fullName(lease.tenant)}, {naira(lease.monthlyRent)}/month, {fmtDate(lease.startDate)} to {fmtDate(lease.endDate)}</p>}
            <label className="block text-xs">Special Clause (Optional)<textarea className={`${field} h-24`} value={clause} onChange={(e) => setClause(e.target.value)} /></label>
            <button type="submit" className="w-full rounded-lg bg-brand py-2.5 text-xs font-semibold text-white">Generate Agreement</button></form></section>
        <div className="space-y-4">
          <section className="rounded-xl bg-white p-5"><h2 className="mb-3 text-base font-medium">Generate Agency Invoice</h2>
            <form onSubmit={invoice} className="grid grid-cols-2 gap-3">
              <label className="text-xs">Landlord<select className={field} value={inv.landlordId} onChange={(e) => setInv({ ...inv, landlordId: e.target.value })}><option value="">Select</option>{(clients?.landlords ?? []).map((l) => <option key={l.landlord?.id} value={l.landlord?.id}>{fullName(l.landlord)}</option>)}</select></label>
              <label className="text-xs">Invoice Type<select className={field} value={inv.type} onChange={(e) => setInv({ ...inv, type: e.target.value })}>{["Agency Fee", "Legal Fee", "Commission"].map((t) => <option key={t}>{t}</option>)}</select></label>
              <label className="text-xs">Property<select className={field} value={inv.propertyId} onChange={(e) => setInv({ ...inv, propertyId: e.target.value })}><option value="">Select</option>{listings.map((l) => <option key={l.property?.id} value={l.property?.id}>{l.property?.title}</option>)}</select></label>
              <label className="text-xs">Transaction Value (₦)<input inputMode="numeric" className={field} value={inv.value} onChange={(e) => setInv({ ...inv, value: e.target.value.replace(/\D/g, "") })} /></label>
              <button type="submit" className="col-span-2 rounded-lg bg-brand py-2.5 text-xs font-semibold text-white">Generate and send invoice</button></form></section>
          <section className="rounded-xl bg-white p-5"><h2 className="mb-3 text-base font-medium">Recent Documents</h2>
            {recent.length === 0 ? <p className="text-sm text-neutral-500">Documents you generate in this session appear here. They are not stored on the server.</p> : <ul className="space-y-2">{recent.map((r, i) => <li key={i} className="flex items-center justify-between gap-2 border-b border-neutral-100 pb-2 text-xs"><span><span className="block font-medium">{r.title}</span><span className="text-neutral-500">{r.sub}</span></span><button type="button" onClick={() => downloadText(r.name, r.text)} className="rounded border border-neutral-300 px-2 py-1">Download</button></li>)}</ul>}</section>
        </div>
      </div>
    </div>
  );
};

export default Documents;
