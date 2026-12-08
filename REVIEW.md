# Review notes (things to check by hand)

Running log written during the autonomous integration pass (Dec 2026). Each section: what was wired, backend changes, deviations from Figma, and things to verify. Test accounts: see `../residebase-server/README.md` ("Local database"), e.g. `buyer@example.com` / `Password123!`.

## Hosted database: SQL to apply before deploying the new backend
The hosted DB has `synchronize: false`, so new columns must be added by hand. The full, current list is the SQL block at the end of `../residebase-server/README.md`. Nothing has been applied to any hosted DB.

## Digital Offer (`/offers`)
- Wired to `/sale-listings`, `/sale-listings/:id/offers`, `/offers`, withdraw.
- Backend: `purchase_offers` + `offerType`, `preferredClosing`, `depositAmount`; POST validates amount.
- Deviation: added a "Your Offers" card (not in Figma). Offer Type options (Outright Purchase / Mortgage / Instalment Plan) are my choice.
- Check: "Offer Strategy Tips" are still static copy.

## Escrow & Payment
- Wired to accepted offers: escrow, conditions, closing tracker, deposit.
- Backend: deposit validates amount and auto-creates 5 default conditions.
- Deviations: Withdraw Funds disabled (no buyer-withdraw endpoint); Legal Fees row dropped (no data); tracker uses the backend's 6 closing steps, not Figma's 5.
- Check: "In progress" condition is just the first unmet one (backend has no in-progress state).

## Inspection & Tour
- Wired: property select, date/time, scope, bookings list + cancel.
- Backend: `inspection_bookings` + `scope` (jsonb), `inspector` (varchar); new `GET /sale-listings/bookings/mine`, `PATCH /sale-listings/bookings/:id/cancel`; past dates rejected (422).
- Deviations: inspectors list and scope prices are static (no inspector entity in backend); price shown as an estimate only, not stored; virtual tour viewer remains a placeholder (no 360 asset); added "Your Inspections" card.

## Co Ownership
- Wired: groups, members, add member (by email), agreement, create group when none exist.
- Backend: `co_ownership_groups` + `agreement` (jsonb); add-member accepts `email`, rejects duplicates and bad percents; new `PATCH /co-ownership/:id/agreement`.
- Deviations: "Generate Co-Ownership Agreement" saves the terms only (no PDF generation); "Confirmed"/"Invited" derived from member status; empty-state create form is not in Figma.
- Check: the add-member flow just creates an `invited` member, there is no invitee acceptance flow on the frontend yet.

## Legal Advice
- Wired to `/conversations`: new `GET /conversations/legal-advisor` returns/starts a chat with the advisor (user with `LEGAL_ADVISOR_EMAIL`, else the oldest admin). Messages via `POST /conversations/:id/messages`, polled every 8 s (no websockets).
- Check: production needs an admin/advisor account; replies must be sent by that account (no UI for the advisor side yet). "Common Questions" send the question as a message.
- Not built: Figma's mobile conversation list (we show the single advisor chat on all sizes).

## Compare Property
- Wired: compares real properties (defaults to your saved ones, add up to 5 via the select, remove with X).
- Deviation: Figma columns Title Type / Age / Flood Risk / Crime Rate have no backend data. Replaced with Type, Size (sqm), Walk Score, Transit Score. Properties seeded without size/scores show "—".
- Decision for you: add title type / year built to `Property`, or a flood/crime data source, to restore the Figma columns.

## Title and Legal Doc
- Wired: property select (sale listings), title document tiles from `SaleListing.legalDocuments` (seed fills 4 docs with empty URLs), "Book Verified Surveyor" creates an inspection booking (notes "Surveyor booking: type", scope `["survey"]`) at 09:00 on the chosen date; it appears under Inspection & Tour.
- Static: "Architectural and Structural Drawings" list (no backend model). The property select is now visible on mobile too (Figma hid it).
- Check: tiles show the property's state as "issuer"; real issuer/year isn't stored.

## Area Safety
- Only the area name (and nearest landmark) is real; crime, flood, infrastructure and landmark distances are static sample figures. Do not ship these to users as real data. Needs a data source or an admin-editable model.

## Capital Growth
- Property select prefills Purchase Price with the listing's asking price; area label is real. The 5-year chart and 12.4% CAGR are static sample data. `GET /sale-listings/:id/market-value` exists but returns an average of `ComparableSale` rows (none seeded), so it is not used yet.

