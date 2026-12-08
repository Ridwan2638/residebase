import { useState } from "react";
import { useNavigate } from "react-router";
import { CloudUpload } from "lucide-react";
import { Card, Field } from "../components/ui";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { incomeRange, uploadDocument } from "../lib/kyc";

const uploads = [
  { id: "government_id", title: "Upload Government ID NIN, Passport, Driver License", hint: "JPG,PNG or PDF.  Max 5MB" },
  { id: "proof_of_income", title: "Upload Proof of Income (last 3 months)", hint: "Bank Statement, Pay Stub, Tax Form" },
  { id: "passport_photo", title: "Upload Your Photo (Headshot not more than 3 Months).", hint: "JPG,PNG or PDF.  Max 5MB" },
];
const MAX = 5 * 1024 * 1024;

const Section = ({ title, children }) => (
  <div className="space-y-4 border-b border-neutral-100 pb-6">
    <h3 className="text-xs uppercase text-neutral-500">{title}</h3>
    {children}
  </div>
);

const Upload = ({ title, hint, file, onFile }) => (
  <label className="flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed border-neutral-300 px-4 py-8 text-center text-[11px] text-neutral-500">
    <CloudUpload size={18} />
    {file ? <span className="font-medium text-brand">{file.name}</span> : <><span>{title}</span><span>{hint}</span></>}
    <input type="file" accept=".jpg,.jpeg,.png,.pdf" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
  </label>
);

const KycDocuments = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const role = user?.role ?? "tenant";
  const [f, setF] = useState({ employer: "", job: "", income: "", docType: "NIN", docNumber: "" });
  const [files, setFiles] = useState({});
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const pickFile = (id, file) => {
    if (file && file.size > MAX) return setError("Files must be 5MB or smaller");
    setError("");
    setFiles({ ...files, [id]: file });
  };

  const isNin = f.docType === "NIN";
  const ninOk = !isNin || /^\d{11}$/.test(f.docNumber);
  const ready = agree && ninOk && f.employer.trim() && f.job.trim() && Number(f.income) > 0 && uploads.every((u) => files[u.id]);

  const submit = async (e) => {
    e.preventDefault();
    if (!ready) return;
    setError(""); setBusy(true);
    try {
      await api("/users/me/employment", { method: "PUT", body: { employerName: f.employer.trim(), jobTitle: f.job.trim(), incomeRange: incomeRange(Number(f.income)) } });
      if (isNin) await api("/kyc/personal-info", { method: "PUT", body: { role, nin: f.docNumber } });
      for (const u of uploads) await uploadDocument(role, u.id, files[u.id]);
      await api("/kyc/submit", { method: "POST", body: { role } });
      navigate("/kyc/status");
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <Card>
      <h2 className="text-sm font-semibold">KYC Verification</h2>
      <p className="mb-4 border-b border-neutral-200 pb-3 text-xs text-neutral-500">Complete the personal information form</p>
      <form className="space-y-6" onSubmit={submit}>
        <Section title="Employment">
          <Field label="Employer/ Company" value={f.employer} onChange={set("employer")} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Job Title" value={f.job} onChange={set("job")} />
            <Field label="Monthly Income (₦)" inputMode="numeric" value={f.income} onChange={(e) => setF({ ...f, income: e.target.value.replace(/\D/g, "") })} />
          </div>
        </Section>
        <Section title="Documents">
          <label className="block text-sm">
            Select Document Type
            <select value={f.docType} onChange={set("docType")} className="mt-2 block w-full rounded-lg border border-neutral-200 bg-surface px-3 py-2.5 text-sm outline-none focus:border-brand">
              <option value="NIN">NIN</option>
              <option value="Passport">Passport</option>
              <option value="Driver License">Driver License</option>
            </select>
          </label>
          <Field label="Document Number" value={f.docNumber} onChange={set("docNumber")} inputMode={isNin ? "numeric" : "text"} maxLength={isNin ? 11 : 30} />
          {isNin && f.docNumber && !ninOk && <p className="-mt-2 text-xs text-danger">NIN must be 11 digits</p>}
          {uploads.map((u) => <Upload key={u.id} {...u} file={files[u.id]} onFile={(file) => pickFile(u.id, file)} />)}
        </Section>
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          I agree to check my background
        </label>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <button disabled={!ready || busy} className="w-full rounded-lg bg-brand py-3 text-sm font-semibold text-white disabled:bg-[#e6d6bf]">{busy ? "Submitting…" : "Submit Application"}</button>
      </form>
    </Card>
  );
};

export default KycDocuments;
