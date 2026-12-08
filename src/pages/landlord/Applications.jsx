import { useState } from "react";
import { Link } from "react-router";
import { X, FileText } from "lucide-react";
import { api } from "../../lib/api";
import { useApi, naira, fmtDate } from "../../lib/tenant";
import { fullName, INCOME } from "../../lib/people";
import { Avatar } from "./shared";

const DOC = { gov_id: "Government ID", income_proof: "Proof of income", headshot: "Photo", employer_info: "Employer info", consent: "Consent" };
const STATUS = { submitted: ["Pending", "text-amber-600"], under_review: ["In review", "text-amber-600"], approved: ["Approved", "text-green-700"], rejected: ["Rejected", "text-red-600"], draft: ["Draft", "text-neutral-500"], withdrawn: ["Withdrawn", "text-neutral-500"] };

const Applications = () => {
  const apps = useApi("/applications?limit=100");
  const [prop, setProp] = useState("");
  const [open, setOpen] = useState(null);
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const list = (apps.data ?? []).filter((a) => a.status !== "draft" && a.status !== "withdrawn");
  const props = [...new Map(list.map((a) => [a.propertyId, a.property?.title])).entries()];
  const shown = list.filter((a) => !prop || a.propertyId === prop);
  const count = (s) => list.filter((a) => (Array.isArray(s) ? s : [s]).includes(a.status)).length;

  const decide = async (a, status, rejectionReason) => {
    setError("");
    setBusy(true);
    try {
      await api(`/applications/${a.id}/status`, { method: "PATCH", body: { status, ...(rejectionReason && { rejectionReason }) } });
      setOpen(null); setRejecting(null);
      await apps.reload();
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {[["Pending Review", count(["submitted", "under_review"])], ["Approved", count("approved")], ["Rejected", count("rejected")]].map(([l, v]) => <div key={l} className="rounded-xl bg-white p-4"><p className="text-xs text-neutral-500">{l}</p><p className="mt-2 text-2xl font-semibold">{v}</p></div>)}
      </div>
      <div className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-3 text-xs">
        <label>Property <select value={prop} onChange={(e) => setProp(e.target.value)} className="ml-2 rounded-md border border-neutral-200 bg-surface px-2 py-1"><option value="">All properties</option>{props.map(([id, t]) => <option key={id} value={id}>{t}</option>)}</select></label>
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      {apps.data === null ? <p className="text-sm text-neutral-500">{apps.error || "Loading…"}</p> : shown.length === 0 ? <p className="rounded-xl bg-white p-6 text-sm text-neutral-500">No applications yet.</p> : (
        <ul className="space-y-4">{shown.map((a) => {
          const [label, color] = STATUS[a.status] ?? [a.status, ""];
          const pending = ["submitted", "under_review"].includes(a.status);
          return (
            <li key={a.id} className="rounded-xl bg-white p-5">
              <div className="flex flex-wrap items-start gap-4">
                <Avatar name={a.tenant?.firstName} />
                <div className="min-w-0 flex-1 text-xs">
                  <p className="text-sm font-medium">{fullName(a.tenant)} <span className={`ml-1 text-xs ${color}`}>• {label}</span></p>
                  <p className="text-neutral-500">Applied to {a.unit?.unitName}, {a.property?.title}{a.unit ? ` · ${naira(Number(a.unit.rentAmount) * 12)}/year` : ""}</p>
                  <p className="mt-1 text-neutral-600">Employment: {a.employment ? `${a.employment.jobTitle} at ${a.employment.employerName}` : "Not provided"}{a.employment?.incomeRange ? ` · income ${INCOME[a.employment.incomeRange]} / month` : ""}</p>
                  <p className="mt-1 text-neutral-500">Move-in {a.moveInDate ? fmtDate(a.moveInDate) : "—"} · {a.leaseDurationMonths ?? "—"} months · {a.documents?.length ?? 0} documents uploaded</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <button type="button" onClick={() => setOpen(a)} className="rounded-md border border-neutral-300 px-3 py-1.5">Review Application</button>
                <Link to={`/landlord/messages?to=${a.tenantId}`} className="rounded-md border border-neutral-300 px-3 py-1.5">Request Additional Information</Link>
                {pending && <button type="button" disabled={busy} onClick={() => { setReason(""); setRejecting(a); }} className="rounded-md border border-red-300 px-3 py-1.5 text-red-600">Reject Application</button>}
                {pending && <button type="button" disabled={busy} onClick={() => decide(a, "approved")} className="rounded-md bg-brand px-3 py-1.5 font-medium text-white">Approve & Create Lease</button>}
              </div>
            </li>
          );
        })}</ul>
      )}

      {rejecting && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" role="dialog" aria-label="Reject application">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 text-xs">
            <h2 className="mb-1 text-base font-semibold">Reject application</h2><p className="mb-3 text-neutral-500">{fullName(rejecting.tenant)} will see this reason.</p>
            <textarea aria-label="Reason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} className="w-full resize-none rounded-lg border border-neutral-200 bg-surface p-2 text-sm outline-none focus:border-brand" />
            <div className="mt-3 flex justify-end gap-2"><button type="button" onClick={() => setRejecting(null)} className="rounded-md border border-neutral-300 px-3 py-1.5">Cancel</button>
              <button type="button" disabled={busy} onClick={() => decide(rejecting, "rejected", reason.trim() || undefined)} className="rounded-md bg-red-600 px-3 py-1.5 font-medium text-white">Reject</button></div>
          </div>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-black/40 p-4" role="dialog" aria-label="Application Details">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 text-xs">
            <div className="mb-4 flex items-center justify-between"><h2 className="text-base font-semibold">Application Details</h2><button type="button" aria-label="Close" onClick={() => setOpen(null)}><X size={16} /></button></div>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
              {[["Full Name", fullName(open.tenant)], ["Unit Applied", `${open.unit?.unitName ?? ""}, ${open.property?.title ?? ""}`], ["Email", open.tenant?.email], ["Phone", open.tenant?.phone ?? "—"], ["Employment", open.employment ? `${open.employment.jobTitle} at ${open.employment.employerName}` : "Not provided"], ["Monthly income", open.employment?.incomeRange ? INCOME[open.employment.incomeRange] : "Not provided"], ["Move-in date", open.moveInDate ? fmtDate(open.moveInDate) : "—"], ["Lease duration", `${open.leaseDurationMonths ?? "—"} months`]].map(([k, v]) => <div key={k}><dt className="text-neutral-500">{k}</dt><dd className="font-medium">{v}</dd></div>)}
            </dl>
            {open.reason && <p className="mt-3"><span className="text-neutral-500">Why this unit:</span> {open.reason}</p>}
            <h3 className="mb-2 mt-4 font-semibold">Uploaded documents</h3>
            <ul className="space-y-1.5">{(open.documents ?? []).map((d) => <li key={d.id}><a href={d.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-md border border-neutral-200 px-3 py-2 text-brand"><FileText size={12} />{DOC[d.type] ?? d.type}</a></li>)}{!open.documents?.length && <li className="text-neutral-500">None uploaded.</li>}</ul>
            <p className="mt-3 rounded-md bg-neutral-100 p-2 text-neutral-500">Credit score and background check results aren't available yet (no data source is connected).</p>
            {["submitted", "under_review"].includes(open.status) && (
              <div className="mt-4 flex justify-end gap-2">
                <button type="button" disabled={busy} onClick={() => { setReason(""); setRejecting(open); }} className="rounded-md border border-red-300 px-3 py-1.5 text-red-600">Reject Application</button>
                <button type="button" disabled={busy} onClick={() => decide(open, "approved")} className="rounded-md bg-brand px-3 py-1.5 font-medium text-white">Approve Application</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Applications;
