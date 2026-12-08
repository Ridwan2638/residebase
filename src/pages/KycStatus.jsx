import { useEffect, useState } from "react";
import { CircleCheck, Circle, CircleX, Gift } from "lucide-react";
import { Card } from "../components/ui";
import { useAuth } from "../lib/auth";
import { getKycStatus } from "../lib/kyc";

const fmt = (d) => d && new Date(d).toLocaleString("en-NG", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });

const KycStatus = () => {
  const { user } = useAuth();
  const role = user?.role ?? "tenant";
  const [app, setApp] = useState(undefined); // undefined = loading, null = none
  const [error, setError] = useState("");

  useEffect(() => {
    getKycStatus()
      .then((apps) => setApp(apps.find((a) => a.role === role) ?? null))
      .catch((e) => { setError(e.message); setApp(null); });
  }, [role]);

  if (app === undefined) return <Card><p className="py-6 text-center text-sm text-neutral-500">Loading…</p></Card>;
  if (!app) return <Card><p role="alert" className="py-6 text-center text-sm text-neutral-500">{error || "No KYC application found."}</p></Card>;

  const approved = app.status === "approved";
  const rejected = app.status === "rejected";
  const reviewing = app.status === "under_review" || approved || rejected;
  const steps = [
    { title: "Application Received", note: "Your application and document were submitted successfully", state: "done", date: app.submittedAt },
    { title: "Identity Verification", note: approved ? "Your identity has been verified" : "We are verifying your identity", state: approved ? "done" : rejected ? "failed" : reviewing ? "active" : "todo", date: approved ? app.reviewedAt : null },
    { title: "Employment/ Income Check", note: approved ? "Your employment details have been confirmed" : "We will confirm your employment details", state: approved ? "done" : rejected ? "failed" : "todo", date: approved ? app.reviewedAt : null },
  ];
  const icon = { done: <CircleCheck size={16} />, active: <Circle size={16} />, todo: <Circle size={16} />, failed: <CircleX size={16} /> };
  const color = { done: "text-green-800", active: "text-gold-dark", todo: "text-neutral-400", failed: "text-danger" };

  return (
    <Card>
      <h2 className="mb-4 border-b border-neutral-200 pb-3 text-xs uppercase text-neutral-500">Background Check</h2>
      {!approved && !rejected && (
        <div className="mb-4 rounded-lg bg-cream p-3 text-xs text-gold-dark">
          <p className="flex items-center gap-2 font-semibold"><Gift size={14} />Estimated: 24-48 hours</p>
          <p className="ml-6">You'll receive an SMS and email once you have been approved</p>
        </div>
      )}
      {rejected && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-xs text-danger">{app.rejectionReason || "Your application was not approved."}</p>}
      {app.status === "info_requested" && <p className="mb-4 rounded-lg bg-cream p-3 text-xs text-gold-dark">{app.rejectionReason || "More information is needed."}</p>}
      <ol className="space-y-4">
        {steps.map((s) => (
          <li key={s.title} className={`flex gap-3 ${color[s.state]}`}>
            <span className="mt-0.5 shrink-0">{icon[s.state]}</span>
            <div className="text-xs">
              <p className="font-medium">{s.title}</p>
              <p className="text-[11px] opacity-80">{s.note}</p>
              {s.date && <p className="text-[11px]">Completed {fmt(s.date)}</p>}
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
};

export default KycStatus;
