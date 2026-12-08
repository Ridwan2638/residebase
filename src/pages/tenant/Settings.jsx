import { useState } from "react";
import { useNavigate } from "react-router";
import { Trash2, MessageCircle, Mail, Phone, ChevronRight } from "lucide-react";
import { Card } from "../../components/ui";
import Toggle from "../../components/Toggle";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { useApi } from "../../lib/tenant";

const TABS = ["Profile", "Security", "Payment & Wallet", "Help & Support", "Account Settings"];
const field = "mt-2 block w-full rounded-lg border border-neutral-200 bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand";
const Btn = ({ children, ...p }) => <button {...p} className="w-full rounded-lg bg-brand py-3 text-sm font-semibold text-white disabled:opacity-60">{children}</button>;
const Msg = ({ m }) => (m ? <p role="status" className={`text-sm ${m.ok ? "text-positive" : "text-danger"}`}>{m.text}</p> : null);

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [f, setF] = useState({ firstName: user?.firstName ?? "", lastName: user?.lastName ?? "", phone: user?.phone ?? "", bio: user?.bio ?? "" });
  const [m, setM] = useState(null);
  const save = async (e) => {
    e.preventDefault(); setM(null);
    try { const r = await api("/users/me", { method: "PUT", body: { firstName: f.firstName, lastName: f.lastName, phone: f.phone, ...(f.bio && { bio: f.bio }) } }); updateUser?.(r.data); setM({ ok: true, text: "Profile saved." }); }
    catch (err) { setM({ text: err.message }); }
  };
  return (
    <Card title="Profile"><form onSubmit={save} className="space-y-4">
      <div className="grid grid-cols-2 gap-3"><label className="block text-sm">First name<input className={field} value={f.firstName} onChange={(e) => setF({ ...f, firstName: e.target.value })} /></label><label className="block text-sm">Last name<input className={field} value={f.lastName} onChange={(e) => setF({ ...f, lastName: e.target.value })} /></label></div>
      <label className="block text-sm">Email<input className={`${field} text-neutral-500`} value={user?.email ?? ""} readOnly /></label>
      <label className="block text-sm">Phone<input className={field} inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
      <label className="block text-sm">About you<textarea rows={3} className={`${field} resize-none`} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} /></label>
      <Msg m={m} /><Btn type="submit">Save changes</Btn>
    </form></Card>
  );
};

const Security = () => {
  const [f, setF] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [m, setM] = useState(null);
  const save = async (e) => {
    e.preventDefault(); setM(null);
    if (f.newPassword.length < 8) return setM({ text: "New password must be at least 8 characters" });
    if (f.newPassword !== f.confirm) return setM({ text: "Passwords don't match" });
    try { await api("/auth/change-password", { method: "POST", body: { currentPassword: f.currentPassword, newPassword: f.newPassword } }); setF({ currentPassword: "", newPassword: "", confirm: "" }); setM({ ok: true, text: "Password changed." }); }
    catch (err) { setM({ text: err.message }); }
  };
  return (
    <Card title="Change Password"><form onSubmit={save} className="space-y-4">
      {[["currentPassword", "Current password"], ["newPassword", "New password"], ["confirm", "Confirm new password"]].map(([k, l]) => <label key={k} className="block text-sm">{l}<input type="password" className={field} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>)}
      <Msg m={m} /><Btn type="submit">Update password</Btn>
    </form></Card>
  );
};

const PaymentWallet = () => {
  const banks = useApi("/bank-accounts");
  const wallet = useApi("/wallet");
  const autopay = useApi("/autopay");
  const [m, setM] = useState(null);
  const w = wallet.data; const ap = autopay.data;
  const pref = w?.receiptPreference ?? "email";
  const email = pref === "email" || pref === "both"; const sms = pref === "sms" || pref === "both";
  const run = async (fn) => { setM(null); try { await fn(); } catch (e) { setM({ text: e.message }); } };
  const setReceipt = (e2, s2) => run(async () => { await api("/wallet/settings", { method: "PUT", body: { receiptPreference: e2 && s2 ? "both" : e2 ? "email" : s2 ? "sms" : "none" } }); wallet.reload(); });
  return (
    <div className="space-y-4">
      <Card title="Linked Bank Accounts">
        <ul className="space-y-2 text-sm">{(banks.data ?? []).map((b) => (
          <li key={b.id} className="flex items-center justify-between"><span>{b.bankName} ****{b.accountNumber.slice(-4)}{b.isDefault && <em className="ml-2 text-[11px] not-italic text-green-700">Default</em>}</span>
            <button type="button" onClick={() => run(async () => { await api(`/bank-accounts/${b.id}`, { method: "DELETE" }); banks.reload(); })} className="flex items-center gap-1 rounded bg-red-600 px-2 py-1 text-[11px] text-white"><Trash2 size={12} />Delete Account</button></li>))}
          {banks.data?.length === 0 && <li className="text-neutral-500">No bank accounts linked. Add one from the Wallet page.</li>}</ul>
      </Card>
      <Card title="Autopay Settings"><ul className="space-y-4 text-sm">
        <li className="flex items-center justify-between"><div><p>Auto save for rent</p><p className="text-[11px] text-neutral-500">Set aside rent automatically</p></div><Toggle label="Auto save for rent" checked={!!w?.autoSaveForRent} disabled={!w} onChange={(v) => run(async () => { await api("/wallet/settings", { method: "PUT", body: { autoSaveForRent: v } }); wallet.reload(); })} /></li>
        <li className="flex items-center justify-between"><div><p>SMS 3 days before debit</p><p className="text-[11px] text-neutral-500">Reminder before each autopay</p></div><Toggle label="SMS reminder" checked={!!ap?.smsReminders} disabled={!ap} onChange={(v) => run(async () => { await api("/autopay", { method: "PUT", body: { smsReminders: v } }); autopay.reload(); })} /></li></ul></Card>
      <Card title="Receipt Preferences"><ul className="space-y-4 text-sm">
        <li className="flex items-center justify-between"><p>Email receipt</p><Toggle label="Email receipt" checked={email} disabled={!w} onChange={(v) => setReceipt(v, sms)} /></li>
        <li className="flex items-center justify-between"><p>SMS payment confirmation</p><Toggle label="SMS payment confirmation" checked={sms} disabled={!w} onChange={(v) => setReceipt(email, v)} /></li></ul></Card>
      <Msg m={m} />
    </div>
  );
};

