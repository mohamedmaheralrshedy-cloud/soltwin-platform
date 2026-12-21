import React from 'react';
import {
  Activity,
  BarChart3,
  Building2,
  ClipboardList,
  Coins,
  LayoutGrid,
  Package,
  Settings,
  Shield,
  Users,
  UserCheck,
  Wrench,
  Zap,
} from 'lucide-react';
import { NavItemConfig, PortalLayout } from '../../components/PortalLayout';
import { useApp } from '../../context/AppContext';

export const PartnerPortalShell: React.FC<{
  breadcrumb: string;
  pageTitle: string;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}> = ({ breadcrumb, pageTitle, headerActions, children }) => {
  const { t, partnerCompany } = useApp();

  const navItems: NavItemConfig[] = [
    { to: '/partner', label: t('navOverview'), icon: LayoutGrid, mobileShortLabel: 'Overview' },
    { to: '/partner/products', label: t('navProducts'), icon: Package, mobileShortLabel: 'Products' },
    { to: '/partner/customers', label: t('navCustomers'), icon: Users, mobileShortLabel: 'Customers' },
    { to: '/partner/orders', label: t('navOrders'), icon: ClipboardList, mobileShortLabel: 'Orders' },
    { to: '/partner/installations', label: t('navInstallations'), icon: Wrench },
    { to: '/partner/systems', label: t('navSolarSystems'), icon: Zap },
    { to: '/partner/monitoring-access', label: t('navMonitoringAccess'), icon: Shield },
    { to: '/partner/monitoring-data', label: t('navMonitoringData'), icon: BarChart3 },
    {
      to: '/partner/maintenance',
      label: t('navMaintenance'),
      icon: Activity,
      mobileShortLabel: 'Maint.',
    },
    { to: '/partner/technicians', label: t('navTechnicians'), icon: UserCheck },
    { to: '/partner/commissions', label: t('navCommissions'), icon: Coins },
    { to: '/partner/profile', label: t('navCompanyProfile'), icon: Building2 },
    { to: '/partner/settings', label: t('navCompanySettings'), icon: Settings },
  ];

  const mobileBottomItems = [navItems[0], navItems[1], navItems[3], navItems[8], navItems[11]];

  return (
    <PortalLayout
      portalSubtitle={t('partnerPortal')}
      breadcrumb={breadcrumb}
      pageTitle={pageTitle}
      navItems={navItems}
      mobileBottomItems={mobileBottomItems}
      headerActions={headerActions}
      profileRoute="/partner/profile"
      userRoleLabel="Company Owner"
      sidebarFooter={
        <div>
          <div className="font-semibold text-[#1D241E] truncate">{partnerCompany.name}</div>
          <div className="text-[11px] text-[#62695E]">
            Type: {partnerCompany.companyType} · {partnerCompany.status}
          </div>
        </div>
      }
    >
      {children}
    </PortalLayout>
  );
};
