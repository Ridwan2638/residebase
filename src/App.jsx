import './App.css'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router'
import { navSections } from './data/buyer'
import BuyerLayout from './layouts/BuyerLayout'
import SavedProperties from './pages/SavedProperties'
import CompareProperty from './pages/CompareProperty'
import ListingAlerts from './pages/ListingAlerts'
import TitleLegalDoc from './pages/TitleLegalDoc'
import AreaSafety from './pages/AreaSafety'
import InspectionTour from './pages/InspectionTour'
import DigitalOffer from './pages/DigitalOffer'
import EscrowPayment from './pages/EscrowPayment'
import CoOwnership from './pages/CoOwnership'
import DigitalPackage from './pages/DigitalPackage'
import CapitalGrowth from './pages/CapitalGrowth'
import LegalAdvice from './pages/LegalAdvice'
import KycLayout from './layouts/KycLayout'
import KycPersonal from './pages/KycPersonal'
import KycDocuments from './pages/KycDocuments'
import KycStatus from './pages/KycStatus'
import { AuthProvider } from './lib/auth'
import RequireAuth from './components/RequireAuth'
import Auth from './pages/Auth'
import Landing from './pages/Landing'
import Privacy from './pages/legal/Privacy'
import Terms from './pages/legal/Terms'
import NotFound from './pages/NotFound'
import ComingSoon from './pages/ComingSoon'
import TenantLayout from './layouts/TenantLayout'
import TenantDashboard from './pages/tenant/Dashboard'
import TenantPayments from './pages/tenant/Payments'
import TenantLease from './pages/tenant/Lease'
import TenantMaintenance from './pages/tenant/Maintenance'
import TenantCommunity from './pages/tenant/Community'
import TenantMessages from './pages/tenant/Messages'
import TenantWallet from './pages/tenant/Wallet'
import TenantSettings from './pages/tenant/Settings'
import BrowseLayout from './layouts/BrowseLayout'
import Browse from './pages/tenant/Browse'
import PropertyDetail from './pages/tenant/PropertyDetail'
import Apply from './pages/tenant/Apply'
import MoveIn from './pages/tenant/MoveIn'
import LandlordLayout from './layouts/LandlordLayout'
import LOverview from './pages/landlord/Overview'
import LApplications from './pages/landlord/Applications'
import LTenants from './pages/landlord/Tenants'
import LProperties from './pages/landlord/Properties'
import LLeaseExpiry from './pages/landlord/LeaseExpiry'
import LCashFlow from './pages/landlord/CashFlow'
import LAnnouncements from './pages/landlord/Announcements'
import LInspections from './pages/landlord/Inspections'
import LSettings from './pages/landlord/Settings'
import LandlordKyc from './pages/landlord/Kyc'
import AgentLayout from './layouts/AgentLayout'
import ADashboard from './pages/agent/Dashboard'
import AListings from './pages/agent/Listings'
import AApplications from './pages/agent/Applications'
import ACommissions from './pages/agent/Commissions'
import AClients from './pages/agent/Clients'
import AAnalytics from './pages/agent/Analytics'
import AAppointments from './pages/agent/Appointments'
import ADocuments from './pages/agent/Documents'
import AProfile from './pages/agent/Profile'
import ASettings from './pages/agent/Settings'
import SellerLayout from './layouts/SellerLayout'
import SOverview from './pages/seller/Overview'
import SListings from './pages/seller/Listings'
import SOffers from './pages/seller/Offers'
import SClosing from './pages/seller/Closing'
import SMarketValue from './pages/seller/MarketValue'
import SNetProceeds from './pages/seller/NetProceeds'
import SMedia from './pages/seller/Media'
import SDocuments from './pages/seller/Documents'
import STour from './pages/seller/Tour'
import SSold from './pages/seller/Sold'

const tenantPages = {
  payments: ['Payments', TenantPayments], lease: ['Lease', TenantLease], maintenance: ['Maintenance', TenantMaintenance],
  community: ['Community', TenantCommunity], wallet: ['Wallet', TenantWallet], settings: ['Settings', TenantSettings], messages: ['Messages', TenantMessages],
}

