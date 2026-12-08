import { useState } from "react";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { useApi } from "../../lib/tenant";
import { uploadDocument } from "../../lib/kyc";
import { fullName } from "../../lib/people";

const field = "mt-1 block w-full rounded-lg border border-neutral-200 bg-cream px-3 py-2.5 text-sm outline-none focus:border-brand";
const DOCS = [["government_id", "Government Issued ID"], ["cac_certificate", "CAC Company Certificate"], ["proof_of_address", "Proof of Address"]];

const Profile = () => {
  const { user, updateUser } = useAuth();
  const kyc = useApi("/kyc/status");
  const [f, setF] = useState({ firstName: user?.firstName ?? "", lastName: user?.lastName ?? "", phone: user?.phone ?? "" });
  const [type, setType] = useState(DOCS[0][0]);
  const [msg, setMsg] = useState({ ok: false, text: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const mine = (kyc.data ?? []).find((k) => k.role === "agent");

  const save = async (e) => {
    e.preventDefault(); setMsg({ ok: false, text: "" });
    try {
      const r = await api("/users/me", { method: "PUT", body: { firstName: f.firstName.trim(), lastName: f.lastName.trim(), ...(f.phone.trim() && { phone: f.phone.trim() }) } });
      updateUser({ firstName: r.data.firstName, lastName: r.data.lastName, phone: r.data.phone });
      setMsg({ ok: true, text: "Saved" });
    } catch (err) { setMsg({ ok: false, text: err.message }); }
  };
  const upload = async (e) => {
    const file = e.target.files?.[0]; e.target.value = "";
    if (!file) return;
    setMsg({ ok: false, text: "" });
    try {
      await uploadDocument("agent", type, file);
      await kyc.reload(); setMsg({ ok: true, text: "Document uploaded" });
    } catch (err) { setMsg({ ok: false, text: err.message }); }
  };

  return (
    <div className="space-y-4">
      {msg.text && <p role={msg.ok ? "status" : "alert"} className={`text-sm ${msg.ok ? "text-green-700" : "text-danger"}`}>{msg.text}</p>}
      <div className="grid items-start gap-4 desktop:grid-cols-2">
        <section className="rounded-xl bg-white p-5">
          <div className="mb-4 flex items-center gap-3"><span className="grid size-12 place-items-center rounded-full bg-green-600 text-lg font-semibold text-white">{user?.firstName?.[0]}</span><div><p className="text-sm font-medium">{fullName(user)}</p><p className="text-[11px] text-neutral-500">{user?.email}</p></div></div>
          <form onSubmit={save} className="space-y-3">
            <div className="grid grid-cols-2 gap-3"><label className="text-xs">First name<input className={field} value={f.firstName} onChange={set("firstName")} /></label><label className="text-xs">Last name<input className={field} value={f.lastName} onChange={set("lastName")} /></label></div>
            <label className="block text-xs">Phone number<input className={field} value={f.phone} onChange={set("phone")} /></label>
            <p className="text-[11px] text-neutral-500">Agency name, area of operation and bio have no backend fields yet, so they aren't shown.</p>
            <button type="submit" className="w-full rounded-lg bg-brand py-2.5 text-xs font-semibold text-white">Save Changes</button></form></section>
        <section className="rounded-xl bg-white p-5"><h2 className="mb-3 text-base font-medium">License and Verification Document</h2>
          <label className="block text-xs">Document Type<select className={field} value={type} onChange={(e) => setType(e.target.value)}>{DOCS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          <label className="mt-3 grid h-28 cursor-pointer place-items-center rounded-lg border border-dashed border-neutral-300 text-xs text-neutral-500">Upload PDF, JPEG or PNG<input type="file" accept="image/*,application/pdf" className="sr-only" onChange={upload} /></label>
          <ul className="mt-3 space-y-2">{(mine?.documents ?? []).map((d) => <li key={`${d.type}${d.uploadedAt}`} className="flex justify-between rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs"><span>{DOCS.find(([v]) => v === d.type)?.[1] ?? d.type}</span><span className="text-green-700">{mine.status === "approved" ? "Verified" : "Uploaded"}</span></li>)}</ul></section>
      </div>
    </div>
  );
};

export default Profile;
