import { useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, Check, CloudUpload, MapPin, House, Key } from "lucide-react";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { startKyc, uploadDocument } from "../../lib/kyc";
import { useApi } from "../../lib/tenant";

const STEPS = ["Personal Information", "Property Details", "Documents", "Verification"];
const PROP_TYPES = [["apartment", "Apartment"], ["storey_building", "Storey building"], ["duplex", "Duplex"], ["bungalow", "Bungalow"], ["terrace", "Terrace"], ["detached", "Detached"], ["commercial", "Commercial"]];
const DOCS = [
  { id: "government_id", title: "Upload Government ID NIN, Passport, Driver License" },
  { id: "property_title", title: "Upload Certificate of Ownership" },
  { id: "passport_photo", title: "Upload Your Photo (Headshot not more than 3 Months)." },
];
const field = "mt-1 block w-full rounded-lg border border-neutral-200 bg-cream px-3 py-2.5 text-sm outline-none focus:border-brand";
const MAX = 5 * 1024 * 1024;

const Upload = ({ title, file, onFile }) => (
  <label className="flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed border-neutral-300 px-4 py-7 text-center text-[11px] text-neutral-500">
    <CloudUpload size={18} />{file ? <span className="font-medium text-brand">{file.name}</span> : <><span>{title}</span><span>JPG,PNG or PDF. Max 5MB</span></>}
    <input type="file" accept=".jpg,.jpeg,.png,.pdf" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
  </label>
);

