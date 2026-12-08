import { useState } from "react";
import { api } from "../../lib/api";
import { useApi, fmtDate } from "../../lib/tenant";
import { fullName, INCOME } from "../../lib/people";
import { useAgentListings } from "../../lib/agent";

const STATUS = { submitted: "New", under_review: "In review", approved: "Approved", rejected: "Rejected" };

const Table = ({ title, items, action }) => (
    <section className="rounded-xl bg-white p-5"><h2 className="mb-3 text-base font-medium">{title}</h2>
      {items.length === 0 ? <p className="text-sm text-neutral-500">Nothing here.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-xs">
        <thead className="text-neutral-500"><tr>{["Applicant", "Property", "Income", "Status", "Date", "Action"].map((h) => <th key={h} className="pb-2 font-normal">{h}</th>)}</tr></thead>
        <tbody>{items.map((a) => <tr key={a.id} className="border-t border-neutral-100"><td className="py-3">{fullName(a.tenant)}</td><td>{a.unit?.unitName}, {a.property?.title}</td><td>{a.employment?.incomeRange ? `${INCOME[a.employment.incomeRange]}/month` : "—"}</td><td className="text-green-700">• {STATUS[a.status] ?? a.status}</td><td>{fmtDate(a.createdAt)}</td><td>{action(a)}</td></tr>)}</tbody></table></div>}</section>
);

const Applications = () => {
  const open = useApi("/agent/open-applications?limit=50");
  const mine = useAgentListings();
  const [skipped, setSkipped] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const rows = (open.data ?? []).filter((a) => !skipped.includes(a.id));

  const take = async (a) => {
    setError(""); setBusy(a.id);
    try { await api("/agent/assignments", { method: "POST", body: { applicationId: a.id } }); await Promise.all([open.reload(), mine.reload()]); }
    catch (e) { setError(e.message); } finally { setBusy(""); }
  };
  return (
    <div className="space-y-4">
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <Table title="Open applications" items={rows} action={(a) => <span className="flex gap-1.5"><button type="button" disabled={busy === a.id} onClick={() => take(a)} className="rounded border border-neutral-300 px-2 py-1">Accept</button><button type="button" onClick={() => setSkipped([...skipped, a.id])} className="rounded border border-red-200 px-2 py-1 text-red-600">Skip</button></span>} />
      <Table title="Applications I'm handling" items={mine.assigned} action={() => <span className="text-neutral-400">Landlord decides</span>} />
    </div>
  );
};

export default Applications;
