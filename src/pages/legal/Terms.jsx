import LegalLayout from "../../components/LegalLayout";
import { supportEmail } from "../../lib/seo";

// DRAFT: have a Nigerian lawyer review before launch, especially the escrow, fees and liability sections.
const sections = [
  ["Agreeing to these terms", [
    "By creating an account or using Residebase you agree to these terms and to our Privacy Policy. If you do not agree, please do not use the platform.",
  ]],
  ["Who can use Residebase", [
    "You must be at least 18 and able to enter into a binding contract. You are responsible for the accuracy of the information you give us and for keeping it up to date.",
    "Some features, including making offers, paying into escrow and listing property, require you to complete identity verification (KYC). We may refuse, limit or remove access if verification fails or we cannot confirm who you are.",
  ]],
  ["Your account", [
    "Keep your password confidential and tell us immediately if you think someone else has used your account. You are responsible for activity under your account unless you have told us it was compromised.",
  ]],
  ["What Residebase is, and is not", [
    "Residebase is a technology platform that connects buyers, tenants, landlords, sellers and agents and provides tools for listings, offers, escrow, documents, payments and messaging.",
    "Unless a specific agreement says otherwise, we are not a party to the sale, rental or other agreements made between users, and we do not own, inspect or guarantee any property. Information shown on the platform, including area safety and capital growth figures, is for guidance only and is not a valuation, survey or professional advice. Always carry out your own checks before you commit money.",
  ]],
  ["Listings and content", [
    "If you list a property or upload content, you confirm that you have the right to do so and that what you provide, including photos, descriptions and legal documents, is accurate and not misleading.",
    "You keep ownership of your content, and you give us a licence to host, display and process it as needed to run the platform. We may remove content that breaks these terms or the law.",
  ]],
  ["Offers, escrow and payments", [
    "Offers made through the platform are intended as genuine expressions of intent. Where a payment is held in escrow, it is held against the conditions shown for that transaction and released as those conditions are met and the closing steps are completed.",
    "Payments are handled by third-party payment providers and you agree to their terms where they apply. Any fees will be shown to you before you pay. Escrow does not replace your own due diligence, and release of funds does not mean we have verified a property's title.",
  ]],
  ["Acceptable use", [
    "You agree not to:",
    [
      "Provide false, misleading or fraudulent information or impersonate anyone.",
      "List property you do not own or have no authority to sell or let.",
      "Use the platform to launder money or break any law.",
      "Harass, threaten or abuse other users, advisors or our staff.",
      "Attempt to access accounts, data or systems you are not authorised to use, or disrupt the platform.",
      "Scrape, copy or resell platform data without our written permission.",
    ],
  ]],
  ["Legal and professional services", [
    "Where the platform lets you message a legal advisor or book a surveyor or inspector, those professionals are responsible for their own advice and services. Nothing else on Residebase is legal, financial or tax advice.",
  ]],
  ["Suspension and ending your account", [
    "You can stop using Residebase and delete your account at any time from Settings, but any open transaction must be completed or cancelled first. We may suspend or close accounts that break these terms, create risk for other users or where the law requires it.",
  ]],
  ["Disclaimers and liability", [
    "We work hard to keep Residebase available and accurate, but the platform is provided as it is, without promises that it will always be uninterrupted or error free.",
    "To the extent the law allows, we are not liable for losses caused by the acts of other users, inaccurate listings, disputes between users, or events outside our reasonable control. Our total liability to you for any claim relating to the platform is limited to the fees you have paid us in the twelve months before the claim. Nothing in these terms limits liability that cannot be limited by law.",
  ]],
  ["Changes to the service or terms", [
    "We may update the platform and these terms. If we make a change that matters, we will update the date above and tell you in the app or by email. Continuing to use Residebase after a change means you accept it.",
  ]],
  ["Governing law", [
    "These terms are governed by the laws of the Federal Republic of Nigeria, and the courts of Nigeria have jurisdiction over any dispute, unless the law gives you the right to bring a claim elsewhere.",
  ]],
  ["Contact", [
    `Questions about these terms? Email us at ${supportEmail}.`,
  ]],
];

const Terms = () => (
  <LegalLayout
    title="Terms of service"
    path="/terms"
    updated="20 December 2026"
    description="The terms that apply when you use Residebase to buy, rent, sell or manage property."
    intro="These terms set out the rules for using Residebase. Please read them before you create an account, make an offer or move money."
    sections={sections}
  />
);

export default Terms;
