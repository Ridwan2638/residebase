import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams, useNavigate } from "react-router";
import { ArrowLeft, Check, Clock, UploadCloud, MapPin, Home } from "lucide-react";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { incomeRange } from "../../lib/kyc";
import { useApi, naira, fmtDate, tomorrowIso } from "../../lib/tenant";

const STEPS = ["Personal Information", "Background Check", "Lease Signing", "Welcome Pack"];
const DOCS = [
  { type: "gov_id", label: "Upload Government ID NIN, Passport, Driver License", note: "JPG,PNG or PDF. Max 5MB" },
  { type: "income_proof", label: "Upload Proof of Income (last 3 months)", note: "Bank Statement, Pay Stub, Tax Form" },
  { type: "headshot", label: "Upload Your Photo (Headshot not more than 3 Months).", note: "JPG,PNG or PDF. Max 5MB" },
];
const field = "mt-1 block w-full rounded-lg border border-neutral-200 bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand";

// Where an existing application sits in the 4-step flow.
const stepOf = (app, lease) => {
  if (!app || app.status === "draft") return 1;
  if (app.status === "submitted" || app.status === "under_review") return 2;
  if (app.status === "approved") return lease?.status === "pending_signature" ? 3 : 4;
  return 2;
};

const Apply = () => {
  const { propertyId } = useParams();
  const [search] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const prop = useApi(`/properties/${propertyId}`);
  const mine = useApi("/applications?limit=50");
  const app = (mine.data ?? []).find((a) => a.propertyId === propertyId && !["withdrawn", "rejected"].includes(a.status));
  const rejected = (mine.data ?? []).find((a) => a.propertyId === propertyId && a.status === "rejected");
  const leaseRes = useApi(app && app.status === "approved" ? `/applications/${app.id}/lease` : null);
  const lease = leaseRes.data;
  const step = stepOf(app, lease);
  const p = prop.data;

  // Poll while waiting for the landlord's decision.
  const reloadMine = mine.reload;
  useEffect(() => {
    if (!app || !["submitted", "under_review"].includes(app.status)) return;
    const t = setInterval(reloadMine, 10000);
    return () => clearInterval(t);
  }, [app, reloadMine]);

  const unitId = search.get("unit") ?? app?.unitId;
  const unit = useApi(p && unitId ? `/properties/${propertyId}/units/${unitId}` : null).data;
  const annual = unit ? Number(unit.rentAmount) * 12 : Number(p?.basePrice ?? 0);
  const agreement = Math.round((annual * Number(p?.agreementFeePercent ?? 10)) / 100);
  const caution = Math.round((annual * Number(p?.cautionFeePercent ?? 5)) / 100);

  return (
    <div className="theme-tenant min-h-screen bg-surface font-inter">
      <header className="flex items-center gap-4 border-b border-neutral-200 bg-white px-4 py-3">
        <button type="button" aria-label="Back" onClick={() => navigate(-1)} className="tablet:hidden"><ArrowLeft size={18} /></button>
        <Link to="/browse" className="hidden items-center gap-1 text-lg font-extrabold text-brand tablet:flex"><MapPin size={16} />RESIDE</Link>
        <p className="text-sm font-semibold tablet:hidden">Rental Application</p>
        <ol className="ml-auto flex items-center gap-3 text-[11px] tablet:mx-auto tablet:ml-auto">
          {STEPS.map((s, i) => (
            <li key={s} className={`flex items-center gap-1 ${i + 1 === step ? "font-semibold text-brand" : i + 1 < step ? "text-green-700" : "text-neutral-400"}`}>
              <span className={`grid size-5 place-items-center rounded-full border text-[10px] ${i + 1 === step ? "border-brand" : i + 1 < step ? "border-green-700 bg-green-700 text-white" : "border-neutral-300"}`}>{i + 1 < step ? <Check size={10} /> : i + 1}</span>
              <span className="hidden tablet:inline">{s}</span>
            </li>
          ))}
        </ol>
        <Link to="/tenant" className="hidden text-xs text-brand underline tablet:block">Dashboard</Link>
      </header>

      <div className="mx-auto max-w-6xl space-y-4 p-4">
        <section className="flex items-center gap-4 rounded-2xl bg-brand p-6 text-white">
          <div><p className="text-3xl font-semibold italic">Step {step}</p><p className="text-xs opacity-80">of 4 steps</p></div>
          <Home size={56} className="ml-auto opacity-30" />
        </section>

        <div className="grid items-start gap-4 desktop:grid-cols-[2fr_1fr]">
          <div>
            {mine.data === null || !p ? <p className="text-sm text-neutral-500">{mine.error || prop.error || "Loading…"}</p>
              : rejected && !app ? <Card1 title="Application not approved"><p className="text-sm">Your previous application for this property was not approved. You can start a new one from the listing.</p><Link to={`/browse/${propertyId}`} className="mt-3 inline-block text-sm text-brand underline">Back to listing</Link></Card1>
              : step === 1 ? <PersonalStep user={user} app={app} property={p} unitId={unitId} onDone={reloadMine} />
              : step === 2 ? <BackgroundStep app={app} />
              : step === 3 ? <SignStep app={app} lease={lease} onDone={() => { reloadMine(); leaseRes.reload(); }} />
              : <WelcomeStep lease={lease} propertyTitle={p.title} />}
          </div>

          <aside className="space-y-4">
            <Card1 title="YOUR UNIT" small>
              <p className="text-sm font-medium">{p ? `${p.title}${unit ? `, ${unit.unitName}` : ""}` : "…"}</p>
              <p className="mb-3 text-xs text-neutral-500">{[p?.lga, p?.state].filter(Boolean).join(", ")}</p>
              <ul className="space-y-1.5 text-xs">
                {[["Annual Rent", annual], [`Agreement (${p?.agreementFeePercent ?? 10}%)`, agreement], [`Caution Fee (${p?.cautionFeePercent ?? 5}%)`, caution]].map(([l, v]) => <li key={l} className="flex justify-between"><span className="text-neutral-500">{l}</span><span>{naira(v)}</span></li>)}
                <li className="flex justify-between border-t border-neutral-100 pt-1.5 font-semibold"><span>Total Cost</span><span>{naira(annual + agreement + caution)}</span></li>
              </ul>
            </Card1>
            <Card1 title="APPLICATION STATUS" small>
              <ul className="space-y-2 text-xs">
                {[["Application Submitted", step >= 2], ["Background Check", step >= 3 ? true : step === 2 ? "progress" : false], ["Lease Signing", step >= 4 ? true : step === 3 ? "progress" : false], ["Welcome Pack", step >= 4]].map(([l, s]) => (
                  <li key={l} className="flex items-center gap-2">{s === true ? <Check size={12} className="text-green-700" /> : <Clock size={12} className={s === "progress" ? "text-brand" : "text-neutral-300"} />}<span className={s ? "" : "text-neutral-400"}>{l}</span></li>
                ))}
              </ul>
            </Card1>
          </aside>
        </div>
      </div>
    </div>
  );
};

