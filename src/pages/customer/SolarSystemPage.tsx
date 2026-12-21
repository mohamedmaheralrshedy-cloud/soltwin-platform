import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, ShieldCheck, Wrench } from 'lucide-react';
import { CustomerPortalShell } from './CustomerPortalShell';
import { Modal, StatusBadge } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { MaintenancePriority, ProblemCategory } from '../../types/domain';

export const SolarSystemPage: React.FC = () => {
  const {
    solarSystems,
    maintenanceRequests,
    submitMaintenanceRequest,
    respondMaintenanceQuotation,
    setActiveCheckoutTarget,
  } = useApp();
  const navigate = useNavigate();

  const system = solarSystems[0];
  const [modalOpen, setModalOpen] = useState(false);
  const [category, setCategory] = useState<ProblemCategory>('Dust');
  const [priority, setPriority] = useState<MaintenancePriority>('High');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isWarrantyClaim, setIsWarrantyClaim] = useState(false);

  if (!system) {
    return (
      <CustomerPortalShell breadcrumb="SolTwin Customer / My Installation" pageTitle="Solar System">
        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-8 text-center text-xs text-[#62695E]">
          No commissioned solar system found on your account yet.
        </div>
      </CustomerPortalShell>
    );
  }

  const systemTickets = maintenanceRequests.filter((m) => m.systemId === system.id);

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await submitMaintenanceRequest({
      systemId: system.id,
      category,
      priority,
      title,
      description,
      isWarrantyClaim,
    });
    setModalOpen(false);
    setTitle('');
    setDescription('');
  };

  return (
    <CustomerPortalShell
      breadcrumb="SolTwin Customer / My Installation"
      pageTitle={`Solar System Specifications (${system.id})`}
      headerActions={
        <button
          onClick={() => navigate('/customer/monitoring')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white text-xs font-semibold"
        >
          <Activity className="w-3.5 h-3.5" />
          Live Monitoring
        </button>
      }
    >
      <div className="space-y-5">
        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 flex flex-col lg:flex-row gap-5">
          <div className="w-full lg:w-64 h-44 rounded-xl overflow-hidden border border-[#DED7C8] bg-gradient-to-br from-[#2B4232] via-[#3A5A46] to-[#C98A2B]/40 relative shrink-0 flex items-end p-3">
            <svg viewBox="0 0 220 120" className="absolute inset-0 w-full h-full opacity-90">
              <defs>
                <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#94B5CE" />
                  <stop offset="100%" stopColor="#EBD8B7" />
                </linearGradient>
              </defs>
              <rect width="220" height="120" fill="url(#sky)" />
              <circle cx="178" cy="28" r="14" fill="#F4C150" />
              <path d="M0 95 Q60 72 130 88 T220 82 L220 120 L0 120 Z" fill="#C7B697" />
              <polygon
                points="38,52 175,32 195,88 26,95"
                fill="#1E3548"
                stroke="#D8E1E8"
                strokeWidth="2"
              />
              <line x1="72" y1="47" x2="66" y2="93" stroke="#7FA1BE" strokeWidth="1" />
              <line x1="108" y1="42" x2="108" y2="91" stroke="#7FA1BE" strokeWidth="1" />
              <line x1="142" y1="37" x2="152" y2="90" stroke="#7FA1BE" strokeWidth="1" />
              <line x1="32" y1="73" x2="185" y2="60" stroke="#7FA1BE" strokeWidth="1" />
            </svg>
            <span className="relative z-10 text-[10px] font-mono-num bg-black/55 text-white px-2 py-0.5 rounded-md">
              {system.id} · {system.governorate}
            </span>
          </div>

          <div className="flex-1 flex flex-col justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
              <div>
                <div className="text-[11px] font-mono-num text-[#62695E]">
                  SYSTEM ID: {system.id}
                </div>
                <h2 className="text-xl font-semibold text-[#1D241E] mt-0.5">{system.title}</h2>
                <p className="text-xs text-[#4E554B] mt-1">
                  Installed by <strong>{system.solarPartnerName}</strong> at {system.siteAddress}.
                  Commissioned on {system.commissionedDate}.
                </p>
              </div>
              <StatusBadge
                label={`Operational · ${system.uptimePercent}% Uptime`}
                tone="green"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-[#E5DFD3]">
              <div>
                <div className="text-[11px] text-[#62695E]">Total Panels</div>
                <div className="text-base font-semibold font-mono-num mt-0.5">
                  {system.totalPanels} Panels
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#62695E]">Array Layout</div>
                <div className="text-base font-semibold font-mono-num mt-0.5">
                  {system.arrayLayout}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#62695E]">Battery Bank</div>
                <div className="text-base font-semibold font-mono-num mt-0.5">
                  {system.batteryBankKwh} kWh
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#62695E]">Lifetime Yield</div>
                <div className="text-base font-semibold font-mono-num mt-0.5">
                  {system.lifetimeYieldKwh.toLocaleString()} kWh
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5">
            <h3 className="text-base font-semibold mb-3">Installed Hardware &amp; Warranties</h3>
            <div className="divide-y divide-[#E5DFD3]">
              {system.hardwareItems.map((hw) => (
                <div key={hw.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-[#1D241E]">{hw.name}</div>
                    <div className="text-xs text-[#62695E] mt-0.5">{hw.details}</div>
                  </div>
                  <span className="text-xs font-medium text-[#2E6B40] whitespace-nowrap">
                    {hw.badgeText}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-3">
            <h3 className="text-base font-semibold">Maintenance &amp; Support</h3>
            {systemTickets.map((tkt) => (
              <div
                key={tkt.id}
                className="bg-white border border-[#DED7C8] rounded-xl p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold font-mono-num">
                    {tkt.id} · {tkt.status}
                    {tkt.isWarrantyClaim ? ' (Warranty)' : ''}
                  </span>
                  {tkt.scheduledDate ? (
                    <StatusBadge
                      label={tkt.scheduledDate}
                      tone={tkt.status === 'Completed' ? 'neutral' : 'amber'}
                    />
                  ) : (
                    <StatusBadge label={tkt.priority} tone="outline" />
                  )}
                </div>
                <p className="text-xs text-[#4E554B]">{tkt.description || tkt.title}</p>

                {tkt.quotationStatus === 'Sent' && tkt.quotationEgp !== undefined && (
                  <div className="pt-2 border-t border-[#E5DFD3] flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono-num font-semibold">
                      Quote: EGP {tkt.quotationEgp.toLocaleString()}
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => respondMaintenanceQuotation(tkt.id, false)}
                        className="px-2.5 py-1 rounded-lg border border-[#DED7C8] text-[11px] font-semibold"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => {
                          setActiveCheckoutTarget({
                            purpose: 'MaintenanceService',
                            maintenanceId: tkt.id,
                            title: tkt.title,
                            partnerName: tkt.companyName,
                            amountEgp: tkt.quotationEgp!,
                            milestoneLabel: 'Maintenance Service Quote',
                          });
                          navigate('/customer/payments/checkout');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#314B3A] text-white text-[11px] font-semibold"
                      >
                        Approve &amp; Pay
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}

            <button
              onClick={() => setModalOpen(true)}
              className="w-full py-2.5 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <Wrench className="w-3.5 h-3.5" />
              Request Maintenance Visit / Warranty Claim
            </button>
          </div>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Submit Maintenance Request or Warranty Claim"
        subtitle={`System ${system.id} · Partner: ${system.solarPartnerName}`}
      >
        <form onSubmit={handleSubmitTicket} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Problem category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProblemCategory)}
                className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs"
              >
                <option value="Dust">Dust</option>
                <option value="PanelDamage">PanelDamage</option>
                <option value="Wiring">Wiring</option>
                <option value="Inverter">Inverter</option>
                <option value="Shading">Shading</option>
                <option value="SensorFault">SensorFault</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as MaintenancePriority)}
                className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Issue title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., String 2 panel cleaning or inverter fault inspection"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-xs"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe abnormal sensor readings, AI vision alerts, or physical symptoms..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-xs"
            />
          </div>

          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={isWarrantyClaim}
              onChange={(e) => setIsWarrantyClaim(e.target.checked)}
              className="accent-[#314B3A]"
            />
            <ShieldCheck className="w-4 h-4 text-[#2E6B40]" />
            <span>Submit as Warranty Claim (subject to partner/manufacturer coverage)</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#DED7C8] text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#314B3A] text-white text-xs font-semibold"
            >
              Submit Request
            </button>
          </div>
        </form>
      </Modal>
    </CustomerPortalShell>
  );
};