const built = { '/saved': SavedProperties, '/compare': CompareProperty, '/alerts': ListingAlerts, '/legal-docs': TitleLegalDoc, '/area-safety': AreaSafety, '/tours': InspectionTour, '/offers': DigitalOffer, '/escrow': EscrowPayment, '/co-ownership': CoOwnership, '/package': DigitalPackage, '/growth': CapitalGrowth, '/legal-advice': LegalAdvice }

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
      <Routes>
        <Route index element={<Landing />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/signup" element={<Auth mode="register" />} />
        <Route path="/register" element={<Navigate to="/signup" replace />} />
        <Route element={<RequireAuth />}>
        <Route element={<BuyerLayout />}>
          {navSections.flatMap((s) => s.items).map(({ to, label }) => {
            const Page = built[to]
            return <Route key={to} path={to} element={Page ? <Page /> : <ComingSoon title={label} />} />
          })}
        </Route>
        <Route element={<BrowseLayout />}>
          <Route path="/browse" element={<Browse />} />
          <Route path="/browse/:id" element={<PropertyDetail />} />
        </Route>
        <Route path="/apply/:propertyId" element={<Apply />} />
        <Route path="/tenant/move-in" element={<MoveIn />} />
        <Route path="/tenant" element={<TenantLayout />}>
          <Route index element={<TenantDashboard />} />
          {Object.entries(tenantPages).map(([path, [title, Page]]) => (
            <Route key={path} path={path} element={Page ? <Page /> : <ComingSoon title={title} />} />
          ))}
        </Route>
        <Route path="/seller" element={<SellerLayout />}>
          <Route index element={<SOverview />} />
          <Route path="listings" element={<SListings />} />
          <Route path="offers" element={<SOffers />} />
          <Route path="closing" element={<SClosing />} />
          <Route path="market-value" element={<SMarketValue />} />
          <Route path="net-proceeds" element={<SNetProceeds />} />
          <Route path="media" element={<SMedia />} />
          <Route path="documents" element={<SDocuments />} />
          <Route path="tour" element={<STour />} />
          <Route path="sold" element={<SSold />} />
          <Route path="messages" element={<TenantMessages />} />
        </Route>
        <Route path="/landlord/kyc" element={<LandlordKyc />} />
        <Route path="/seller/kyc" element={<LandlordKyc theme="theme-seller" home="/seller" />} />
        <Route path="/landlord" element={<LandlordLayout />}>
          <Route index element={<LOverview />} />
          <Route path="properties" element={<LProperties />} />
          <Route path="tenants" element={<LTenants />} />
          <Route path="applications" element={<LApplications />} />
          <Route path="cash-flow" element={<LCashFlow />} />
          <Route path="lease-expiry" element={<LLeaseExpiry />} />
          <Route path="inspections" element={<LInspections />} />
          <Route path="announcements" element={<LAnnouncements />} />
          <Route path="messages" element={<TenantMessages />} />
          <Route path="settings" element={<LSettings />} />
        </Route>
        <Route path="/agent" element={<AgentLayout />}>
          <Route index element={<ADashboard />} />
          <Route path="listings" element={<AListings />} />
          <Route path="applications" element={<AApplications />} />
          <Route path="commissions" element={<ACommissions />} />
          <Route path="clients" element={<AClients />} />
          <Route path="analytics" element={<AAnalytics />} />
          <Route path="appointments" element={<AAppointments />} />
          <Route path="messages" element={<TenantMessages />} />
          <Route path="documents" element={<ADocuments />} />
          <Route path="profile" element={<AProfile />} />
          <Route path="settings" element={<ASettings />} />
        </Route>
        <Route path="/kyc" element={<KycLayout />}>
          <Route index element={<KycPersonal />} />
          <Route path="documents" element={<KycDocuments />} />
          <Route path="status" element={<KycStatus />} />
        </Route>
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
