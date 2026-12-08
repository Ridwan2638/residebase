import { Outlet, useLocation } from "react-router";
import { Bell, House, Key } from "lucide-react";

const steps = [
  { path: "/kyc", label: "Personal Information" },
  { path: "/kyc/documents", label: "Kyc" },
  { path: "/kyc/status", label: "Approval" },
];

const KycLayout = () => {
  const { pathname } = useLocation();
  const current = Math.max(0, steps.findIndex((s) => s.path === pathname));

  return (
    <div className="min-h-screen bg-white font-inter">
      <header className="flex items-center justify-between bg-brand px-4 py-3 text-brand-ink desktop:px-6">
        <span className="text-lg font-extrabold tracking-wide text-white">RESIDE</span>
        <ol className="hidden items-center gap-6 text-xs tablet:flex">
          {steps.map((s, i) => (
            <li key={s.path} className={`flex items-center gap-2 ${i === current ? "text-white" : "opacity-60"}`}>
              <span className={`grid size-5 place-items-center rounded-full text-[11px] ${i === current ? "bg-white text-brand" : "bg-white/30"}`}>{i + 1}</span>
              {s.label}
            </li>
          ))}
        </ol>
        <div className="flex gap-2">
          <button aria-label="Notifications" className="grid size-7 place-items-center rounded-full bg-white text-brand"><Bell size={14} /></button>
          <span className="size-7 rounded-full bg-white" />
        </div>
      </header>

      <div className="min-h-[calc(100vh-3.25rem)] bg-surface p-4 desktop:bg-white desktop:p-6">
        <section className="mb-6 flex items-center gap-6 overflow-hidden rounded-xl bg-brand px-6 py-5 text-white">
          <div className="rounded-full border border-white/10 px-6 py-3">
            <p className="text-2xl font-semibold italic desktop:text-3xl">Step {current + 1}</p>
            <p className="text-[11px] opacity-80">of 3 steps</p>
          </div>
          <div className="hidden flex-1 items-center justify-around text-white/30 tablet:flex" aria-hidden="true">
            <House size={64} /><House size={56} /><Key size={64} />
          </div>
        </section>
        <div className="max-w-xl"><Outlet /></div>
      </div>
    </div>
  );
};

export default KycLayout;
