import { useState } from "react";
import { NavLink, Outlet, Link } from "react-router";
import { Menu, Headphones, Bell, LayoutGrid, CreditCard, FileText, Wrench, Users, Wallet, Settings, LogOut, MapPin } from "lucide-react";
import { useAuth } from "../lib/auth";

const items = [
  { label: "Dashboard", to: "/tenant", icon: LayoutGrid, end: true },
  { label: "Payments", to: "/tenant/payments", icon: CreditCard },
  { label: "Lease", to: "/tenant/lease", icon: FileText },
  { label: "Maintenance", to: "/tenant/maintenance", icon: Wrench },
  { label: "Community", to: "/tenant/community", icon: Users },
  { label: "Wallet", to: "/tenant/wallet", icon: Wallet },
  { label: "Settings", to: "/tenant/settings", icon: Settings },
];

const TenantLayout = () => {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const [greeting] = useState(() => {
    const now = new Date();
    const h = now.getHours();
    return { hello: h < 12 ? "Good Morning" : h < 18 ? "Good Afternoon" : "Good Evening", date: now.toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) };
  });

  return (
    <div className="theme-tenant flex min-h-screen bg-surface font-inter">
      {open && <div className="fixed inset-0 z-20 bg-black/40 desktop:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-30 flex w-56 flex-col overflow-y-auto bg-brand p-5 text-brand-ink transition-transform desktop:static desktop:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <p className="mb-8 flex items-center gap-1 text-xl font-extrabold tracking-wide text-white"><MapPin size={18} />RESIDE</p>
        <nav className="flex-1 space-y-1">
          {items.map(({ label, to, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)}
              className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${isActive ? "bg-white/10 font-semibold text-white" : "opacity-80 hover:bg-white/5"}`}>
              <Icon size={16} />{label}
            </NavLink>
          ))}
        </nav>
        <Link to="/browse" className="mt-6 block text-xs text-brand-ink/70 underline">Find a home</Link>
        <Link to="/saved" className="mt-2 block text-xs text-brand-ink/70 underline">Switch to Buyer app</Link>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-start justify-between bg-brand px-4 pb-6 pt-4 text-white desktop:items-center desktop:bg-white desktop:p-3 desktop:text-black">
          <div>
            <button aria-label="Open menu" onClick={() => setOpen(true)} className="mb-4 grid size-9 place-items-center rounded-full border border-white/30 desktop:hidden"><Menu size={18} /></button>
            <div className="desktop:hidden">
              <p className="text-lg font-semibold">{greeting.hello}{user?.firstName ? `, ${user.firstName}` : ""}</p>
              <p className="text-xs opacity-80">{greeting.date}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link to="/tenant/messages" aria-label="Messages" className="grid size-9 place-items-center rounded-full border border-white/30 desktop:border-0 desktop:bg-neutral-100"><Headphones size={16} /></Link>
            <button aria-label="Notifications" className="grid size-9 place-items-center rounded-full border border-white/30 desktop:border-0 desktop:bg-neutral-100"><Bell size={16} /></button>
            <button aria-label="Log out" onClick={logout} className="grid size-9 place-items-center rounded-full border border-white/30 desktop:border-0 desktop:bg-neutral-100"><LogOut size={16} /></button>
          </div>
        </header>
        <main className="flex-1 space-y-4 p-4"><Outlet /></main>
      </div>
    </div>
  );
};

export default TenantLayout;
