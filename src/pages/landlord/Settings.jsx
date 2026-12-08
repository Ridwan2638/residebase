import { useState } from "react";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/auth";

const field = "mt-1 block w-full rounded-lg border border-neutral-200 bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand";

const Settings = () => {
  const { user, updateUser } = useAuth();
  const [f, setF] = useState({ firstName: user?.firstName ?? "", lastName: user?.lastName ?? "", phone: user?.phone ?? "" });
  const [msg, setMsg] = useState({ ok: false, text: "" });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault(); setMsg({ ok: false, text: "" });
    if (!f.firstName.trim() || !f.lastName.trim()) return setMsg({ ok: false, text: "Enter your name" });
    setBusy(true);
    try {
      const res = await api("/users/me", { method: "PUT", body: { firstName: f.firstName.trim(), lastName: f.lastName.trim(), ...(f.phone.trim() && { phone: f.phone.trim() }) } });
      updateUser({ firstName: res.data.firstName, lastName: res.data.lastName, phone: res.data.phone });
      setMsg({ ok: true, text: "Profile saved" });
    } catch (err) { setMsg({ ok: false, text: err.message }); } finally { setBusy(false); }
  };
  return (
    <section className="max-w-lg rounded-xl bg-white p-5">
      <h1 className="mb-4 text-base font-medium">Profile</h1>
      <form onSubmit={save} className="space-y-3">
        <div className="grid grid-cols-2 gap-3"><label className="text-xs">First name<input className={field} value={f.firstName} onChange={set("firstName")} /></label><label className="text-xs">Last name<input className={field} value={f.lastName} onChange={set("lastName")} /></label></div>
        <label className="block text-xs">Email<input className={`${field} text-neutral-500`} readOnly value={user?.email ?? ""} /></label>
        <label className="block text-xs">Phone<input className={field} value={f.phone} onChange={set("phone")} /></label>
        {msg.text && <p role={msg.ok ? "status" : "alert"} className={`text-sm ${msg.ok ? "text-green-700" : "text-danger"}`}>{msg.text}</p>}
        <button type="submit" disabled={busy} className="rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Saving…" : "Save"}</button>
      </form>
    </section>
  );
};


export default Settings;
