# CLAUDE.md

Guidance for Claude Code when working in `residebase-frontend/`. The API lives in the sibling `../residebase-server/` (Express + TypeORM, Swagger at `http://localhost:8080/api-docs`).

## Commands (pnpm)

- `pnpm dev` — Vite dev server
- `pnpm build` — production build
- `pnpm lint` — oxlint (config: `.oxlintrc.json`)

## Stack

React 19 (JSX, no TypeScript), Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`, no tailwind.config — tokens live in `@theme` in `src/index.css`), React Compiler via babel preset (avoid manual `useMemo`/`useCallback`).

## Conventions

- **Breakpoints are custom** (defaults removed): base = mobile, `tablet:` ≥768px, `desktop:` ≥1024px. Do not use `sm:`/`md:`/`lg:`.
- Design tokens are Tailwind theme colors (`bg-brand`, `text-brand-ink`, etc.) defined in `src/index.css`. Use them rather than hex literals.
- Font: Inter (loaded in `index.html`), use `font-inter`.
- Layout: `src/components/` for reusable pieces, `src/pages/` for screens, `src/layouts/` for shells.
- Routing: `react-router` (v7, import from `"react-router"`). Routes are generated in `src/App.jsx` from `navSections` in `src/data/buyer.js`; add a page by creating it in `src/pages/` and registering it in the `built` map in `App.jsx` (unbuilt routes render `ComingSoon`). `BuyerLayout` is the shared shell (renders `<Outlet />`).
- Shared primitives (`Card`, `Pill`, `Field`, `PrimaryButton`) live in `src/components/ui.jsx`; reuse them. Cream/gold rows use `bg-cream border-gold`.
- Icons: `lucide-react` — no emoji.
- Data layer: `src/lib/api.js` (`api(path, {method, body, auth})` → `{data, meta}`; adds bearer token, refreshes once on 401, throws `ApiError`) and `src/lib/auth.jsx` (`AuthProvider`/`useAuth`: `login`, `register`, `logout`, `user`; session in localStorage). Base URL from `VITE_API_URL` (see `.env.example`; falls back to `https://reside-server.onrender.com/v1` when unset, so copy `.env.example` to `.env.local` to use a local backend). Server envelope is `{status, message, data, meta?}`. Backend CORS allows `http://localhost:5173` (Vite default port) — keep dev on 5173.
- Public routes: `/` (marketing `Landing`; shows "Open dashboard" when signed in), `/login`, `/signup` (`/register` redirects to it), `/privacy`, `/terms` (draft legal text, needs lawyer review), `*` → `NotFound`. Everything else sits behind `RequireAuth`. Shared public header/footer: `components/SiteChrome.jsx`; per-page title/canonical via `useSeo` (`lib/seo.js`).
- SEO: `index.html` holds the OpenGraph/Twitter/JSON-LD tags; `vite.config.js` fills `__SITE_URL__` and emits `robots.txt` + `sitemap.xml` from `VITE_SITE_URL` (Docker build arg; falls back to `https://residebase.com`). Add new public routes to `publicPaths` there, and new login-only routes to `privatePaths`. `public/og-image.png` is 1200x630.
- Pages not yet wired still use mock data from `src/data/`.

## Design source

Figma screenshots are in `../Property Buyer.png` (32200×23118 — too large to read directly; crop/downscale with PIL into the scratchpad first). It has three groups: Tenants Onboarding, Buyer KYC, Property Buyer (desktop + mobile pair per screen).
Visual language: dark olive-brown sidebar/header (`brand`), white cards on light grey, black primary pills, red-outlined destructive pills, green accent for positive stats.

## Buyer sidebar sections (from design)

Properties: Saved Properties, Compare Property, Listing Alerts · Documentation: Title and Legal Doc, Area Safety, Inspection & Tour · Transactions: Digital Offer, Escrow & Payment, Co Ownership, Digital Package, Capital Growth, Legal Advice.

## Backend mapping

Favourites → `/favourites`, alerts → `/price-alerts`, offers → `/offers`, co-ownership → `/co-ownership`, KYC → `/kyc`, properties → `/properties`. Check the route/controller before wiring a screen.

## Progress (update when screens are added)

Built from `../Property Buyer.png`, desktop + mobile, mock data from `src/data/buyer.js`, mock data unless the Notes column says wired:

| Route | Page | Notes |
|---|---|---|
| `/saved` | SavedProperties | **wired**: `/favourites` list + delete, `/properties` total. Card photos not available (no media wired) |
| `/compare` | CompareProperty | **wired**: real properties (saved by default); columns changed, see REVIEW.md |
| `/alerts` | ListingAlerts | **wired**: `/listing-alerts` (list w/ `matchCount`, create, delete) + `/listing-alerts/matches`. Location text → `lga`/`state` ("Ikoyi, Lagos"); title type is stored but not used for matching (Property has no title-type column) |
| `/legal-docs` | TitleLegalDoc | **wired**: `SaleListing.legalDocuments`, surveyor booking via inspection bookings; drawings static |
| `/area-safety` | AreaSafety | property select + area name real; safety figures are static sample data |
| `/tours` | InspectionTour | **wired**: sale-listing select, bookings list/cancel (`/sale-listings/bookings/mine`); inspectors static; tour viewer placeholder |
| `/offers` | DigitalOffer | **wired**: `GET /sale-listings` (property select), `POST /sale-listings/:id/offers`, `GET /offers`, `PATCH /offers/:id/withdraw`. Backend: `purchase_offers` gained `offerType`, `preferredClosing`, `depositAmount`; seed adds 6 sale listings. Added a "Your Offers" card (not in Figma) |
| `/escrow` | EscrowPayment | **wired** to accepted offers: `/offers/:id/escrow`, `/escrow/conditions`, `/closing`, `POST /escrow/deposit` (Add Funds). Backend: deposit now validates amount and creates 5 default conditions; seed adds 2 accepted offers (one funded). Withdraw is disabled (no buyer-withdraw endpoint); Legal Fees row dropped (no data); tracker uses the 6 backend closing steps. Offer switcher shown if >1 accepted offer; mobile order differs from desktop (uses `contents` + `order-*`) |
| `/co-ownership` | CoOwnership | **wired**: `/co-ownership` groups/members (add by email)/agreement |
| `/package` | DigitalPackage | **wired**: built from accepted offer, escrow and listing documents |
| `/growth` | CapitalGrowth | property select prefills price; chart/CAGR static |
| `/legal-advice` | LegalAdvice | **wired**: `/conversations/legal-advisor` chat (polling); mobile conversation list not built |
| `/kyc`, `/kyc/documents`, `/kyc/status` | KycPersonal / KycDocuments / KycStatus | standalone `KycLayout` (no sidebar); backend `/kyc` endpoints not called yet |

