import { useState } from "react";
import { Card } from "../../components/ui";
import { api } from "../../lib/api";
import { useApi, useLease, fmtDate } from "../../lib/tenant";

const COLORS = { Event: "border-green-700", Info: "border-brand", Newsletter: "border-amber-500", Urgent: "border-red-600" };
const TEXT = { Event: "text-green-700", Info: "text-brand", Newsletter: "text-amber-600", Urgent: "text-red-600" };
const CATEGORIES = ["noise", "safety", "maintenance", "fraud", "other"];
const field = "mt-1 block w-full rounded-lg border border-neutral-200 bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand";

const Community = () => {
  const { lease } = useLease();
  const notices = useApi("/community/notices?limit=50");
  const [tab, setTab] = useState("notice");
  const [form, setForm] = useState({ category: "", description: "" });
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setDone(false);
    if (!form.category) return setError("Select an issue type");
    if (form.description.trim().length < 10) return setError("Please describe the issue in at least 10 characters");
    setBusy(true);
    try {
      await api("/community/reports", { method: "POST", body: { category: form.category, description: form.description.trim(), ...(lease && { propertyId: lease.propertyId }) } });
      setForm({ category: "", description: "" }); setDone(true);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const list = notices.data ?? [];
  const board = (
    <Card title="Community Notice Board">
      <p className="-mt-2 mb-3 text-xs text-neutral-500">Find important news and information about the community.</p>
      {notices.data === null ? <p className="text-sm text-neutral-500">{notices.error || "Loading…"}</p> : list.length === 0 ? <p className="text-sm text-neutral-500">No notices yet.</p> : (
        <ul className="space-y-2">{list.map((n) => {
          const cat = n.category ?? "Info";
          return (
            <li key={n.id} className={`rounded-lg border-l-4 bg-surface px-3 py-2 ${COLORS[cat] ?? "border-brand"}`}>
              <p className={`text-[11px] ${TEXT[cat] ?? "text-brand"}`}>{cat}</p>
              <p className="text-sm font-semibold">{n.title}</p>
              <p className="text-[11px] text-neutral-500">{n.content} · {fmtDate(n.publishedAt)}</p>
            </li>);
        })}</ul>
      )}
    </Card>
  );
  const report = (
    <Card title="Report an Issue Anonymously">
      <p className="-mt-2 mb-3 text-xs text-neutral-500">Your identity is never revealed to neighbours or staff</p>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm">Issue Type
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={field}><option value="">Select type</option>{CATEGORIES.map((c) => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}</select>
        </label>
        <label className="block text-sm">Describe the Issue
          <textarea rows={5} placeholder="Be specific as possible." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={`${field} resize-none`} />
        </label>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        {done && <p className="text-sm text-positive">Report sent anonymously.</p>}
        <button type="submit" disabled={busy} className="w-full rounded-lg bg-brand py-3 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Sending…" : "Report Anonymously"}</button>
      </form>
    </Card>
  );

  return (
    <div>
      <div className="mb-3 grid grid-cols-2 gap-2 rounded-lg bg-white p-1 text-sm tablet:hidden">
        {[["notice", "Notice Board"], ["report", "Report Issue"]].map(([k, l]) => <button key={k} type="button" onClick={() => setTab(k)} className={`rounded-md py-2 ${tab === k ? "bg-surface font-medium" : ""}`}>{l}</button>)}
      </div>
      <div className="grid items-start gap-4 tablet:grid-cols-2">
        <div className={tab === "notice" ? "" : "hidden tablet:block"}>{board}</div>
        <div className={tab === "report" ? "" : "hidden tablet:block"}>{report}</div>
      </div>
    </div>
  );
};

export default Community;
