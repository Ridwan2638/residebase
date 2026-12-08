import { LayoutGrid, Tag, FileText, Banknote, Users, BarChart3, CalendarDays, MessageSquare, FolderOpen, BadgeCheck, Settings } from "lucide-react";
import RoleShell from "./RoleShell";

const groups = [
  { title: "OVERVIEW", items: [
    { label: "Dashboard", to: "/agent", icon: LayoutGrid, end: true },
    { label: "My Listings", to: "/agent/listings", icon: Tag },
    { label: "Applications", to: "/agent/applications", icon: FileText },
  ] },
  { title: "BUSINESS", items: [
    { label: "Commissions", to: "/agent/commissions", icon: Banknote },
    { label: "Landlord & Tenants", to: "/agent/clients", icon: Users },
    { label: "Listing Analytics", to: "/agent/analytics", icon: BarChart3 },
  ] },
  { title: "OPERATIONS", items: [
    { label: "Appointments", to: "/agent/appointments", icon: CalendarDays },
    { label: "Messages", to: "/agent/messages", icon: MessageSquare },
    { label: "Documents", to: "/agent/documents", icon: FolderOpen },
    { label: "Profile & License", to: "/agent/profile", icon: BadgeCheck },
  ] },
  { title: "OTHERS", items: [{ label: "Settings", to: "/agent/settings", icon: Settings }] },
];

const AgentLayout = () => <RoleShell theme="theme-agent" groups={groups} messagesTo="/agent/messages" switchTo="/saved" switchLabel="Switch to Buyer app" />;

export default AgentLayout;