Verified in a browser at 1440px: Area Safety, Escrow, Inspection & Tour, Co Ownership, Capital Growth, Legal Advice. Mobile checked only for Area Safety.

### Known design/figma quirks
- Mobile headers on Escrow, Co Ownership, Package, Growth say "Wallet" in Figma — assumed leftover text; we show the greeting everywhere.
- Figma sidebar labels have typos ("PROPERTOES", "Inspection &Tour"); we use corrected text.

`/login`, `/signup` — Auth page (Tenants Onboarding group in the PNG), **wired** to `/auth/login` and `/auth/register` (role defaults to tenant). The Google button is disabled (backend OAuth routes are stubs). Verified in a browser against the real API + local test DB (login → saved properties → remove favourite).

### KYC (wired, design leads)
Figma form is kept as-is; fields map to the backend like so: name/phone → `PUT /users/me` (email read-only, from account); employer/job title/income → `PUT /users/me/employment` (monthly ₦ income bucketed to `incomeRange` in `src/lib/kyc.js`); Document Number → `PUT /kyc/personal-info` as `nin` **only when type is NIN** (11 digits; Passport/Driver License numbers aren't stored — no backend field); the 3 uploads → `POST /media/upload` then `POST /kyc/documents` (`government_id`, `proof_of_income`, `passport_photo`); then `POST /kyc/submit`. Step 3 reads `GET /kyc/status` and derives the timeline from `status`. Every `/kyc/*` write needs `role` in the body.
Backend changes made for this: `role` added to `updatePersonalInfoSchema`, `addDocumentSchema`, `updatePropertyDetailsSchema` (the `validate` middleware uses `stripUnknown`, so `role` was being dropped), and `proof_of_income` added to the document type enum. Verified against the real backend + local DB (see below) for login, favourites, and the KYC request sequence via curl.

### Tenant app (`/tenant`, wired)
Dashboard, Payments, Lease, Maintenance, Messages, Community, Wallet, Settings in `src/pages/tenant/`, shell `src/layouts/TenantLayout.jsx` (navy `.theme-tenant` wrapper). Shared helpers in `src/lib/tenant.js` (`useApi`, `useLease`, kobo `naira()`), `components/MakePayment.jsx`, `components/Toggle.jsx`. Money is kobo here. Details, deviations and open items: `REVIEW.md`. Also: `/browse` + `/browse/:id` (BrowseLayout), `/apply/:propertyId` (4-step application), `/tenant/move-in` (3-step move-in).

### Landlord app (`/landlord`, wired)
`LandlordLayout` (`.theme-landlord`), pages in `src/pages/landlord/` (Overview, Properties, Tenants, Applications, CashFlow, LeaseExpiry, Inspections, Announcements, Settings, Kyc), chat reuses `pages/tenant/Messages`. Role landing in `lib/roles.js`. Details/deviations: `REVIEW.md`.

### Seller app (`/seller`, wired)
`SellerLayout` (`.theme-seller`, shares `RoleShell` with the landlord app), pages in `src/pages/seller/` (Overview, Listings, Offers, Closing, MarketValue, NetProceeds, Media, Documents, Tour, Sold), helpers in `lib/seller.js`. Same backend role as landlord. Details: `REVIEW.md`.

### Agent app (`/agent`, wired)
`AgentLayout` (`.theme-agent`), pages in `src/pages/agent/`, helpers `lib/agent.js`. Appointments is a placeholder. Details: `REVIEW.md`.

All five design files now have a first pass.

### Not started
See `REVIEW.md` for the full list of what is wired, deviations and open items. Still to do: real logo, property photos, Figma icons (lucide used instead), forgot-password.

## Running the full stack locally

1. Backend + seeded DB (from `../residebase-server`): `npm run db:up && npm run db:seed && npm run dev:local` (details in its README "Local database").
2. Frontend: `pnpm dev` — must be on **port 5173** (backend CORS). `VITE_API_URL` must be set to `http://localhost:8080/v1` (copy `.env.example` to `.env.local`); unset falls back to the hosted API.
3. Log in as `buyer@example.com` / `Password123!`.
Never point local testing at the hosted database. Don't test with Playwright `page.route` mocks in a persistent browser profile without clearing them/`localStorage` afterwards — stale mocks and sessions persist between runs.

### Testing note (Playwright)
In the Playwright browser used here, real mouse `click()` often did nothing even with the right element under the pointer, while `element.click()` / `form.requestSubmit()` worked. Drive tests with `locator.evaluate(e => e.click())` and `requestSubmit()`, and `localStorage.clear()` first.
