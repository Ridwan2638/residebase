import { X } from "lucide-react";
import { naira, fmtDate } from "../../lib/tenant";
import { fullName } from "../../lib/people";

const LeaseModal = ({ lease, onClose }) => (
  <div className="fixed inset-0 z-40 grid place-items-center bg-black/40 p-4" role="dialog" aria-label="Lease details">
    <div className="w-full max-w-md rounded-xl bg-white p-6 text-xs">
      <div className="mb-4 flex items-center justify-between"><h2 className="text-base font-semibold">Lease</h2><button type="button" aria-label="Close" onClick={onClose}><X size={16} /></button></div>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
        {[["Tenant", fullName(lease.tenant)], ["Unit", `${lease.unit?.unitName ?? ""}, ${lease.property?.title ?? ""}`], ["Start date", fmtDate(lease.startDate)], ["End date", fmtDate(lease.endDate)], ["Monthly rent", naira(lease.monthlyRent)], ["Annual rent", naira(Number(lease.monthlyRent) * 12)], ["Agreement fee", naira(lease.agreementFee)], ["Caution fee", naira(lease.cautionFee)], ["Status", lease.status]].map(([k, v]) => <div key={k}><dt className="text-neutral-500">{k}</dt><dd className="font-medium capitalize">{v}</dd></div>)}
      </dl>
    </div>
  </div>
);

export default LeaseModal;
