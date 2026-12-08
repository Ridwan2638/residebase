import {
  LayoutGrid, Scale, BellRing, IdCard, ShieldCheck, ScanEye, FileSignature,
  HandCoins, Users, Package, TrendingUp, Gavel,
} from "lucide-react";

export const navSections = [
  { title: "Properties", items: [
    { label: "Saved Properties", to: "/saved", icon: LayoutGrid },
    { label: "Compare Property", to: "/compare", icon: Scale },
    { label: "Listing Alerts", to: "/alerts", icon: BellRing },
  ] },
  { title: "Documentation", items: [
    { label: "Title and Legal Doc", to: "/legal-docs", icon: IdCard },
    { label: "Area Safety", to: "/area-safety", icon: ShieldCheck },
    { label: "Inspection & Tour", to: "/tours", icon: ScanEye },
  ] },
  { title: "Transactions", items: [
    { label: "Digital Offer", to: "/offers", icon: FileSignature },
    { label: "Escrow & Payment", to: "/escrow", icon: HandCoins },
    { label: "Co Ownership", to: "/co-ownership", icon: Users },
    { label: "Digital Package", to: "/package", icon: Package },
    { label: "Capital Growth", to: "/growth", icon: TrendingUp },
    { label: "Legal Advice", to: "/legal-advice", icon: Gavel },
  ] },
];

export const stats = [
  { label: "Listing Available", value: "1278", note: "Lagos, Abuja, Ibadan", positive: true },
  { label: "Favorites", value: "5", note: "3 with new activity", positive: true },
  { label: "New Alert Matches", value: "2", note: "Since last login", positive: true },
  { label: "Property avg appreciation", value: "+12%", note: "5 year CAGR", positive: false },
];

export const savedProperties = Array.from({ length: 4 }, (_, i) => ({
  id: i + 1,
  title: "2 Storey Building",
  location: "Aguda Surulere, Lagos",
  image: null,
}));

export const comparison = [
  { id: 1, property: "Aguda Surulere", price: "₦1,656,000", title: "C of O", age: 4, flood: "Low", crime: "Low" },
  { id: 2, property: "Aguda Surulere", price: "₦1,656,000", title: "C of O", age: 4, flood: "Low", crime: "Low" },
  { id: 3, property: "Ikoyi, Lagos", price: "₦1,656,000", title: "C of O", age: 4, flood: "Low", crime: "Low" },
];




export const verifiedDocs = ["Certificate of Occupancy", "Survey Plan", "Governor's Consent", "Building Plan"]
  .map((name) => ({ name, issuer: "Lagos state. 2008" }));

export const drawings = [
  { title: "Architectural Drawing", note: "Approved by Lagos Ministry of Physical Planning" },
  { title: "Survey Plan 3D", note: "NIS- stamped, Boundary Market Confirmed" },
  { title: "Structural Working Drawing", note: "COREN approved. Foundation spec included" },
  { title: "Approved Building Plan", note: "Max occupancy certified" },
  { title: "Services Layout", note: "Electrical, drainage plans- Lagos LASIMRA certified." },
  { title: "Architectural Drawing", note: "Approved by Lagos Ministry of Physical Planning" },
].map((d, id) => ({ ...d, id, status: "Available" }));

export const safety = {
  area: "Ikoyi Lagos",
  tiles: [
    { label: "Overall Crime", level: "Low" },
    { label: "Flood Risk", level: "Low" },
    { label: "Infrastructure", level: "Grade A" },
  ],
  crimes: [
    { label: "Theft", level: "Low", pct: 25 },
    { label: "Assault", level: "Low", pct: 14 },
    { label: "Vehicle Crime", level: "Low", pct: 14 },
    { label: "Fraud", level: "Low", pct: 14 },
  ],
  flood: {
    level: "Low Risk",
    summary: "Ikoyi is above Lagos sea level well drained estate roads.",
    points: [
      { text: "No flood event in 10 years", ok: true },
      { text: "Estate drainage infrastructure. Grade A", ok: true },
      { text: "Costal proximity, insure property", ok: false },
    ],
  },
  landmarks: ["Ikeja City Mall", "Lagos Island General Hospital", "Corona Secondary School", "Zenith Bank HQ"]
    .map((name) => ({ name, km: "8.2", drive: "15" })),
};

