import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, ClipboardList, Info, Search, Shield, Users, Wrench } from 'lucide-react';
import { PartnerPortalShell } from './PartnerPortalShell';
import { StatusBadge } from '../../components/ui';
import { useApp } from '../../context/AppContext';

export const PartnerOverviewPage: React.FC = () => {
  const { partnerCompany, orders, maintenanceRequests, dataAccessRequests } = useApp();
  const navigate = useNavigate();

  const pendingPricing = orders.filter(
    (o) => o.status === 'PendingPartnerConfirmation' || o.status === 'PendingCompanyPricing'
  ).length;
  const activeInstallations = orders.filter(
    (o) =>
      o.status === 'InstallationInProgress' ||
      o.status === 'ConfirmedAwaitingSurvey' ||
      o.status === 'EquipmentDispatched'
  ).length;
  const pendingAccess = dataAccessRequests.filter((d) => d.status === 'Pending').length;

  const monthlyBars = [
    { month: 'Jul', val: 44, tone: 'bg-[#314B3A]' },
    { month: 'Aug', val: 64, tone: 'bg-[#314B3A]' },
    { month: 'Sep', val: 76, tone: 'bg-[#314B3A]' },
    { month: 'Oct', val: 88, tone: 'bg-[#7A916E]' },
    { month: 'Nov', val: 96, tone: 'bg-[#314B3A]' },
    { month: 'Dec', val: 74, tone: 'bg-[#D69B2E]' },
  ];

  return (
    <PartnerPortalShell
      breadcrumb="SolTwin Partner / Overview"
      pageTitle="Operational Overview"
      headerActions={
        <div className="flex items-center gap-2.5">
          <div className="relative hidden sm:block">
            <Search className="w-3.5 h-3.5 text-[#62695E] absolute start-3 top-1/2 -translate-y-1/2" />
            <input
              placeholder="Search orders, systems, customers..."
              onKeyDown={(e) => {
                if (e.key === 'Enter') navigate('/partner/orders');
              }}
              className="ps-8 pe-3 py-1.5 rounded-xl border border-[#DED7C8] bg-[#FAF8F3] text-xs w-52"
            />
          </div>
          <span className="text-xs font-mono-num text-[#62695E] hidden lg:inline">11 Dec 2026</span>
          <button
            onClick={() => navigate('/partner/orders')}
            className="relative p-2 rounded-xl border border-[#DED7C8] bg-white"
            aria-label="Alerts"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute -top-1 -end-1 w-4 h-4 rounded-full bg-[#E2A83B] text-white text-[10px] font-bold flex items-center justify-center">
              3
            </span>
          </button>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="bg-[#FAF8F3] border border-[#E5DFD3] rounded-2xl px-4 py-3 text-xs text-[#4E554B] flex items-start gap-2.5">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#314B3A]" />
          <div>
            Operational workspace for <strong>{partnerCompany.name}</strong> (EGP). SolTwin connects
            customers to partners; partners handle sales, installation, and maintenance.
            <div className="font-mono-num text-[11px] text-[#62695E] mt-0.5">
              Last updated: 11 Dec 2026, 13:30
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs text-[#62695E]">
              <span>Total Customers</span>
              <Users className="w-4 h-4" />
            </div>
            <div className="text-3xl font-bold font-mono-num mt-2">48</div>
            <div className="text-[11px] text-[#62695E] mt-1">
              Registered residential, farm &amp; commercial sites
            </div>
          </div>

          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs text-[#62695E]">
              <span>Active Orders</span>
              <ClipboardList className="w-4 h-4" />
            </div>
            <div className="text-3xl font-bold font-mono-num mt-2">{orders.length + 6}</div>
            <div className="text-[11px] text-[#62695E] mt-1">
              Individual product &amp; complete-system orders
            </div>
          </div>

          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs text-[#62695E]">
              <span>Pending Quotation Requests</span>
              <StatusBadge label="Action needed" tone="amber" />
            </div>
            <div className="text-3xl font-bold font-mono-num mt-2">{pendingPricing + 3}</div>
            <div className="text-[11px] text-[#62695E] mt-1">
              Awaiting itemized EGP pricing &amp; survey
            </div>
          </div>

          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs text-[#62695E]">
              <span>Active Installations</span>
              <Wrench className="w-4 h-4" />
            </div>
            <div className="text-3xl font-bold font-mono-num mt-2">{activeInstallations + 4}</div>
            <div className="text-[11px] text-[#62695E] mt-1">
              In-progress mounting, wiring &amp; testing
            </div>
          </div>

          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs text-[#62695E]">
              <span>Open Maintenance Requests</span>
              <StatusBadge label="2 Urgent" tone="rust" />
            </div>
            <div className="text-3xl font-bold font-mono-num mt-2">
              {maintenanceRequests.filter((m) => m.status !== 'Completed').length + 6}
            </div>
            <div className="text-[11px] text-[#62695E] mt-1">
              New, diagnosed &amp; scheduled service tickets
            </div>
          </div>

          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs text-[#62695E]">
              <span>Pending Data Access Requests</span>
              <Shield className="w-4 h-4" />
            </div>
            <div className="text-3xl font-bold font-mono-num mt-2">{pendingAccess + 3}</div>
            <div className="text-[11px] text-[#62695E] mt-1">
              Awaiting explicit customer consent approval
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-semibold">Monthly Order Activity</h2>
                <p className="text-xs text-[#62695E]">
                  Individual product orders vs. complete solar systems
                </p>
              </div>
              <span className="text-xs font-mono-num text-[#62695E]">Jul – Dec 2026</span>
            </div>

            <div className="mt-6 flex items-end justify-around gap-3 h-40 border-b border-[#DED7C8] px-4">
              {monthlyBars.map((b) => (
                <div key={b.month} className="flex flex-col items-center gap-2 flex-1 max-w-[44px]">
                  <div
                    className={`w-full rounded-t-lg ${b.tone} transition-all`}
                    style={{ height: `${b.val}%` }}
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-around px-4 pt-2 text-[11px] font-mono-num text-[#62695E]">
              {monthlyBars.map((b) => (
                <span key={b.month}>{b.month}</span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-4">
            <h2 className="text-base font-semibold">Installation &amp; Maintenance Pipeline</h2>
            {[
              { label: 'Technical Survey & Equipment Prep', count: '4 orders', pct: 55, tone: 'bg-[#7A916E]' },
              { label: 'Installation In Progress / Testing', count: '3 orders', pct: 42, tone: 'bg-[#314B3A]' },
              { label: 'Maintenance: Dust & Sensor Faults', count: '6 tickets', pct: 78, tone: 'bg-[#D69B2E]' },
              { label: 'Maintenance: Inverter / Wiring', count: '3 tickets', pct: 35, tone: 'bg-[#C2601F]' },
            ].map((row) => (
              <div key={row.label} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-medium">{row.label}</span>
                  <span className="font-mono-num text-[#62695E]">{row.count}</span>
                </div>
                <div className="h-2 bg-[#E5DFD3] rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${row.tone}`} style={{ width: `${row.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Recent Operational Activities</h2>
            <button
              onClick={() => navigate('/partner/orders')}
              className="text-xs font-semibold text-[#314B3A] hover:underline"
            >
              View all orders
            </button>
          </div>
          <div className="divide-y divide-[#E5DFD3] text-xs">
            <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <StatusBadge label="Pending Pricing" tone="amber" />
                <span>
                  Complete 12 kW Hybrid System request from <strong>Mohamed Maher</strong> (Nag
                  Hammadi, Qena)
                </span>
              </div>
              <span className="font-mono-num text-[#62695E]">10 Dec 2026, 12:45</span>
            </div>
            <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <StatusBadge label="Approved" tone="green" />
                <span>
                  Data Access Request <strong>DAR-208</strong> approved by{' '}
                  <strong>Hassan El-Gamal</strong> (SensorReadings + PanelImages)
                </span>
              </div>
              <span className="font-mono-num text-[#62695E]">10 Dec 2026, 11:20</span>
            </div>
            <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <StatusBadge label="Warning Alert" tone="rust" />
                <span>
                  System <strong>SYS-104 (Fayoum Farm)</strong> flagged DustAccumulation ·
                  Technician visit requested
                </span>
              </div>
              <span className="font-mono-num text-[#62695E]">10 Dec 2026, 09:15</span>
            </div>
          </div>
        </div>
      </div>
    </PartnerPortalShell>
  );
};
