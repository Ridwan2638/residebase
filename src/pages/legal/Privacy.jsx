import LegalLayout from "../../components/LegalLayout";
import { supportEmail } from "../../lib/seo";

// DRAFT: written from what the app collects today. Have a Nigerian lawyer review it (NDPA 2023) before launch.
const sections = [
  ["Who we are", [
    "Residebase (\"we\", \"us\") runs a platform where buyers, tenants, landlords, sellers and agents list, find, rent, buy and manage property. We decide how and why your personal data is used, which makes us the data controller for the purposes of the Nigeria Data Protection Act 2023.",
    `You can reach us about anything in this policy at ${supportEmail}.`,
  ]],
  ["What we collect", [
    "We collect only what we need to run the service. Depending on how you use Residebase, that includes:",
    [
      "Account details: your name, email address, phone number, password (stored in hashed form) and role.",
      "Verification (KYC) details: your National Identification Number (NIN) where you provide one, a government ID, proof of income, a passport photograph, and employment details such as employer, job title and income range.",
      "Property and transaction records: properties you save, list or apply for, offers, escrow deposits and conditions, closing steps, rent payments, wallet activity, inspection bookings and co-ownership groups.",
      "Documents and media: files you upload, such as listing photos, title documents and agreements.",
      "Messages: conversations with landlords, agents, buyers, sellers and legal advisors on the platform.",
      "Technical data: your session tokens (kept in your browser's local storage), device and browser type, IP address and basic usage logs.",
    ],
  ]],
  ["How we use your data", [
    [
      "To create and secure your account and to verify your identity.",
      "To run the features you ask for: listings, offers, escrow, payments, inspections, messaging and alerts.",
      "To help other people on a transaction confirm who they are dealing with.",
      "To prevent fraud, enforce our terms and meet legal obligations.",
      "To send service messages, such as payment receipts, offer updates and listing alerts you set up.",
      "To fix problems and improve the platform.",
    ],
    "We do not sell your personal data.",
  ]],
  ["Our legal bases", [
    "We process your data because it is necessary to provide the service you signed up for (contract), because we have a legitimate interest in keeping the platform safe and working, because the law requires it (for example anti-fraud and record keeping), or because you gave consent, which you can withdraw at any time.",
  ]],
  ["Who we share it with", [
    "We share data only where needed:",
    [
      "Other users in a transaction, limited to what the deal needs, such as your name, verification status, offer details and messages.",
      "Service providers that help us run the platform, such as hosting, file storage, email and payment processors (for example Paystack).",
      "Legal advisors and surveyors you choose to engage through the platform.",
      "Authorities, courts or regulators where we are legally required to, or to protect rights, safety and property.",
    ],
    "Providers act on our instructions and are expected to protect your data.",
  ]],
  ["Cookies and local storage", [
    "We use your browser's local storage to keep you signed in and remember your session. We do not use advertising cookies. Clearing your browser storage, or logging out, removes this session data.",
  ]],
  ["How long we keep it", [
    "We keep your data while your account is active and for as long as needed afterwards to meet legal, tax, accounting and dispute-resolution requirements. Transaction and verification records may be kept longer than profile data for this reason. When data is no longer needed, we delete or anonymise it.",
  ]],
  ["Security", [
    "We use access controls, encrypted connections and hashed passwords to protect your data. No system is perfectly secure, so please use a strong, unique password and tell us straight away if you suspect your account has been accessed by someone else.",
  ]],
  ["Your rights", [
    "Under Nigerian data protection law you can ask us to:",
    [
      "Give you a copy of the personal data we hold about you.",
      "Correct data that is wrong or incomplete.",
      "Delete your data, where we no longer have a reason to keep it.",
      "Restrict or object to certain processing.",
      "Move your data to another service.",
      "Withdraw consent you have given.",
    ],
    `Email ${supportEmail} to exercise any of these. You can also delete your account from Settings. You have the right to complain to the Nigeria Data Protection Commission.`,
  ]],
  ["Children", [
    "Residebase is for people aged 18 and over. We do not knowingly collect data from children. If you believe a child has given us data, contact us and we will delete it.",
  ]],
  ["Transfers outside Nigeria", [
    "Some of our providers may store or process data outside Nigeria. Where that happens we take steps to make sure your data stays protected to the standard Nigerian law requires.",
  ]],
  ["Changes to this policy", [
    "If we change this policy in a way that matters, we will update the date above and, where appropriate, notify you in the app or by email.",
  ]],
];

const Privacy = () => (
  <LegalLayout
    title="Privacy policy"
    path="/privacy"
    updated="20 December 2026"
    description="How Residebase collects, uses, shares and protects your personal data, and the rights you have over it."
    intro="This policy explains what personal data Residebase collects, why we collect it, who we share it with and the choices you have. We have tried to keep it plain."
    sections={sections}
  />
);

export default Privacy;