export const inspectionScope = [
  { id: "structural", label: "Structural Assessment", note: "Foundation, Column, Beams, Walls", price: 15000 },
  { id: "electrical", label: "Electrical System", note: "Wiring, Sockets, Earthing, Distribution Box", price: 15000 },
  { id: "plumbing", label: "Plumbing and Water", note: "Pipes, Drainage, Water pressure, Tanks", price: 15000 },
];

export const inspectors = Array.from({ length: 2 }, (_, id) => ({
  id, name: "Engineer Babatunde Ojo", cert: "COREN certified", fee: "₦90,000", rating: 4.9, reviews: 123,
}));

export const tourRooms = ["Sitting Room", "Bedroom", "Kitchen", "Bathroom", "Balcony"];

export const offerTips = ["Price dropped twice\n₦150M - ₦135M", "4 competing offers"];

export const escrow = {
  balance: 17500000,
  conditions: [
    { label: "10% Deposit", status: "Complete" },
    { label: "Title Verification", status: "In progress" },
    { label: "Building Inspection", status: "Not Started" },
    { label: "Balance Payment", status: "Not Started" },
    { label: "Title Deed Transfer", status: "Not Started" },
  ],
  tracker: [
    { label: "Deposit received in Escrow", date: "May 12, 2026", state: "done" },
    { label: "Land registry verification completed", date: "May 12, 2026", state: "done" },
    { label: "Title documents under review by solicitor", date: "Estimated May 15 2026", state: "current" },
    { label: "Physical inspection of property", state: "todo" },
    { label: "Title clean, cleared for purchase", state: "todo" },
  ],
  breakdown: [
    { label: "Deposit (10%)", amount: 17500000 },
    { label: "Balance (90%)", amount: 171500000 },
    { label: "Legal Fees", amount: 1500000 },
  ],
  protections: [
    "Your money is not released to the seller, until all conditions are met",
    "Full refund if seller cannot meet condition",
    "Reside is a neutral third party - no conflict of interest",
    "CBN regulated escrow provider.",
  ],
};

export const coOwnership = {
  total: 171500000,
  members: [
    { name: "Ngozi Okoro (You)", paid: "₦17,500,000", share: 25, color: "#0a9a1f" },
    { name: "Emeka Obi", paid: "₦17,500,000", share: 25, color: "#0b6fb8" },
    { name: "Bello Taiwo", paid: "₦17,500,000", share: 25, color: "#e3000f" },
    { name: "Adefarati Grace", paid: "₦17,500,000", share: 25, color: "#e500b8" },
  ],
  agreement: {
    structure: "Equal shares (25% each)",
    exit: "Buyout (any member can buy others out)",
    management: "Resides manage rental income",
  },
};

export const closingPackage = [
  { name: "Certificate of Occupancy- Original", meta: "Title- deed" },
  { name: "Sales Agreement-", meta: "Legal Contract" },
  { name: "Registered Survey Plan", meta: "Survey" },
  { name: "Structural Integrity Report", meta: "Inspection" },
  { name: "Payment Receipt", meta: "Finance" },
  { name: "Government Consent Transfer", meta: "Legal" },
].map((d, id) => ({ ...d, id, date: "May 12 2026" }));

export const growth = {
  cagr: 12.4,
  fiveYearCagr: 20,
  values: [{ year: 2021, index: 100 }, { year: 2022, index: 125 }, { year: 2023, index: 150 }, { year: 2024, index: 175 }, { year: 2025, index: 210 }],
};

export const legalChat = [
  { id: 1, from: "advisor", text: "Hello Victor, i am the your building manager, let me know if you need anything." },
  { id: 2, from: "me", text: "Hello Okolo, I am fine thank you for checking up on me. How do i sort my electricity bills?" },
  { id: 3, from: "advisor", text: "Hello Victor, i am the your building manager, let me know if you need anything." },
];

export const commonQuestions = [
  "What is the difference between Cof O and Excision?",
  "Can a seller transfer without governor's consent?",
  "How long does verification take?",
  "What is family land and hwo risky is it?",
  "Can foreigners own land in Nigeria?",
];
