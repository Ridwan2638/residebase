import { LayoutGrid, Tag, Handshake, Route, Calculator, Wallet, Images, FileText, Video, Archive } from "lucide-react";
import RoleShell from "./RoleShell";

const groups = [
  { title: "MAIN", items: [
    { label: "Overview", to: "/seller", icon: LayoutGrid, end: true },
    { label: "My Listings", to: "/seller/listings", icon: Tag },
    { label: "Offers", to: "/seller/offers", icon: Handshake },
    { label: "Closing Tracker", to: "/seller/closing", icon: Route },
  ] },
  { title: "FINANCE", items: [
    { label: "Market Value", to: "/seller/market-value", icon: Calculator },
    { label: "Net Proceeds", to: "/seller/net-proceeds", icon: Wallet },
  ] },
  { title: "OTHERS", items: [
    { label: "Media & Photo", to: "/seller/media", icon: Images },
    { label: "Documents", to: "/seller/documents", icon: FileText },
    { label: "Virtual Tour", to: "/seller/tour", icon: Video },
  ] },
  { title: "PROPERTIES", items: [
    { label: "Sold Properties", to: "/seller/sold", icon: Archive },
  ] },
];

const SellerLayout = () => <RoleShell theme="theme-seller" groups={groups} messagesTo="/seller/messages" switchTo="/landlord" switchLabel="Switch to Landlord app" />;

export default SellerLayout;