const Help = () => {
  const [f, setF] = useState({ what: "", description: "" });
  const [m, setM] = useState(null);
  const send = async (e) => {
    e.preventDefault(); setM(null);
    if (!f.what.trim() || !f.description.trim()) return setM({ text: "Tell us what went wrong and add a description" });
    try {
      const { data } = await api("/conversations/legal-advisor");
      await api(`/conversations/${data.conversationId}/messages`, { method: "POST", body: { content: `Problem report - ${f.what.trim()}: ${f.description.trim()}` } });
      setF({ what: "", description: "" }); setM({ ok: true, text: "Report sent. Our team will reply in Messages." });
    } catch (err) { setM({ text: err.message }); }
  };
  return (
    <div className="space-y-4">
      <Card title="Contact Support"><ul className="divide-y divide-neutral-100 text-sm">
        <li className="flex items-center gap-3 py-3"><MessageCircle size={16} /><div className="flex-1"><p>Live Chat</p><p className="text-[11px] text-neutral-500">Average response within 3 minutes</p></div><ChevronRight size={14} /></li>
        <li className="flex items-center gap-3 py-3"><Mail size={16} /><div><p>Email Support</p><p className="text-[11px] text-neutral-500">support@reside.example</p></div></li>
        <li className="flex items-center gap-3 py-3"><Phone size={16} /><div><p>Phone Support</p><p className="text-[11px] text-neutral-500">+234 000 000 0000</p></div></li></ul></Card>
      <Card title="Help Center"><ul className="divide-y divide-neutral-100 text-sm">{[["Tenant Guide", "Lease, payment, maintenance and more"], ["Nigeria Tenancy Law", "Know your rights"]].map(([t, n]) => <li key={t} className="flex items-center justify-between py-3"><div><p>{t}</p><p className="text-[11px] text-neutral-500">{n}</p></div><ChevronRight size={14} /></li>)}</ul></Card>
      <Card title="Report A Problem"><form onSubmit={send} className="space-y-4">
        <label className="block text-sm">What went wrong?<input className={field} value={f.what} onChange={(e) => setF({ ...f, what: e.target.value })} /></label>
        <label className="block text-sm">Description<textarea rows={3} className={`${field} resize-none`} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></label>
        <Msg m={m} /><Btn type="submit">Submit Report</Btn></form></Card>
    </div>
  );
};

const Account = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [m, setM] = useState(null);
  const del = async () => {
    if (!window.confirm("Delete your account? This can't be undone.")) return;
    try { await api("/users/me", { method: "DELETE" }); await logout(); navigate("/login"); } catch (e) { setM({ text: e.message }); }
  };
  return (
    <Card title="Account Access"><ul className="space-y-5 text-sm">
      <li className="flex items-start justify-between gap-4"><div><p className="font-medium">Remove a linked property</p><p className="text-[11px] text-neutral-500">Unlink yourself from your current property. Not available yet.</p></div><button type="button" disabled className="rounded border border-neutral-300 px-3 py-1 text-xs opacity-50">Unlink Account</button></li>
      <li className="flex items-start justify-between gap-4"><div><p className="font-medium">Delete my account</p><p className="text-[11px] text-neutral-500">You will lose access to lease, payment history and maintenance records.</p></div><button type="button" onClick={del} className="rounded bg-red-600 px-3 py-1 text-xs text-white">Delete Account</button></li></ul><Msg m={m} /></Card>
  );
};

const Settings = () => {
  const [tab, setTab] = useState(TABS[0]);
  const Body = { Profile, Security, "Payment & Wallet": PaymentWallet, "Help & Support": Help, "Account Settings": Account }[tab];
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex gap-4 overflow-x-auto border-b border-neutral-200 text-sm">{TABS.map((t) => <button key={t} type="button" onClick={() => setTab(t)} className={`shrink-0 pb-2 ${t === tab ? "border-b-2 border-brand font-semibold text-brand" : "text-neutral-500"}`}>{t}</button>)}</div>
      <Body />
    </div>
  );
};

export default Settings;