## Digital Package
- Package is assembled from real records of an accepted offer: offer agreement, escrow receipt (once funded), and the listing's title documents. Only documents that have a file URL are downloadable; others show "Pending". No PDF generation of the offer agreement / receipt exists in the backend.

## Not done / next
- Design files not started: `../Agent.png`, `../Landlord Dashboard.png`, `../Property Seller.png`, `../Tenant Dashboard.png`.
- Property photos (media), real logo, Figma icons (lucide used), forgot-password.
- Most screens only visually checked at desktop width; mobile layouts were not re-verified after wiring.
- The Playwright browser used for testing ignores real mouse clicks; tests used programmatic clicks, so click behaviour in a normal browser is unverified.
- Listing Alerts: title type is stored but not used for matching (no title-type column on `Property`).

---
# Tenant app (`/tenant`, from `../Tenant Dashboard.png`)

Same login as the buyer app (the backend's `tenant` role covers both). Navy theme via the `.theme-tenant` wrapper in `src/index.css`; sidebar links "Switch to Buyer/Tenant app" connect the two. Seed data for `buyer@example.com`: an active lease (Flat 4A), 5 payments, 3 maintenance requests, 4 notices, a wallet (₦16,000), 2 bank accounts, autopay.

## Money units: please decide
The backend docs say amounts (payments, wallet, rent, property prices, offers) are in **kobo**; Paystack is kobo too. The tenant app follows that (shows `amount / 100`). The **buyer app was built earlier treating property prices/offers as plain naira** (e.g. a ₦166,000,000 listing is stored as 166000000). If prices are really kobo, buyer-side displays/seeds/filters are 100x off. Needs a decision, then one helper change.

## Dashboard
- Wired: lease (stat cards), maintenance count, payments, services (`POST /services/requests`), Make Payment dialog (`POST /payments/initiate` then redirect to Paystack), emergency contact (new `users.emergencyContact`, saved via `PUT /users/me`).
- Check: **Paystack keys are not set locally**, so Make Payment/Deposit show Paystack's "Invalid key" error. Test with real test keys. "Next payment due" is computed on the client (same day-of-month as lease start), the API has no due-date field. The bell icon does nothing yet (`/notifications` exists).

## Payments
- Wired: history + filter, autopay toggle/SMS reminder (`/autopay`), "Pay Now", stats.
- Receipts and tax summaries: backend PDF endpoints are stubs (501), so receipts download as .txt and annual summaries as .csv, generated in the browser. `GET /payments/tax-summary` was implemented on the backend.
- Check: autopay "Payment Method > Change" is not built; turning autopay back on uses the first saved payment method; "Rent Split" (shared rent) is shown as simple monthly autopay (no split model in backend).

## Lease
- Wired: payment progress, house agent (application agent, else landlord) with Message button, move-out checklist (start + tick items; the backend exposes 8 fixed items, labels are mine), renewal request (6/12 months), final inspection booking (+note), refund estimate, lease summary download.
- Deviations: renewal prices are monthly rent x months (Figma shows ₦800,000 / ₦400,000, unexplained). Lease agreement download is a .txt summary (PDF stub). "Move In Inspection Report" shows "Not available" (move-in flow not built).
- Check: checklist items can only be ticked once (backend has no untick).

## Maintenance
- Wired: create request (+ optional photo via `/media/upload`; locally saved to `./uploads`), list with status. Categories are the backend enum. Mobile uses the two-tab layout.

## Messages
- Wired to `/conversations` (list, open, send, mark read, 8 s polling). Reached from the header headset icon or "Message" on the Lease page (`?to=<userId>`). Mobile conversation list/overlay design is approximated with the same two-pane layout.
- Check: starting a chat twice concurrently can create duplicate conversations (backend race in `startConversationService`); the frontend guards against double-firing.

## Community
- Wired: notice board (`/community/notices`; new `category` column drives colours) and anonymous report (`/community/reports`). Check: only landlords/admins can post notices and there is no UI for that yet.

## Wallet
- Wired: balance/stats, transactions + CSV export (client side), bank accounts (list, delete, add), settings toggles (`/wallet/settings`), deposit (Paystack redirect), withdraw (needs a bank account).
- Check: adding a bank account verifies via Paystack, so it fails locally. "Low balance alert" toggle sets the threshold to ₦5,000 or 0. Deposits only credit the wallet after Paystack verification (no callback page yet: after paying you return to `/tenant/wallet` but `POST /wallet/deposit/verify` is not called).

## Settings
- Wired: Profile (`PUT /users/me`), Security (`/auth/change-password`), Payment & Wallet (bank accounts, autopay SMS, receipt preference), Help & Support, Account (delete account).
- Deviations: Help "Report a problem" is sent as a chat message to the legal advisor/admin account (no support-ticket model). Contact details in Help are placeholders. "Unlink property" is disabled (no backend). The "Annual Payment Summary" receipt toggle is omitted (no backend field). Delete account uses `DELETE /users/me` (soft delete).

## Potential Tenant: Browse and Listing detail (`/browse`, `/browse/:id`)
- Wired: rentals from `/properties?purpose=rent` (+ `/properties/featured`), type and price filters, search box (client-side text match), favourites toggle (`/favourites`), detail with units, cost estimator, amenities, reviews (`/properties/:id/reviews`), walk/transit score, "Enable alerts" (`/price-alerts`), Apply Now.
- Deviations: no photos (none uploaded, placeholder tiles; the gallery shows real photos once `/properties/:id/photos` has any), no 360 tour, floor plan or map (no assets/data), Figma's Distance and Bedrooms filters omitted (no API filter), "Utility Bill" cost line omitted (no data), Verified Landlord badge uses `isVerifiedByAdmin`. Footer links are not functional.
- Check: rental `basePrice` is treated as **annual rent in kobo**; unit `rentAmount` as **monthly** (the backend uses unit rent as `monthlyRent` on the lease). Backend docs are ambiguous ("Monthly rent or asking price"), please confirm.

## Application Flow (`/apply/:propertyId?unit=`)
- Wired: step 1 (name/phone, employment, 3 uploads via `/media/upload` + `/applications/:id/documents`, move-in, duration, reason, consent), step 2 timeline (polls every 10 s), step 3 lease signing (`/applications/:id/lease/sign`), step 4 welcome.
- Backend gap fixed: nothing could move an application from draft to submitted. Added `POST /applications/:id/submit`.
- Deviations: step 2's timeline is derived from the application status (submitted / under_review / approved); the API has no per-check progress or timestamps; a "Landlord Decision" row was added. Consent is validated in the UI only (the `consent` document type needs a file). Passport/licence document number from Figma is not collected (no field). Welcome Pack is on-screen text (`POST /applications/:id/welcome-pack` is a stub).
- Check: approval is done by the landlord (`PATCH /applications/:id/status`); there is no UI for that until the Landlord Dashboard design is built. Locally, approve via the API as `landlord@example.com`.
- Check: applying again can leave a tenant with several active leases (the Dashboard uses the newest active one).

## Move In (`/tenant/move-in`)
- Wired: starts the move-in record and creates 7 default rooms, per-room photos (upload + delete), notes, mark complete; step 2 lists agreement fee / caution fee / first rent with Pay buttons (Paystack) and shows "Paid" from successful payments; step 3 enables autopay with the first saved payment method.
- Deviations: step 2 can be skipped with "Continue" (payments can't complete without Paystack keys); Figma's mobile photo carousel is a plain grid; room names are my defaults. Backend change: rooms now return `photos`.
- Check: the Move In link appears on the application's final step; no entry point from the Dashboard yet.

## Landlord app (`/landlord`, built from `Landlord Dashboard.png`)
Green `.theme-landlord`, shell `layouts/LandlordLayout.jsx`, pages in `src/pages/landlord/`. Landlords now land here after login (`lib/roles.js` `homeFor`; the old behaviour sent every role to the buyer app and landlords got 403s).
- **Overview**: cards, yearly cashflow, rent expiring (90 days), pending applications, recent payments. Needs `/landlord/dashboard`, which I extended (`collectedThisMonth`, `outstandingRent`, `overdueTenants`, `occupancyRate`, `pendingApplications`, `expiringSoon`, `yearCollected`, `expectedMonthlyRent`). Design's "+8% vs last year" is dropped (no history to compare against).
- **Overdue rule** (check): a lease is overdue when it has no successful `rent` payment this calendar month and its due day (start day, capped at 28) has passed. This matches the tenant app's `nextDueDate` idea. Also exposed on `/landlord/tenants` as `rentStatus`/`dueDay`.
- **Applications**: list, detail modal (applicant, employment *range*, documents), Approve, Reject (with reason), "Request Additional Information" opens a chat with the applicant. Backend: applications list/get now include `tenant`, `employment` and `documents` for non-tenant roles. Figma's credit score, background check, rental history and references have no data source, so they are omitted and the modal says so. "Approve & Sign Lease" is **Approve & Create Lease** (signing is tenant-only). Tested end to end in the browser: tenant applies, landlord approves, tenant signs.
- **Tenants**: table with paid/due/overdue, Chat, View lease (modal), Remind (opens chat; no reminder endpoint). Rent column is monthly.
- **My Properties**: cards (units, occupied, monthly revenue), Edit Property (title/address/description), Add new property (publishes it if the API allows, otherwise it stays a draft), **Post Vacant Unit**. Annual rent entered is stored as `round(annual*100/12)` monthly kobo. Availability date writes the *property's* `availableFrom` (units have no such field). Figma's "Offers (optional)" is not stored anywhere, so omitted. No property photos or Edit photo upload yet.
- **Lease Expiry**: stats and timeline with Expired/Upcoming/All tabs. "Send Renewal" opens a chat (no renewal-offer endpoint; tenants request renewals, not landlords).
- **Cash Flow**: totals plus a received-payments table (`/landlord/payouts`, which now includes tenant and unit). Figma's merged cash flow/lease table is split across these two screens.
- **Inspections**: pick a lease, compare move-in vs move-out rooms side by side with photos, plus the deposit summary. The API has no per-room deduction amounts, so deductions = caution fee minus the move-out `refundEstimate`. "Damage found" became "Changes noted" (notes differ). Backend: move-out rooms now return `photos` (the earlier note claiming this was already true was wrong until this round).
- **Announcements**: written as **community notices**, so tenants see them immediately in their Community page (verified). Priority Level maps to the notice category (Info/Event/Newsletter/Urgent). Figma's delivery channels (Email/Push/In app) are not built (no sending infrastructure); the old `Announcement` entity/routes are left unused. Open issue: `GET /announcements` and `GET /community/notices` are not scoped, every user can read every landlord's posts.
- **Messages**: reuses the tenant chat page. **Settings**: only a profile form (no Figma design).
- **Landlord KYC** (`/landlord/kyc`, 4 steps, one page): personal info, property details/pricing, documents (NIN, ID, certificate of ownership, photo), review. Uses `PUT /kyc/property-details` (title/address/type/estimated value only; unit counts, landmark and rent beyond the estimated value are not stored). "Add another property" and the virtual tour upload are not built. A banner on Overview links to it when `isVerifiedByAdmin` is false (the seeded landlord is verified, so it only shows for new landlords).
- Seed: five more tenants with leases (2 paid this month, 2 overdue, 1 expired, 2 ending within 90 days), 3 submitted applications with documents, a move-out record with photos (placeholder SVG images), 3 chats, one extra notice. Test login: `landlord@example.com` / `Password123!`; applicants such as `chisom@example.com` use the same password.
- Not built: Figma "Properties" sidebar sub-menu detail pages, notification bell, property photo management, help/support.

## Seller app (`/seller`, built from `Property Seller.png`)
Black `.theme-seller`; shell `layouts/RoleShell.jsx` (now shared with the landlord app); pages in `src/pages/seller/`. In the backend a seller is the same `landlord` role, so the same login serves both; each app has a "Switch to ..." link in the sidebar. Money here is plain naira (like the Buyer app), see the kobo/naira note at the top.
- **Overview**: live listings, active offers/best offer, sold count, days listed, quick actions, latest offer, estimated net proceeds, recent activity. Figma's "Total Listing Views" and "Inquiries" have no data (no view tracking), so they are replaced by Live Listings and Sold.
- **My Listings**: cards, Edit (price, negotiable, note), Cancel Listing (sets status `withdrawn`; the "reason" box is shown but not stored, no field for it), Add new listing (creates a sale listing from one of your properties and activates it). Card photos are placeholders. Backend: new `GET /sale-listings/mine` (all statuses, with `offerCount`, `bestOffer`, `acceptedOffer`).
- **Offers**: all offers across your listings (new `GET /sale-listings/mine/offers`) with Accept / Counter / Reject. Figma's "Buyer Score" and "Inspection contingency" have no data, so the cells show payment type, preferred closing, deposit and expiry instead. Backend fix: a seller could accept several offers on one listing; now the second accept returns 409.
- **Closing Tracker** (in the sidebar but not in Figma): start / complete each of the six closing steps of an accepted offer.
- **Market Value**: estimate from `/sale-listings/:id/market-value` (average of comparable sales in the **state**, not type/area-specific), comparable sales table, edit area/location/value adds/current value. "Conservative" is my own −15% of the estimate (Figma shows about −15%); the API returns a single value. Seed listings have odd prices relative to the seeded comparables, so the "% above recommended" figure can look extreme.
- **Net Proceeds**: sliders for agent commission (default 5%), legal fee (2%), capital gains tax (10%). **These defaults are my assumptions** (Figma's sample numbers are inconsistent); please confirm. "Download PDF Report" downloads a plain text file instead.
- **Media & Photo**: upload/delete property photos, floor plan upload/delete (new `GET /properties/:id/floor-plans`), amenities editing. Uses the same upload pipeline as the rest of the app, so it works for any property.
- **Documents**: checklist of the 8 documents in Figma against `SaleListing.legalDocuments`; upload a document by type. The "Verified" state in Figma has no data (admin verification isn't tracked per document), so uploaded documents are shown as uploaded only. Which documents are "required" is my reading of Figma's red labels.
- **Virtual Tour**: photo walkthrough using the property's photos with room tabs, plus "Share Tour Link" (copies the buyer tours page URL). No 360 capture; "Embed Code" is not built.
- **Sold Properties**: sold listings with the accepted offer price. Buyer names aren't shown (not returned by the API).
- **Seller KYC** (`/seller/kyc`): reuses the landlord KYC form in the black theme (the two Figma flows are the same four steps).
- Messages reuse the chat page. Not built: notification bell, tablet layout checks, listing "views"/"inquiries".
- Seed adds comparable sales, four competing pending offers, one sold listing with a completed closing tracker, and placeholder photos.

## Agent app (`/agent`, built from `Agent.png`)
Teal `.theme-agent`, shared `RoleShell`, pages in `src/pages/agent/`, helpers `lib/agent.js`. Login as `agent@example.com` lands on `/agent`. Money is kobo (like tenant/landlord).
- **Dashboard**: stats, 6-month commission trend, recent commissions ("Payment Notification"), top listings (by application count; Figma ranks by views, which aren't tracked). Backend `GET /agent/dashboard` extended with `newApplications`, `activeListings`, `landlords`, `cities`, `commissionThisMonth/LastMonth`, `trend`.
- **My Listings**: derived from the properties of the agent's assigned applications (there is no agent-listing link). Edit/Remove buttons from Figma are not built (agent can't edit landlord properties); Analytics/Schedule/Agreement link to those pages. Card photos are placeholders.
- **Applications**: new `GET /agent/open-applications` (unclaimed submitted applications) with Accept (= claim via `POST /agent/assignments`) and Skip (local only); plus a table of applications you handle. Accept in Figma could be read as approve, but approving is the landlord's call, so it claims.
- **Commissions**: stats and table from `/agent/commissions` (now joined to lease/property/unit/landlord/tenant). "Average commission rate" = commissions / first-year rent (my derivation). Receipt downloads are text files.
- **Landlord & Tenants**: new `GET /agent/clients` derived from leases of the agent's applications. "Add Landlord/Add Tenant" buttons not built. "Remind" not built.
- **Listing Analytics**: views/inquiries not tracked, so shows applications, approved leases and days on market per listing.
- **Appointments**: placeholder only; no backend appointment records for agents. Quick Schedule form not built.
- **Documents**: tenancy agreement and agency invoice generated client-side as text downloads (no PDF, not stored; "Recent Documents" is session-only). Invoice "send" does not email anyone.
- **Profile & License**: name/phone via `/users/me`; license uploads via `/kyc/documents` with role `agent` (types limited to the backend enum, so NIESV licence has no type; ID, CAC, proof of address offered). Agency name, area of operation, bio have no backend fields. A "Verified" tag shows when the KYC application is approved. Agent KYC onboarding flow (Figma "Seller KYC" group appears to be a copy) not built separately.
- Messages reuse the chat page. Mobile checked at 390px for all pages (no overflow).
- Seed adds assignments for the six seeded leases and a commission per month (one pending).

## Still not built (Tenant Dashboard file)
- Tenant onboarding screens (login/register reused from the buyer flow) and the Widgets frames (handled inline instead).
