import { useRef, useState } from "react";
import { UploadCloud } from "lucide-react";
import { Card } from "../../components/ui";
import { api } from "../../lib/api";
import { useApi, useLease, fmtDate } from "../../lib/tenant";

const CATEGORIES = ["plumbing", "electrical", "structural", "appliance", "pest_control", "hvac", "security", "other"];
const label = (s) => s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
const STATUS = { submitted: ["Pending", "text-amber-500"], acknowledged: ["Pending", "text-amber-500"], in_progress: ["In progress", "text-blue-600"], resolved: ["Resolved", "text-green-600"], closed: ["Closed", "text-neutral-500"] };
const field = "mt-1 block w-full rounded-lg border border-neutral-200 bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand";

const Maintenance = () => {
  const { lease } = useLease();
  const list = useApi("/maintenance?limit=50");
  const [tab, setTab] = useState("new");
  const [form, setForm] = useState({ category: "", description: "" });
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setDone(false);
    if (!lease) return setError("You need an active lease to submit a request");
    if (!form.category) return setError("Select a category");
    if (form.description.trim().length < 10) return setError("Describe the issue in at least 10 characters");
    setBusy(true);
    try {
      let photoUrls;
      if (file) {
        const fd = new FormData(); fd.append("file", file);
        photoUrls = [(await api("/media/upload", { method: "POST", body: fd })).data.url];
      }
      await api("/maintenance", { method: "POST", body: { propertyId: lease.propertyId, category: form.category, description: form.description.trim(), ...(photoUrls && { photoUrls }) } });
      setForm({ category: "", description: "" }); setFile(null); setDone(true); list.reload(); setTab("all");
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const formCard = (
    <Card title="New Maintenance Request">
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm">Category
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={field}><option value="">Select category</option>{CATEGORIES.map((c) => <option key={c} value={c}>{label(c)}</option>)}</select>
        </label>
        <label className="block text-sm">Describe the Issue
          <textarea rows={4} placeholder="eg My kitchen sink tap is dripping" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={`${field} resize-none`} />
        </label>
        <button type="button" onClick={() => fileRef.current?.click()} className="grid w-full place-items-center gap-2 rounded-lg border border-dashed border-neutral-300 px-4 py-8 text-xs text-neutral-500">
          <UploadCloud size={18} />{file ? file.name : "Attach photo to help understand the issue better. JPG, PNG. Max 5MB"}
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        {done && <p className="text-sm text-positive">Request submitted.</p>}
        <button type="submit" disabled={busy} className="w-full rounded-lg bg-brand py-3 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Submitting…" : "Submit Request"}</button>
      </form>
    </Card>
  );

  const items = list.data ?? [];
  const listCard = (
    <Card title="All Request">
      {list.data === null ? <p className="text-sm text-neutral-500">{list.error || "Loading…"}</p> : items.length === 0 ? <p className="text-sm text-neutral-500">No requests yet.</p> : (
        <ul className="space-y-2">{items.map((m) => {
          const [text, color] = STATUS[m.status] ?? [label(m.status), "text-neutral-500"];
          return (
            <li key={m.id} className="flex items-center gap-3 rounded-xl bg-surface p-3">
              {m.photoUrls?.[0] ? <img src={m.photoUrls[0]} alt="" className="size-12 rounded object-cover" /> : <span className="grid size-12 place-items-center rounded bg-neutral-200 text-[10px] text-neutral-500">{label(m.category)}</span>}
              <div className="min-w-0 flex-1 text-xs"><p className="truncate text-sm font-medium">{m.description}</p><p className="text-neutral-500">{label(m.category)} · Submitted {fmtDate(m.createdAt)}</p></div>
              <span className={`text-xs font-medium ${color}`}>{text}</span>
            </li>);
        })}</ul>
      )}
    </Card>
  );

  return (
    <div>
      <div className="mb-3 grid grid-cols-2 gap-2 rounded-lg bg-white p-1 text-sm tablet:hidden">
        {[["new", "New Request"], ["all", "All Request"]].map(([k, l]) => <button key={k} type="button" onClick={() => setTab(k)} className={`rounded-md py-2 ${tab === k ? "bg-surface font-medium" : ""}`}>{l}</button>)}
      </div>
      <div className="grid items-start gap-4 tablet:grid-cols-2">
        <div className={tab === "new" ? "" : "hidden tablet:block"}>{formCard}</div>
        <div className={tab === "all" ? "" : "hidden tablet:block"}>{listCard}</div>
      </div>
    </div>
  );
};

export default Maintenance;
