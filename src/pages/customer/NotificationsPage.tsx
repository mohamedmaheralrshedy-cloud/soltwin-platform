import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCheck, FileText, Shield, Truck, Users, Zap } from 'lucide-react';
import { CustomerPortalShell } from './CustomerPortalShell';
import { StatusBadge } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { NotificationItem } from '../../types/domain';

export const NotificationsPage: React.FC = () => {
  const { notifications, markAllNotificationsRead, markNotificationRead } = useApp();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'all' | 'unread' | 'monitoring' | 'orders'>('all');

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === 'unread') return !n.read;
      if (filter === 'monitoring')
        return (
          n.type === 'SystemAlert' ||
          n.type === 'DataAccessRequest' ||
          n.type === 'MaintenanceUpdate'
        );
      if (filter === 'orders')
        return (
          n.type === 'QuotationUpdate' || n.type === 'OrderUpdate' || n.type === 'DeliveryUpdate'
        );
      return true;
    });
  }, [notifications, filter]);

  const iconFor = (item: NotificationItem) => {
    if (item.type === 'SystemAlert') return { Icon: AlertTriangle, bg: 'bg-[#D69B2E] text-white' };
    if (item.type === 'DataAccessRequest') return { Icon: Shield, bg: 'bg-[#314B3A] text-white' };
    if (item.type === 'QuotationUpdate') return { Icon: FileText, bg: 'bg-[#2E6B40] text-white' };
    if (item.type === 'MaintenanceUpdate') return { Icon: Users, bg: 'bg-[#466350] text-white' };
    if (item.type === 'DeliveryUpdate')
      return { Icon: Truck, bg: 'bg-white border border-[#DED7C8] text-[#4E554B]' };
    return { Icon: Zap, bg: 'bg-white border border-[#DED7C8] text-[#4E554B]' };
  };

  return (
    <CustomerPortalShell
      breadcrumb="SolTwin Customer / Activity"
      pageTitle="Notifications & System Alerts"
      headerActions={
        <button
          onClick={markAllNotificationsRead}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#1D241E]/25 bg-white hover:bg-[#F5F2EA] text-xs font-semibold"
        >
          <CheckCheck className="w-3.5 h-3.5" />
          Mark all read
        </button>
      }
    >
      <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-3.5 mb-5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: `All (${notifications.length})` },
            { id: 'unread', label: `Unread (${unreadCount})` },
            { id: 'monitoring', label: 'Monitoring & AI' },
            { id: 'orders', label: 'Orders & Quotes' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id as typeof filter)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold ${
                filter === f.id
                  ? 'bg-[#314B3A] text-white'
                  : 'bg-white border border-[#DED7C8] text-[#1D241E]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <span className="text-[11px] font-mono-num text-[#62695E]">Synced: 11 Dec 2026, 11:05</span>
      </div>

      <div className="space-y-3">
        {filtered.map((n) => {
          const { Icon, bg } = iconFor(n);
          return (
            <div
              key={n.id}
              className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${bg}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-semibold text-[#1D241E]">{n.title}</h3>
                    {!n.read && n.badgeText && (
                      <StatusBadge label={n.badgeText} tone={n.badgeTone || 'amber'} />
                    )}
                  </div>
                  <p className="text-xs text-[#4E554B] mt-1">{n.message}</p>
                  <div className="text-[11px] font-mono-num text-[#62695E] mt-1">{n.timestamp}</div>
                </div>
              </div>

              <div className="shrink-0">
                {n.actionLabel && n.actionRoute ? (
                  <button
                    onClick={async () => {
                      await markNotificationRead(n.id);
                      navigate(n.actionRoute!);
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold ${
                      !n.read && (n.type === 'SystemAlert' || n.type === 'DataAccessRequest')
                        ? 'bg-[#314B3A] text-white hover:bg-[#253A2C]'
                        : 'bg-white border border-[#DED7C8] text-[#1D241E] hover:bg-[#FAF8F3]'
                    }`}
                  >
                    {n.actionLabel}
                  </button>
                ) : (
                  <span className="text-xs text-[#62695E]">Read</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </CustomerPortalShell>
  );
};