const LandlordKyc = ({ theme = "theme-landlord", home = "/landlord" }) => {
  const { user } = useAuth();
  const status = useApi("/kyc/status");
  const [step, setStep] = useState(1);
  const [f, setF] = useState({ firstName: user?.firstName ?? "", lastName: user?.lastName ?? "", phone: user?.phone ?? "", type: "apartment", name: "", units: "", location: "", landmark: "", state: "", unitName: "", rent: "", nin: "" });
  const [files, setFiles] = useState({});
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const digits = (k) => (e) => setF({ ...f, [k]: e.target.value.replace(/\D/g, "") });
  const submitted = (status.data ?? []).some((k) => k.role === "landlord" && k.status !== "draft");
  const done = step === 4 || submitted;

  const next = () => {
    setError("");
    if (step === 1 && (!f.firstName.trim() || !f.lastName.trim() || !f.phone.trim())) return setError("Fill in your name and phone number");
    if (step === 2 && (!f.name.trim() || !f.location.trim() || !f.state.trim() || !Number(f.units))) return setError("Property name, number of units, location and state are required");
    setStep(step + 1);
  };

  const submit = async (e) => {
    e.preventDefault(); setError("");
    if (!/^\d{11}$/.test(f.nin)) return setError("NIN must be 11 digits");
    if (DOCS.some((d) => !files[d.id])) return setError("Upload all three documents");
    if (!agree) return setError("You must agree to the background check");
    setBusy(true);
    try {
      await api("/users/me", { method: "PUT", body: { firstName: f.firstName.trim(), lastName: f.lastName.trim(), phone: f.phone.trim() } });
      try { await startKyc("landlord"); } catch { /* already started */ }
      await api("/kyc/personal-info", { method: "PUT", body: { role: "landlord", nin: f.nin } });
      await api("/kyc/property-details", { method: "PUT", body: { role: "landlord", propertyDetails: [{ title: f.name.trim(), address: [f.location.trim(), f.state.trim()].join(", "), type: f.type, ...(Number(f.rent) && { estimatedValue: Number(f.rent) * 100 }) }] } });
      for (const d of DOCS) await uploadDocument("landlord", d.id, files[d.id]);
      await api("/kyc/submit", { method: "POST", body: { role: "landlord" } });
      setStep(4); await status.reload();
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <div className={`${theme} min-h-screen bg-surface font-inter`}>
      <header className="flex items-center gap-4 bg-brand px-4 py-3 text-brand-ink desktop:px-6">
        <Link to={home} aria-label="Back" className="tablet:hidden"><ArrowLeft size={18} /></Link>
        <span className="hidden items-center gap-1 text-lg font-extrabold text-white tablet:flex"><MapPin size={16} />RESIDE</span>
        <ol className="ml-auto flex items-center gap-4 text-xs tablet:mx-auto">
          {STEPS.map((s, i) => { const n = i + 1, cur = done ? 4 : step; return (
            <li key={s} className={`flex items-center gap-2 ${n === cur ? "text-white" : "opacity-60"}`}><span className={`grid size-5 place-items-center rounded-full text-[11px] ${n === cur ? "bg-white text-brand" : n < cur ? "bg-green-300 text-brand" : "bg-white/30"}`}>{n < cur ? <Check size={11} /> : n}</span><span className="hidden tablet:inline">{s}</span></li>); })}
        </ol>
      </header>
      <div className="mx-auto max-w-2xl space-y-4 p-4 desktop:p-6">
        <section className="flex items-center gap-6 overflow-hidden rounded-xl bg-brand px-6 py-5 text-white">
          <div className="rounded-full border border-white/10 px-6 py-3"><p className="text-2xl font-semibold italic">Step {done ? 4 : step}</p><p className="text-[11px] opacity-80">of 4 steps</p></div>
          <div className="hidden flex-1 items-center justify-around text-white/30 tablet:flex" aria-hidden="true"><House size={56} /><Key size={56} /></div>
        </section>

        {done ? (
          <section className="rounded-xl bg-white p-6"><h1 className="text-base font-semibold">Review and Submit</h1>
            <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Your verification is {(status.data ?? []).find((k) => k.role === "landlord")?.status ?? "submitted"}. An admin will review your documents; you'll be notified once approved.</p>
            <Link to={home} className="mt-4 inline-block rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white">Go to dashboard</Link></section>
        ) : (
          <form onSubmit={step === 3 ? submit : (e) => { e.preventDefault(); next(); }} className="space-y-4">
            {step === 1 && (
              <section className="space-y-3 rounded-xl bg-white p-5"><h1 className="text-sm font-semibold">Personal Information</h1><p className="-mt-2 text-xs text-neutral-500">Complete the personal information form</p>
                <div className="grid grid-cols-2 gap-3"><label className="text-xs">First Name<input className={field} value={f.firstName} onChange={set("firstName")} /></label><label className="text-xs">Last Name<input className={field} value={f.lastName} onChange={set("lastName")} /></label></div>
                <label className="block text-xs">Email Address<input className={`${field} text-neutral-500`} readOnly value={user?.email ?? ""} /></label>
                <label className="block text-xs">Phone Number<input className={field} inputMode="tel" value={f.phone} onChange={set("phone")} /></label></section>
            )}
            {step === 2 && (<>
              <section className="space-y-3 rounded-xl bg-white p-5"><h1 className="text-sm font-semibold">Property Details</h1>
                <label className="block text-xs">Select Property Type<select className={field} value={f.type} onChange={set("type")}>{PROP_TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
                <label className="block text-xs">Property Name<input className={field} value={f.name} onChange={set("name")} /></label>
                <label className="block text-xs">Total Number of Units<input className={field} inputMode="numeric" value={f.units} onChange={digits("units")} /></label>
                <label className="block text-xs">Location<input className={field} value={f.location} onChange={set("location")} /></label>
                <label className="block text-xs">State<input className={field} value={f.state} onChange={set("state")} /></label>
                <label className="block text-xs">Nearest Landmark<input className={field} value={f.landmark} onChange={set("landmark")} /></label></section>
              <section className="space-y-3 rounded-xl bg-white p-5"><h2 className="text-sm font-semibold">Property Pricing</h2>
                <label className="block text-xs">Annual Rent per unit (₦)<input className={field} inputMode="numeric" value={f.rent} onChange={digits("rent")} /></label></section>
            </>)}
            {step === 3 && (
              <section className="space-y-3 rounded-xl bg-white p-5"><h1 className="text-sm font-semibold">Documents</h1><p className="-mt-2 text-xs text-neutral-500">Fill and upload all necessary documents</p>
                <label className="block text-xs">Enter NIN Number *<input className={field} inputMode="numeric" maxLength={11} value={f.nin} onChange={digits("nin")} /></label>
                {DOCS.map((d) => <Upload key={d.id} title={d.title} file={files[d.id]} onFile={(file) => { if (file && file.size > MAX) return setError("Files must be 5MB or smaller"); setError(""); setFiles({ ...files, [d.id]: file }); }} />)}
                <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />I agree to check my background</label></section>
            )}
            {error && <p role="alert" className="text-sm text-danger">{error}</p>}
            <div className="flex gap-3">
              {step > 1 && <button type="button" onClick={() => setStep(step - 1)} className="rounded-lg border border-neutral-300 px-5 py-3 text-sm">Back</button>}
              <button type="submit" disabled={busy} className="flex-1 rounded-lg bg-brand py-3 text-sm font-semibold text-white disabled:opacity-60">{step === 3 ? (busy ? "Submitting…" : "Review and Submit") : "Continue"}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default LandlordKyc;