const Card1 = ({ title, small, children }) => (
  <section className="rounded-xl bg-white p-5">
    <h2 className={small ? "mb-3 text-[11px] font-semibold tracking-wide text-neutral-500" : "mb-4 text-sm font-semibold"}>{title}</h2>{children}
  </section>
);

const PersonalStep = ({ user, app, property, unitId, onDone }) => {
  const [f, setF] = useState({ firstName: user?.firstName ?? "", lastName: user?.lastName ?? "", phone: user?.phone ?? "", employer: "", job: "", income: "", moveIn: app?.moveInDate?.slice(0, 10) ?? "", months: String(app?.leaseDurationMonths ?? 12), reason: app?.reason ?? "", consent: false });
  const [files, setFiles] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const refs = useRef({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setError("");
    if (!f.firstName.trim() || !f.lastName.trim() || !f.phone.trim()) return setError("Enter your name and phone number");
    if (!f.employer.trim() || !f.job.trim() || !Number(f.income)) return setError("Fill in your employment details");
    if (DOCS.some((d) => !files[d.type])) return setError("Upload all three documents");
    if (!f.moveIn || f.moveIn < tomorrowIso()) return setError("Choose a future move-in date");
    if (!f.consent) return setError("You must agree to the background check");
    setBusy(true);
    try {
      await api("/users/me", { method: "PUT", body: { firstName: f.firstName.trim(), lastName: f.lastName.trim(), phone: f.phone.trim() } });
      await api("/users/me/employment", { method: "PUT", body: { employerName: f.employer.trim(), jobTitle: f.job.trim(), incomeRange: incomeRange(Number(f.income)) } });
      const body = { moveInDate: new Date(f.moveIn).toISOString(), leaseDurationMonths: Number(f.months), ...(f.reason.trim() && { reason: f.reason.trim() }) };
      let id = app?.id;
      if (id) await api(`/applications/${id}`, { method: "PUT", body });
      else id = (await api("/applications", { method: "POST", body: { propertyId: property.id, ...(unitId && { unitId }), ...body } })).data.id;
      for (const d of DOCS) {
        const fd = new FormData(); fd.append("file", files[d.type]);
        const up = (await api("/media/upload", { method: "POST", body: fd })).data;
        await api(`/applications/${id}/documents`, { method: "POST", body: { type: d.type, url: up.url, key: up.key } });
      }
      await api(`/applications/${id}/submit`, { method: "POST" });
      onDone();
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <Card1 title="Rental Application"><form onSubmit={submit} className="space-y-4">
      <p className="-mt-3 text-xs text-neutral-500">Complete the personal information form</p>
      <div className="grid grid-cols-2 gap-3"><label className="text-xs">First Name<input className={field} value={f.firstName} onChange={set("firstName")} /></label><label className="text-xs">Last Name<input className={field} value={f.lastName} onChange={set("lastName")} /></label></div>
      <label className="block text-xs">Email Address<input className={`${field} text-neutral-500`} value={user?.email ?? ""} readOnly /></label>
      <label className="block text-xs">Phone Number<input className={field} inputMode="tel" value={f.phone} onChange={set("phone")} /></label>
      <p className="pt-2 text-[11px] font-semibold uppercase text-neutral-500">Employment</p>
      <label className="block text-xs">Employer/ Company<input className={field} value={f.employer} onChange={set("employer")} /></label>
      <div className="grid grid-cols-2 gap-3"><label className="text-xs">Job Title<input className={field} value={f.job} onChange={set("job")} /></label><label className="text-xs">Monthly Income (₦)<input className={field} inputMode="numeric" value={f.income} onChange={(e) => setF({ ...f, income: e.target.value.replace(/\D/g, "") })} /></label></div>
      <p className="pt-2 text-[11px] font-semibold uppercase text-neutral-500">Documents</p>
      {DOCS.map((d) => (
        <div key={d.type}>
          <button type="button" onClick={() => refs.current[d.type]?.click()} className="grid w-full place-items-center gap-1 rounded-lg border border-dashed border-neutral-300 px-4 py-7 text-center text-[11px] text-neutral-500">
            <UploadCloud size={16} />{files[d.type] ? <span className="text-green-700">{files[d.type].name}</span> : <><span>{d.label}</span><span>{d.note}</span></>}
          </button>
          <input ref={(el) => { refs.current[d.type] = el; }} type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => setFiles({ ...files, [d.type]: e.target.files?.[0] })} />
        </div>
      ))}
      <div className="grid grid-cols-2 gap-3">
        <label className="text-xs">Move In Date<input type="date" min={tomorrowIso()} className={field} value={f.moveIn} onChange={set("moveIn")} /></label>
        <label className="text-xs">Lease Duration<select className={field} value={f.months} onChange={set("months")}>{[6, 12, 24].map((m) => <option key={m} value={m}>{m} months</option>)}</select></label>
      </div>
      <label className="block text-xs">Why do you want this unit?<textarea rows={3} className={`${field} resize-none`} value={f.reason} onChange={set("reason")} /></label>
      <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={f.consent} onChange={(e) => setF({ ...f, consent: e.target.checked })} />I agree to check my background</label>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <button type="submit" disabled={busy} className="w-full rounded-lg bg-brand py-3 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Submitting…" : "Submit Application"}</button>
    </form></Card1>
  );
};

