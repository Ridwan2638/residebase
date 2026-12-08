import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Card, Field } from "../components/ui";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { getKycStatus, startKyc } from "../lib/kyc";

const KycPersonal = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const role = user?.role ?? "tenant";
  const [f, setF] = useState({ first: user?.firstName ?? "", last: user?.lastName ?? "", phone: user?.phone ?? "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const ready = f.first.trim().length >= 2 && f.last.trim().length >= 2 && f.phone.trim();

  // Already submitted? Go straight to the approval step.
  useEffect(() => {
    getKycStatus()
      .then((apps) => { if (apps.some((a) => a.role === role && a.status !== "draft" && a.status !== "info_requested")) navigate("/kyc/status", { replace: true }); })
      .catch(() => {});
  }, [role, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    if (!ready) return;
    setError(""); setBusy(true);
    try {
      const { data } = await api("/users/me", { method: "PUT", body: { firstName: f.first.trim(), lastName: f.last.trim(), phone: f.phone.trim() } });
      updateUser({ firstName: data?.firstName ?? f.first.trim(), lastName: data?.lastName ?? f.last.trim(), phone: data?.phone ?? f.phone.trim() });
      await startKyc(role);
      navigate("/kyc/documents");
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <Card>
      <h2 className="text-sm font-semibold">Personal Information</h2>
      <p className="mb-4 border-b border-neutral-200 pb-3 text-xs text-neutral-500">Complete the personal information form</p>
      <form className="space-y-4" onSubmit={submit}>
        <div className="grid grid-cols-2 gap-3">
          <Field label="First Name" value={f.first} onChange={set("first")} autoComplete="given-name" />
          <Field label="Last Name" value={f.last} onChange={set("last")} autoComplete="family-name" />
        </div>
        <Field label="Email Address" type="email" value={user?.email ?? ""} readOnly className="opacity-70" />
        <Field label="Phone Number" type="tel" value={f.phone} onChange={set("phone")} placeholder="+2348012345678" autoComplete="tel" />
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <button disabled={!ready || busy} className="mt-2 w-full rounded-lg bg-brand py-3 text-sm font-semibold text-white disabled:bg-[#a89c80]">{busy ? "Saving…" : "Continue"}</button>
      </form>
    </Card>
  );
};

export default KycPersonal;
