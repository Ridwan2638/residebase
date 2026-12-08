import { NavLink } from "react-router";
import { LayoutGrid, Building2, Users, FileText, Banknote, CalendarClock, ClipboardCheck, Megaphone, Settings } from "lucide-react";
import { useApi } from "../lib/tenant";
import RoleShell from "./RoleShell";

const groups = [
  { title: "MAIN", items: [
    { label: "Overview", to: "/landlord", icon: LayoutGrid, end: true },
    { label: "My properties", to: "/landlord/properties", icon: Building2 },
    { label: "Tenants", to: "/landlord/tenants", icon: Users },
    { label: "Applications", to: "/landlord/applications", icon: FileText },
  ] },
  { title: "FINANCE", items: [
    { label: "Cash Flow", to: "/landlord/cash-flow", icon: Banknote },
    { label: "Lease Expiry", to: "/landlord/lease-expiry", icon: CalendarClock },
  ] },
  { title: "TOOLS", items: [
    { label: "Inspections", to: "/landlord/inspections", icon: ClipboardCheck },
    { label: "Announcements", to: "/landlord/announcements", icon: Megaphone },
    { label: "Settings", to: "/landlord/settings", icon: Settings },
  ] },
];

const PropertyList = () => {
  const mine = useApi("/properties/mine?limit=50").data ?? [];
  if (!mine.length) return null;
  return (
    <div>
      <p className="mb-1 px-3 text-[10px] font-semibold tracking-widest opacity-60">PROPERTIES</p>
      {mine.map((p) => (
        <NavLink key={p.id} to={`/landlord/properties?focus=${p.id}`} className="flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs opacity-80 hover:bg-white/5">
          <span className="truncate">{p.title}</span><span className="shrink-0 opacity-70">{p.totalUnits}u</span>
        </NavLink>
      ))}
    </div>
  );
};

const LandlordLayout = () => <RoleShell theme="theme-landlord" groups={groups} messagesTo="/landlord/messages" switchTo="/seller" switchLabel="Switch to Seller app" sidebarExtra={<PropertyList />} />;

export default LandlordLayout;
