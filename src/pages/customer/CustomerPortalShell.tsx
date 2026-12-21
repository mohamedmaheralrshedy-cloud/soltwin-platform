import React from 'react';
import {
  Activity,
  Bell,
  CreditCard,
  GitCompare,
  LifeBuoy,
  Settings,
  ShoppingCart,
  Store,
  Sun,
  User,
} from 'lucide-react';
import { NavItemConfig, PortalLayout } from '../../components/PortalLayout';
import { useApp } from '../../context/AppContext';

export const CustomerPortalShell: React.FC<{
  breadcrumb: string;
  pageTitle: string;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}> = ({ breadcrumb, pageTitle, headerActions, children }) => {
  const { t, cart, notifications, quotations, currentUser } = useApp();
  const unreadCount = notifications.filter((n) => !n.read).length;
  const activeQuoteGroups = new Set(
    quotations
      .filter((q) => q.status === 'Sent' || q.status === 'PendingPricing')
      .map((q) => q.requestGroupId)
  ).size;
  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  const navItems: NavItemConfig[] = [
    { to: '/customer', label: t('navBrowseCompanies'), icon: Store, mobileShortLabel: 'Browse' },
    {
      to: '/customer/requests',
      label: t('navMyRequests'),
      icon: GitCompare,
      badge: activeQuoteGroups,
      badgeTone: 'neutral',
      mobileShortLabel: 'Quotes',
    },
    { to: '/customer/payments', label: t('navPayments'), icon: CreditCard, mobileShortLabel: 'Pay' },
    {
      to: '/customer/cart',
      label: t('navCart'),
      icon: ShoppingCart,
      badge: cartCount,
      badgeTone: 'amber',
      mobileShortLabel: 'Cart',
    },
    { to: '/customer/solar-system', label: t('navSolarSystem'), icon: Sun, mobileShortLabel: 'System' },
    {
      to: '/customer/monitoring',
      label: t('navMonitoring'),
      icon: Activity,
      mobileShortLabel: 'Monitor',
    },
    {
      to: '/customer/notifications',
      label: t('navNotifications'),
      icon: Bell,
      badge: unreadCount,
      badgeTone: 'amber',
      mobileShortLabel: 'Alerts',
    },
    { to: '/customer/support', label: t('navSupport'), icon: LifeBuoy },
    { to: '/customer/profile', label: t('navProfile'), icon: User },
    { to: '/customer/settings', label: t('navSettings'), icon: Settings },
  ];

  const mobileBottomItems = [navItems[0], navItems[3], navItems[4], navItems[5], navItems[6]];

  return (
    <PortalLayout
      portalSubtitle={t('customerPortal')}
      breadcrumb={breadcrumb}
      pageTitle={pageTitle}
      navItems={navItems}
      mobileBottomItems={mobileBottomItems}
      headerActions={headerActions}
      profileRoute="/customer/profile"
      userRoleLabel="Customer"
      sidebarFooter={
        <div>
          <div className="font-semibold text-[#1D241E]">{currentUser?.name || 'Nadia Mansour'}</div>
          <div className="text-[11px] text-[#62695E]">
            Residential · {currentUser?.governorate || '6th of October'}
          </div>
        </div>
      }
    >
      {children}
    </PortalLayout>
  );
};
