import { useRef, useState } from "react";
import { Check, Circle, UploadCloud } from "lucide-react";
import { api } from "../../lib/api";
import { useMyListings, uploadMedia as upload } from "../../lib/seller";

const CHECKLIST = [
  ["Certificate of Occupancy", "Original + certified copy.", true], ["Survey Plan Stamped", "Latest registered survey", true], ["Structural Integrity Report", "From COREN registered engineer", false],
  ["Tax Clearance Certificate", "Last 3 years from FIRS", true], ["Property Floor Plan with Measurement", "For buyers reference", false], ["Building Plan Approval", "From local government", true],
  ["Sales Agreement Template", "Reviewed by solicitor", false], ["Utility Receipt ( Electricity etc)", "Last 6 months", true],
];

const Documents = () => {
  const mine = useMyListings();
  const listings = (mine.data ?? []).filter((l) => l.status !== "withdrawn");
  const [pick, setPick] = useState("");
  const l = listings.find((x) => x.id === pick) ?? listings[0];
  const [type, setType] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);
  const docs = l?.legalDocuments ?? [];
  const has = (t) => docs.some((d) => d.type === t && d.url);
  const required = CHECKLIST.filter((c) => c[2]);
  const done = required.filter((c) => has(c[0])).length;

  const send = async (file) => {
    const t = type || CHECKLIST[0][0];
    setMsg(""); setBusy(true);
    try {
      const u = await upload(file);
      const next = [...docs.filter((d) => d.type !== t), { type: t, url: u.url, key: u.key }];
      await api(`/sale-listings/${l.id}`, { method: "PUT", body: { legalDocuments: next } });
      await mine.reload();
    } catch (e) { setMsg(e.message); } finally { setBusy(false); }
  };

  if (!mine.data) return <p className="text-sm text-neutral-500">{mine.error || "Loading…"}</p>;
  if (!l) return <p className="rounded-xl bg-white p-6 text-sm text-neutral-500">Create a listing first.</p>;
  return (
    <div className="space-y-4">
      <div><h1 className="text-base font-medium">Documents and Verification</h1><p className="text-xs text-neutral-500">Upload ownership documents and disclosures.</p></div>
      <select aria-label="Listing" value={l.id} onChange={(e) => setPick(e.target.value)} className="rounded-md border border-neutral-200 bg-white px-2 py-1.5 text-xs">{listings.map((x) => <option key={x.id} value={x.id}>{x.property?.title}</option>)}</select>
      <div className="grid items-start gap-4 desktop:grid-cols-[1.6fr_1fr]">
        <section className="rounded-xl bg-white p-5"><h2 className="mb-1 text-sm font-medium">Sellers Document Checklist</h2><p className="mb-3 text-xs text-neutral-500">{done} of {required.length} required documents uploaded</p>
          <ul className="divide-y divide-neutral-100">{CHECKLIST.map(([t, note, req]) => <li key={t} className="flex items-start gap-3 py-2.5 text-xs"><span className={has(t) ? "text-green-700" : "text-neutral-300"}>{has(t) ? <Check size={14} /> : <Circle size={14} />}</span><div className="flex-1"><p className={has(t) ? "text-neutral-400 line-through" : ""}>{t}{req && <span className="ml-1 text-red-600 no-underline">•Required</span>}</p><p className="text-neutral-500">{note}</p></div>{has(t) && <a href={docs.find((d) => d.type === t).url} target="_blank" rel="noreferrer" className="text-brand underline">View</a>}</li>)}</ul></section>
        <section className="rounded-xl bg-white p-5"><h2 className="mb-3 text-sm font-medium">Upload Ownership Document</h2>
          <label className="block text-xs">Document Type<select value={type || CHECKLIST[0][0]} onChange={(e) => setType(e.target.value)} className="mt-1 block w-full rounded-lg border border-neutral-200 bg-cream px-3 py-2.5 text-sm">{CHECKLIST.map(([t]) => <option key={t}>{t}</option>)}</select></label>
          <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className="mt-3 grid w-full place-items-center gap-1 rounded-lg border border-dashed border-neutral-300 py-8 text-[11px] text-neutral-500"><UploadCloud size={18} />Upload PDF JPEG or PNG</button>
          <input ref={fileRef} type="file" accept=".pdf,image/*" className="hidden" onChange={(e) => { if (e.target.files?.[0]) send(e.target.files[0]); e.target.value = ""; }} />
          {msg && <p role="alert" className="mt-2 text-sm text-danger">{msg}</p>}<p className="mt-3 text-[11px] text-neutral-500">Admin verification status isn't tracked yet, uploaded documents are listed as uploaded only.</p></section>
      </div>
    </div>
  );
};

export default Documents;
