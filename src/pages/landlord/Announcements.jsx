import { useState } from "react";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { useApi, fmtDate } from "../../lib/tenant";

const field = "mt-1 block w-full rounded-lg border border-neutral-200 bg-cream px-3 py-2.5 text-sm outline-none focus:border-brand";
const LEVELS = ["Info", "Event", "Newsletter", "Urgent"];

const Announcements = () => {
  const { user } = useAuth();
  const props = useApi("/properties/mine?limit=50").data ?? [];
  const notices = useApi("/community/notices?limit=100");
  const [f, setF] = useState({ property: "", level: "Info", title: "", message: "" });
  const [error, setError] = useState("");
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const mine = (notices.data ?? []).filter((n) => n.authorId === user?.id);

  const send = async (e) => {
    e.preventDefault(); setError(""); setOk(false);
    if (!f.title.trim() || !f.message.trim()) return setError("Add a title and a message");
    setBusy(true);
    try {
      await api("/community/notices", { method: "POST", body: { title: f.title.trim(), content: f.message.trim(), category: f.level, ...(f.property && { propertyId: f.property }) } });
      setF({ ...f, title: "", message: "" }); setOk(true); await notices.reload();
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <div className="grid items-start gap-4 desktop:grid-cols-[1.4fr_1fr]">
      <section className="rounded-xl bg-white p-5">
        <h1 className="text-base font-medium">Create Announcement</h1><p className="mb-4 text-xs text-neutral-500">Notify tenants about important updates. They appear in each tenant's Community feed.</p>
        <form onSubmit={send} className="space-y-4">
          <label className="block text-xs">Select Property<select className={field} value={f.property} onChange={set("property")}><option value="">All my properties</option>{props.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
          <label className="block text-xs">Priority Level<select className={field} value={f.level} onChange={set("level")}>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></label>
          <label className="block text-xs">Announcement Title<input className={field} value={f.title} onChange={set("title")} /></label>
          <label className="block text-xs">Message<textarea rows={5} className={`${field} resize-none`} value={f.message} onChange={set("message")} /></label>
          {error && <p role="alert" className="text-sm text-danger">{error}</p>}{ok && <p role="status" className="text-sm text-green-700">Announcement sent.</p>}
          <button type="submit" disabled={busy} className="w-full rounded-lg bg-brand py-3 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Sending…" : "Send Message"}</button>
        </form>
      </section>
      <section className="rounded-xl bg-white p-5">
        <h2 className="mb-3 text-base font-medium">Sent Announcement</h2>
        {notices.data === null ? <p className="text-sm text-neutral-500">Loading…</p> : mine.length === 0 ? <p className="text-sm text-neutral-500">Nothing sent yet.</p> : (
          <ul className="space-y-2">{mine.map((n) => <li key={n.id} className="rounded-lg bg-cream p-3 text-xs"><p className="font-medium">{n.title} <span className="ml-1 rounded-full bg-brand/10 px-2 py-0.5 text-[10px] text-brand">{n.category ?? "Info"}</span></p><p className="mt-1 text-neutral-600">{n.content}</p><p className="mt-1 text-[10px] text-neutral-400">{fmtDate(n.publishedAt)}</p></li>)}</ul>
        )}
      </section>
    </div>
  );
};

export default Announcements;
