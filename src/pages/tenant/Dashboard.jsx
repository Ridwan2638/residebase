import { useState } from "react";
import { Link } from "react-router";
import { Wallet, MessageSquare, FileText, ClipboardList, KeyRound, Wrench, Zap, Hammer, Eye, EyeOff } from "lucide-react";
import { Card } from "../../components/ui";
import MakePayment from "../../components/MakePayment";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { useApi, useLease, naira, fmtDate, nextDueDate, daysUntil, monthsSince } from "../../lib/tenant";

const SERVICES = [
  { type: "key_replacement", label: "Key Replacement", note: "Replace broken key", icon: KeyRound },
  { type: "plumber", label: "Plumber", note: "Request plumbing services", icon: Wrench },
  { type: "electrician", label: "Electrician", note: "Request for electrical services", icon: Zap },
  { type: "carpenter", label: "Carpenter", note: "ALL your wood work services", icon: Hammer },
];
const input = "mt-1 block w-full rounded-lg border border-neutral-200 bg-surface px-3 py-2 text-sm outline-none focus:border-brand";

const Stat = ({ label, value, sub, subClass = "text-neutral-500", action }) => (
  <div className="rounded-xl bg-white p-4">
    <p className="text-[11px] text-neutral-500">{label}</p>
    <p className="my-1 flex items-center gap-2 text-xl font-bold desktop:text-2xl">{value}{action}</p>
    <p className={`text-[11px] ${subClass}`}>{sub}</p>
  </div>
);

const Dashboard = () => {
  const { user, updateUser } = useAuth();
  const { lease, loading } = useLease();
  const maint = useApi("/maintenance?limit=50");
  const pays = useApi("/payments?limit=5");
  const [paying, setPaying] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [notice, setNotice] = useState("");
  const [contact, setContact] = useState({ name: user?.emergencyContact?.name ?? "", phone: user?.emergencyContact?.phone ?? "", relationship: user?.emergencyContact?.relationship ?? "" });
  const [contactMsg, setContactMsg] = useState("");

  const due = nextDueDate(lease);
  const days = due ? daysUntil(due) : null;
  const openCount = (maint.data ?? []).filter((m) => !["resolved", "closed"].includes(m.status)).length;
  const months = lease ? monthsSince(lease.startDate) : 0;

  const requestService = async (s) => {
    setNotice("");
    try {
      await api("/services/requests", { method: "POST", body: { type: s.type, description: `${s.label} requested from the dashboard` } });
      setNotice(`${s.label} requested. We'll be in touch.`);
    } catch (e) { setNotice(e.message); }
  };

  const saveContact = async (e) => {
    e.preventDefault();
    setContactMsg("");
    try {
      const r = await api("/users/me", { method: "PUT", body: { emergencyContact: contact } });
      updateUser?.(r.data);
      setContactMsg("Saved.");
    } catch (err) { setContactMsg(err.message); }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 desktop:grid-cols-4">
        <Stat label="Next Payment" value={lease ? (hidden ? "₦ ••••" : naira(lease.monthlyRent)) : "—"}
          action={lease && <button type="button" aria-label="Toggle amount" onClick={() => setHidden(!hidden)} className="text-neutral-500">{hidden ? <Eye size={16} /> : <EyeOff size={16} />}</button>}
          sub={due ? `Due in ${days} day${days === 1 ? "" : "s"}` : loading ? "" : "No active lease"} subClass="text-danger" />
        <Stat label="Lease Status" value={lease ? lease.status.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase()) : "—"} sub={lease ? `Until ${fmtDate(lease.endDate)}` : ""} />
        <Stat label="Maintenance" value={maint.data ? openCount : "—"} sub="Open Request" />
        <Stat label="Move In Date" value={lease ? fmtDate(lease.startDate, { month: "long", year: "numeric" }) : "—"} sub={lease ? `${months} month${months === 1 ? "" : "s"} ago` : ""} />
      </div>

      <div className="grid gap-4 desktop:grid-cols-2">
        <Card title="Quick Actions">
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Make a payment", note: "Pay rent or services", icon: Wallet, onClick: () => setPaying(true) },
              { label: "Submit a Request", note: "Repair and maintenance", icon: ClipboardList, to: "/tenant/maintenance" },
              { label: "Message Manager", note: "Secure chat available", icon: MessageSquare, to: "/tenant/messages" },
              { label: "View Lease", note: "Documents and renewal", icon: FileText, to: "/tenant/lease" },
            ].map(({ label, note, icon: Icon, to, onClick }) => {
              const cls = "block rounded-xl border border-neutral-100 p-4 text-left text-xs";
              const body = (<><Icon size={16} className="mb-4 text-brand" /><p className="text-sm font-semibold text-brand">{label}</p><p className="text-neutral-500">{note}</p></>);
              return to ? <Link key={label} to={to} className={cls}>{body}</Link> : <button key={label} type="button" onClick={onClick} className={cls}>{body}</button>;
            })}
          </div>
        </Card>
        <Card title="On Demand Services">
          <div className="grid grid-cols-2 gap-3">
            {SERVICES.map((s) => (
              <button key={s.type} type="button" onClick={() => requestService(s)} className="rounded-xl border border-neutral-100 p-4 text-left text-xs">
                <s.icon size={16} className="mb-4 text-brand" /><p className="text-sm font-semibold text-brand">{s.label}</p><p className="text-neutral-500">{s.note}</p>
              </button>
            ))}
          </div>
          {notice && <p role="status" className="mt-3 text-xs text-neutral-600">{notice}</p>}
        </Card>
      </div>

      <div className="grid items-start gap-4 desktop:grid-cols-[2fr_1fr]">
        <Card title="Payment History">
          {pays.data === null ? <p className="text-sm text-neutral-500">{pays.error || "Loading…"}</p> : pays.data.length === 0 ? (
            <p className="text-sm text-neutral-500">No payments yet.</p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead><tr className="text-neutral-500"><th className="py-2 font-medium">Date</th><th className="font-medium">Description</th><th className="font-medium">Amount</th><th className="font-medium">Status</th></tr></thead>
              <tbody>
                {pays.data.map((p) => (
                  <tr key={p.id} className="border-t border-neutral-100">
                    <td className="py-3">{fmtDate(p.paidAt ?? p.createdAt)}</td>
                    <td className="capitalize">{p.type.replace(/_/g, " ")}</td>
                    <td>{naira(p.amount)}</td>
                    <td><span className={`rounded px-2 py-0.5 ${p.status === "success" ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>{p.status === "success" ? "Paid" : p.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
        <Card title="Emergency Contact">
          <form onSubmit={saveContact} className="space-y-3 text-xs">
            <label className="block">Name<input className={input} value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} /></label>
            <label className="block">Phone Number<input className={input} inputMode="tel" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} /></label>
            <label className="block">Relationship<input className={input} value={contact.relationship} onChange={(e) => setContact({ ...contact, relationship: e.target.value })} /></label>
            {contactMsg && <p role="status" className="text-neutral-600">{contactMsg}</p>}
            <button type="submit" className="w-full rounded-lg bg-brand py-3 text-sm font-semibold text-white">Save</button>
          </form>
        </Card>
      </div>

      {paying && <MakePayment lease={lease} defaultAmount={lease ? String(Number(lease.monthlyRent) / 100) : ""} onClose={() => setPaying(false)} />}
    </div>
  );
};

export default Dashboard;
