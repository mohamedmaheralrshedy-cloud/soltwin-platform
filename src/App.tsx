import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { ToastContainer } from './components/ui';
import { ChatbotWidget } from './components/ChatbotWidget';

import { LoginPage } from './pages/auth/LoginPage';
import { SignUpPage } from './pages/auth/SignUpPage';
import { CustomerRegisterPage } from './pages/auth/CustomerRegisterPage';
import { PartnerRegisterPage } from './pages/auth/PartnerRegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { AccountStatusPage } from './pages/auth/AccountStatusPage';

import { BrowseCompaniesPage } from './pages/customer/BrowseCompaniesPage';
import { RequestSystemPage } from './pages/customer/RequestSystemPage';
import { RequestsQuotationsPage } from './pages/customer/RequestsQuotationsPage';
import { ShoppingCartPage } from './pages/customer/ShoppingCartPage';
import {
  PaymentCheckoutPage,
  PaymentDetailPage,
  PaymentHistoryPage,
  PaymentResultPage,
} from './pages/customer/PaymentsPages';
import { SolarSystemPage } from './pages/customer/SolarSystemPage';
import { MonitoringSystemPage } from './pages/customer/MonitoringSystemPage';
import { NotificationsPage } from './pages/customer/NotificationsPage';
import {
  CustomerProfilePage,
  CustomerSettingsPage,
  CustomerSupportPage,
} from './pages/customer/ProfileSettingsSupportPages';

import { PartnerOverviewPage } from './pages/partner/PartnerOverviewPage';
import { PartnerProductsPage } from './pages/partner/PartnerProductsPage';
import { PartnerOrdersPage } from './pages/partner/PartnerOrdersPage';
import {
  PartnerMonitoringAccessPage,
  PartnerMonitoringDataPage,
} from './pages/partner/PartnerMonitoringPages';
import {
  PartnerMaintenancePage,
  PartnerTechniciansPage,
  TechnicianWorkspacePage,
} from './pages/partner/PartnerMaintenancePage';
import {
  PartnerCommissionsPage,
  PartnerCustomersPage,
  PartnerInstallationsPage,
  PartnerProfilePage,
  PartnerSettingsPage,
  PartnerSystemsPage,
} from './pages/partner/PartnerSecondaryPages';

import { AdminCompaniesPage } from './pages/admin/AdminCompaniesPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminReviewCompaniesPage } from './pages/admin/AdminReviewCompaniesPage';
import { AdminCommissionsPage } from './pages/admin/AdminCommissionsPage';
import { AdminDeviceAssignmentPage } from './pages/admin/AdminDeviceAssignmentPage';
import {
  AdminComplaintsPage,
  AdminReportsAuditPage,
  AdminUsersPage,
} from './pages/admin/AdminGovernanceExtrasPage';

