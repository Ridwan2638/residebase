import { useState } from "react";
import { Link, Outlet, useNavigate } from "react-router";
import { MapPin, Search, LayoutGrid } from "lucide-react";
import { useAuth } from "../lib/auth";

const BrowseLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  return (
    <div className="theme-tenant min-h-screen bg-surface font-inter">
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-neutral-200 bg-white px-4 py-3">
        <Link to="/browse" className="flex items-center gap-1 text-lg font-extrabold text-brand"><MapPin size={16} />RESIDE</Link>
        <form className="relative mx-2 hidden max-w-sm flex-1 tablet:block" onSubmit={(e) => { e.preventDefault(); navigate(`/browse?q=${encodeURIComponent(q)}`); }}>
          <Search size={14} className="absolute left-3 top-3 text-neutral-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by location or apartment type" aria-label="Search" className="w-full rounded-full bg-surface py-2 pl-9 pr-3 text-xs outline-none" />
        </form>
        <div className="ml-auto flex items-center gap-3 text-xs">
          <Link to="/tenant" className="hidden items-center gap-1 text-brand tablet:flex"><LayoutGrid size={14} />My dashboard</Link>
          <button type="button" onClick={logout} className="grid size-8 place-items-center rounded-full bg-neutral-200 text-xs font-semibold" aria-label="Log out">{user?.firstName?.[0] ?? "?"}</button>
        </div>
      </header>
      <Outlet />
      <footer className="mt-10 bg-brand px-6 py-10 text-xs text-brand-ink">
        <p className="mb-2 flex items-center gap-1 text-lg font-extrabold text-white"><MapPin size={16} />RESIDE</p>
        <p className="max-w-sm">Nigeria's most trusted platform for finding, listing, and managing residential properties for landlords, tenants, and agents alike.</p>
      </footer>
    </div>
  );
};

export default BrowseLayout;
