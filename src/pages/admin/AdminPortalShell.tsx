import React from 'react';
import {
  Building2,
  ClipboardCheck,
  Coins,
  Cpu,
  FileBarChart2,
  LifeBuoy,
  PackageCheck,
  Users,
} from 'lucide-react';
import { NavItemConfig, PortalLayout } from '../../components/PortalLayout';
import { useApp } from '../../context/AppContext';
import { AdminRole } from '../../types/domain';

export const AdminPortalShell: React.FC<{
  breadcrumb: string;
  pageTitle: string;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}> = ({ breadcrumb, pageTitle, headerActions, children }) => {
  const { t, companies, currentUser } = useApp();
  const pendingCompaniesCount = companies.filter((c) => c.status === 'Pending').length;
  const adminRole: AdminRole = currentUser?.adminRole || 'SuperAdmin';

  const portalLabel =
    adminRole === 'SupportAdmin'
      ? t('supportAdminPortal')
      : adminRole === 'FinancialAdmin'
      ? t('financialAdminPortal')
      : t('adminPortal');

  const navItems: NavItemConfig[] = [
    {
      to: '/admin',
      label: t('navMonitoringCompanies'),
      icon: Building2,
      mobileShortLabel: 'Companies',
    },
    {
      to: '/admin/products',
      label: t('navMonitoringProducts'),
      icon: PackageCheck,
      mobileShortLabel: 'Products',
    },
    {
      to: '/admin/review-companies',
      label: t('navReviewCompanies'),
      icon: ClipboardCheck,
      badge: pendingCompaniesCount,
      badgeTone: 'amber',
      mobileShortLabel: 'Review',
    },
    {
      to: '/admin/commissions',
      label: t('navCompanyCommissions'),
      icon: Coins,
      mobileShortLabel: 'Comm.',
    },
    {
      to: '/admin/devices',
      label: t('navDeviceAssignment'),
      icon: Cpu,
      mobileShortLabel: 'Devices',
    },
    {
      to: '/admin/complaints',
      label: t('navComplaints'),
      icon: LifeBuoy,
    },
    {
      to: '/admin/users',
      label: t('navUsersRoles'),
      icon: Users,
    },
    {
      to: '/admin/reports',
      label: t('navReportsAudit'),
      icon: FileBarChart2,
    },
  ];

  const mobileBottomItems = [navItems[0], navItems[1], navItems[2], navItems[3], navItems[4]];

  return (
    <PortalLayout
      portalSubtitle={portalLabel}
      breadcrumb={breadcrumb}
      pageTitle={pageTitle}
      navItems={navItems}
      mobileBottomItems={mobileBottomItems}
      headerActions={headerActions}
      profileRoute="/admin/users"
      userRoleLabel={adminRole}
      sidebarFooter={
        <div>
          <div className="font-semibold text-[#1D241E]">SolTwin Platform</div>
          <div className="text-[11px] text-[#62695E]">Governance Console</div>
        </div>
      }
    >
      {children}
    </PortalLayout>
  );
};
