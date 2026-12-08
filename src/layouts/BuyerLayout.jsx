import { useState } from "react";
import { NavLink, Outlet, Link } from "react-router";
import { Menu, Headphones, Bell, LogOut } from "lucide-react";
import { useAuth } from "../lib/auth";
import { navSections } from "../data/buyer";

const BuyerLayout = () => {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const [greeting] = useState(() => {
    const now = new Date();
    const h = now.getHours();
    const hello = h < 12 ? "Good Morning" : h < 18 ? "Good Afternoon" : "Good Evening";
    return { hello, subtitle: now.toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) };
  });


  return (
    <div className="flex min-h-screen bg-surface font-inter">
      {open && <div className="fixed inset-0 z-20 bg-black/40 desktop:hidden" onClick={() => setOpen(false)} />}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 overflow-y-auto bg-brand p-6 text-brand-ink transition-transform desktop:static desktop:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <p className="mb-8 text-2xl font-extrabold tracking-wide text-white">RESIDE</p>
        {navSections.map((s) => (
          <nav key={s.title} className="mb-6">
            <p className="mb-2 text-xs uppercase opacity-70">{s.title}</p>
            {s.items.map(({ label, to, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setOpen(false)}
                className={({ isActive }) => `flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm ${isActive ? "bg-white/10 font-semibold text-white" : "opacity-80 hover:bg-white/5"}`}
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </nav>
        ))}
        <Link to="/tenant" className="mt-4 block text-xs underline opacity-70">Switch to Tenant app</Link>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-start justify-between bg-brand px-4 pb-6 pt-4 text-white desktop:items-center desktop:bg-white desktop:p-3 desktop:text-black">
          <div>
            <button aria-label="Open menu" onClick={() => setOpen(true)} className="mb-4 grid size-9 place-items-center rounded-full border border-white/30 desktop:hidden"><Menu size={18} /></button>
            {greeting && (
              <div className="desktop:hidden">
                <p className="text-lg font-semibold">{greeting.hello}{user?.firstName ? `, ${user.firstName}` : ""}</p>
                <p className="text-xs opacity-80">{greeting.subtitle}</p>
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <button aria-label="Messages" className="size-9 rounded-full border border-white/30 desktop:border-0 grid place-items-center desktop:bg-neutral-100"><Headphones size={16} /></button>
            <button aria-label="Notifications" className="size-9 rounded-full border border-white/30 desktop:border-0 grid place-items-center desktop:bg-neutral-100"><Bell size={16} /></button>
            <button aria-label="Log out" onClick={logout} className="grid size-9 place-items-center rounded-full border border-white/30 desktop:border-0 desktop:bg-neutral-100"><LogOut size={16} /></button>
          </div>
        </header>
        <main className="flex-1 space-y-4 p-4"><Outlet /></main>
      </div>
    </div>
  );
};

export default BuyerLayout;