const RequireAuth: React.FC<{
  allowedTypes: ('Customer' | 'CompanyUser' | 'PlatformAdmin')[];
  children: React.ReactElement;
}> = ({ allowedTypes, children }) => {
  const { currentUser } = useApp();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (!allowedTypes.includes(currentUser.userType)) {
    if (currentUser.userType === 'Customer') return <Navigate to="/customer" replace />;
    if (currentUser.userType === 'CompanyUser') return <Navigate to="/partner" replace />;
    return <Navigate to="/admin" replace />;
  }
  return children;
};

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<SignUpPage />} />
      <Route path="/register/customer" element={<CustomerRegisterPage />} />
      <Route path="/register/partner" element={<PartnerRegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/account-status" element={<AccountStatusPage />} />

      {/* Customer Portal */}
      <Route
        path="/customer"
        element={
          <RequireAuth allowedTypes={['Customer']}>
            <BrowseCompaniesPage />
          </RequireAuth>
        }
      />
      <Route
        path="/customer/request-system"
        element={
          <RequireAuth allowedTypes={['Customer']}>
            <RequestSystemPage />
          </RequireAuth>
        }
      />
      <Route
        path="/customer/requests"
        element={
          <RequireAuth allowedTypes={['Customer']}>
            <RequestsQuotationsPage />
          </RequireAuth>
        }
      />
      <Route
        path="/customer/cart"
        element={
          <RequireAuth allowedTypes={['Customer']}>
            <ShoppingCartPage />
          </RequireAuth>
        }
      />
      <Route
        path="/customer/payments"
        element={
          <RequireAuth allowedTypes={['Customer']}>
            <PaymentHistoryPage />
          </RequireAuth>
        }
      />
      <Route
        path="/customer/payments/checkout"
        element={
          <RequireAuth allowedTypes={['Customer']}>
            <PaymentCheckoutPage />
          </RequireAuth>
        }
      />
      <Route
        path="/customer/payments/result"
        element={
          <RequireAuth allowedTypes={['Customer']}>
            <PaymentResultPage />
          </RequireAuth>
        }
      />
      <Route
        path="/customer/payments/:txRef"
        element={
          <RequireAuth allowedTypes={['Customer']}>
            <PaymentDetailPage />
          </RequireAuth>
        }
      />
      <Route
        path="/customer/solar-system"
        element={
          <RequireAuth allowedTypes={['Customer']}>
            <SolarSystemPage />
          </RequireAuth>
        }
      />
      <Route
        path="/customer/monitoring"
        element={
          <RequireAuth allowedTypes={['Customer']}>
            <MonitoringSystemPage />
          </RequireAuth>
        }
      />
      <Route
        path="/customer/notifications"
        element={
          <RequireAuth allowedTypes={['Customer']}>
            <NotificationsPage />
          </RequireAuth>
        }
      />
      <Route
        path="/customer/support"
        element={
          <RequireAuth allowedTypes={['Customer']}>
            <CustomerSupportPage />
          </RequireAuth>
        }
      />
      <Route
        path="/customer/profile"
        element={
          <RequireAuth allowedTypes={['Customer']}>
            <CustomerProfilePage />
          </RequireAuth>
        }
      />
      <Route
        path="/customer/settings"
        element={
          <RequireAuth allowedTypes={['Customer']}>
            <CustomerSettingsPage />
          </RequireAuth>
        }
      />

      {/* Partner Portal */}
      <Route
        path="/partner"
        element={
          <RequireAuth allowedTypes={['CompanyUser']}>
            <PartnerOverviewPage />
          </RequireAuth>
        }
      />
      <Route
        path="/partner/products"
        element={
          <RequireAuth allowedTypes={['CompanyUser']}>
            <PartnerProductsPage />
          </RequireAuth>
        }
      />
      <Route
        path="/partner/customers"
        element={
          <RequireAuth allowedTypes={['CompanyUser']}>
            <PartnerCustomersPage />
          </RequireAuth>
        }
      />
      <Route
        path="/partner/orders"
        element={
          <RequireAuth allowedTypes={['CompanyUser']}>
            <PartnerOrdersPage />
          </RequireAuth>
        }
      />
      <Route
        path="/partner/installations"
        element={
          <RequireAuth allowedTypes={['CompanyUser']}>
            <PartnerInstallationsPage />
          </RequireAuth>
        }
      />
      <Route
        path="/partner/systems"
        element={
          <RequireAuth allowedTypes={['CompanyUser']}>
            <PartnerSystemsPage />
          </RequireAuth>
        }
      />
      <Route
        path="/partner/monitoring-access"
        element={
          <RequireAuth allowedTypes={['CompanyUser']}>
            <PartnerMonitoringAccessPage />
          </RequireAuth>
        }
      />
      <Route
        path="/partner/monitoring-data"
        element={
          <RequireAuth allowedTypes={['CompanyUser']}>
            <PartnerMonitoringDataPage />
          </RequireAuth>
        }
      />
      <Route
        path="/partner/maintenance"
        element={
          <RequireAuth allowedTypes={['CompanyUser']}>
            <PartnerMaintenancePage />
          </RequireAuth>
        }
      />
      <Route
        path="/partner/technicians"
        element={
          <RequireAuth allowedTypes={['CompanyUser']}>
            <PartnerTechniciansPage />
          </RequireAuth>
        }
      />
      <Route
        path="/partner/commissions"
        element={
          <RequireAuth allowedTypes={['CompanyUser']}>
            <PartnerCommissionsPage />
          </RequireAuth>
        }
      />
      <Route
        path="/partner/profile"
        element={
          <RequireAuth allowedTypes={['CompanyUser']}>
            <PartnerProfilePage />
          </RequireAuth>
        }
      />
      <Route
        path="/partner/settings"
        element={
          <RequireAuth allowedTypes={['CompanyUser']}>
            <PartnerSettingsPage />
          </RequireAuth>
        }
      />

      {/* Technician Workspace */}
      <Route
        path="/technician"
        element={
          <RequireAuth allowedTypes={['CompanyUser']}>
            <TechnicianWorkspacePage />
          </RequireAuth>
        }
      />

      {/* Platform Admin Portal */}
      <Route
        path="/admin"
        element={
          <RequireAuth allowedTypes={['PlatformAdmin']}>
            <AdminCompaniesPage />
          </RequireAuth>
        }
      />
      <Route
        path="/admin/products"
        element={
          <RequireAuth allowedTypes={['PlatformAdmin']}>
            <AdminProductsPage />
          </RequireAuth>
        }
      />
      <Route
        path="/admin/review-companies"
        element={
          <RequireAuth allowedTypes={['PlatformAdmin']}>
            <AdminReviewCompaniesPage />
          </RequireAuth>
        }
      />
      <Route
        path="/admin/commissions"
        element={
          <RequireAuth allowedTypes={['PlatformAdmin']}>
            <AdminCommissionsPage />
          </RequireAuth>
        }
      />
      <Route
        path="/admin/devices"
        element={
          <RequireAuth allowedTypes={['PlatformAdmin']}>
            <AdminDeviceAssignmentPage />
          </RequireAuth>
        }
      />
      <Route
        path="/admin/complaints"
        element={
          <RequireAuth allowedTypes={['PlatformAdmin']}>
            <AdminComplaintsPage />
          </RequireAuth>
        }
      />
      <Route
        path="/admin/users"
        element={
          <RequireAuth allowedTypes={['PlatformAdmin']}>
            <AdminUsersPage />
          </RequireAuth>
        }
      />
      <Route
        path="/admin/reports"
        element={
          <RequireAuth allowedTypes={['PlatformAdmin']}>
            <AdminReportsAuditPage />
          </RequireAuth>
        }
      />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
        <ChatbotWidget />
        <ToastContainer />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