const BackgroundStep = ({ app }) => {
  const review = app.status === "under_review";
  const items = [
    { t: "Application Received", d: "Your application and documents were submitted successfully.", s: "done", at: app.updatedAt },
    { t: "Identity Verification", d: "We're checking your government ID.", s: review ? "done" : "wait" },
    { t: "Employment/ Income Check", d: "We're verifying your proof of income.", s: review ? "progress" : "wait" },
    { t: "Landlord Decision", d: "You'll be notified as soon as the landlord decides.", s: "wait" },
  ];
  return (
    <Card1 title="BACKGROUND CHECK">
      <p className="mb-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-800"><b>Estimated: 24-48 hours</b><br />You'll receive an SMS and email once you have been approved.</p>
      <ol className="space-y-4">{items.map((i) => (
        <li key={i.t} className="flex gap-3">
          <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${i.s === "done" ? "bg-green-700 text-white" : i.s === "progress" ? "border border-brand text-brand" : "border border-neutral-300 text-neutral-300"}`}>{i.s === "done" ? <Check size={11} /> : <Clock size={11} />}</span>
          <div className={`text-xs ${i.s === "wait" ? "text-neutral-400" : ""}`}><p className={`font-medium ${i.s === "done" ? "text-green-700" : ""}`}>{i.t}</p><p>{i.d}</p>{i.at && <p className="text-[11px] text-green-700">Completed {fmtDate(i.at)}</p>}</div>
        </li>))}</ol>
    </Card1>
  );
};

const SignStep = ({ app, lease, onDone }) => {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const sign = async (e) => {
    e.preventDefault(); setError("");
    if (name.trim().length < 2) return setError("Type your full name to sign");
    setBusy(true);
    try { await api(`/applications/${app.id}/lease/sign`, { method: "POST", body: { signedName: name.trim() } }); onDone(); }
    catch (err) { setError(err.message); setBusy(false); }
  };
  return (
    <Card1 title="SIGN DIGITAL LEASE AGREEMENT">
      <p className="mb-4 rounded-lg bg-blue-50 p-3 text-xs text-blue-900"><b>You've been approved</b><br />Your lease agreement is ready, sign digitally to secure the apartment immediately.</p>
      {lease ? (
        <div className="mb-4 rounded-lg bg-surface p-3 text-xs"><p className="font-semibold uppercase text-neutral-500">Tenancy agreement</p><p className="mt-1">{lease.property?.title}{lease.unit ? `, ${lease.unit.unitName}` : ""}</p><p className="text-neutral-600">Annual tenancy at {naira(Number(lease.monthlyRent) * 12)} · {fmtDate(lease.startDate)} – {fmtDate(lease.endDate)}</p></div>
      ) : <p className="mb-4 text-xs text-neutral-500">Loading your lease…</p>}
      <form onSubmit={sign} className="space-y-4">
        <label className="block text-xs">Type your full name to sign<input className={field} value={name} onChange={(e) => setName(e.target.value)} /></label>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <button type="submit" disabled={busy || !lease} className="w-full rounded-lg bg-brand py-3 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Signing…" : "Sign Lease Agreement"}</button>
      </form>
    </Card1>
  );
};

const WelcomeStep = ({ lease, propertyTitle }) => (
  <Card1 title="WELCOME HOME">
    <p className="text-sm">Your lease for <b>{propertyTitle}</b> is signed{lease ? ` and starts on ${fmtDate(lease.startDate)}` : ""}.</p>
    <ul className="my-4 space-y-2 text-xs text-neutral-600">{["Pay your agreement and caution fees from Payments.", "Complete your move-in inspection when you collect the keys.", "Message your agent from the dashboard with any questions."].map((t) => <li key={t} className="flex gap-2"><Check size={12} className="mt-0.5 text-green-700" />{t}</li>)}</ul>
    <div className="flex gap-3"><Link to="/tenant" className="rounded-lg bg-brand px-5 py-3 text-sm font-semibold text-white">Go to dashboard</Link><Link to="/tenant/move-in" className="rounded-lg border border-neutral-300 px-5 py-3 text-sm">Start move-in</Link></div>
  </Card1>
);

export default Apply;
