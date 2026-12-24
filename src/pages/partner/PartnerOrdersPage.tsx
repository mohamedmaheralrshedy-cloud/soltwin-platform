import React, { useMemo, useState } from 'react';
import { Check, ExternalLink, Languages, MessageCircle, Search } from 'lucide-react';
import { PartnerPortalShell } from './PartnerPortalShell';
import { Modal, StatusBadge, BadgeTone } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { Order, OrderStatus } from '../../types/domain';
import { buildWhatsAppUrl, WHATSAPP_DEFAULT_MESSAGES } from '../../utils/whatsapp';

const STEPPER_STAGES = [
  { num: 1, label: 'Request' },
  { num: 2, label: 'Pricing' },
  { num: 3, label: 'Planning' },
  { num: 4, label: 'Delivery' },
  { num: 5, label: 'Installation' },
  { num: 6, label: 'Handover' },
];

export const PartnerOrdersPage: React.FC = () => {
  const {
    orders,
    users,
    partnerCompany,
    updateOrderStatus,
    sendOrderQuotation,
    language,
    toggleLanguage,
  } = useApp();

  const [query, setQuery] = useState('');
  const [stageFilter, setStageFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [selectedId, setSelectedId] = useState<string>('ORD-2026-412');

  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteAmount, setQuoteAmount] = useState(235000);
  const [depositPct, setDepositPct] = useState(30);
  const [deliveryPct, setDeliveryPct] = useState(50);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (stageFilter !== 'ALL' && o.status !== stageFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          o.id.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerGovernorate.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, stageFilter, query]);

  const selected: Order | undefined = filtered.find((o) => o.id === selectedId) || filtered[0] || orders[0];

  const statusTone = (st: OrderStatus): BadgeTone => {
    if (st === 'CompletedAndHandedOver') return 'green';
    if (st === 'InstallationInProgress' || st === 'ElectricalTesting') return 'forest';
    if (st === 'RejectedByPartner' || st === 'Cancelled') return 'rust';
    if (st === 'ConfirmedAwaitingSurvey') return 'neutral';
    return 'outline';
  };

  const activeStepNumber = (st: OrderStatus) => {
    if (st === 'PendingPartnerConfirmation') return 1;
    if (st === 'PendingCompanyPricing' || st === 'PricedAwaitingCustomerApproval') return 2;
    if (st === 'ConfirmedAwaitingSurvey' || st === 'TechnicalSurveyCompleted') return 3;
    if (st === 'PreparingEquipment' || st === 'EquipmentDispatched') return 4;
    if (
      st === 'InstallationInProgress' ||
      st === 'ElectricalTesting' ||
      st === 'InstalledPendingHandover'
    )
      return 5;
    if (st === 'CompletedAndHandedOver') return 6;
    return 1;
  };

  const handleSendQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const handoverPct = Math.max(0, 100 - depositPct - deliveryPct);
    const milestones: Order['milestones'] = [
      {
        id: `MS-${Date.now()}-1`,
        title: `Deposit (${depositPct}%)`,
        percentage: depositPct,
        amountEgp: Math.round((quoteAmount * depositPct) / 100),
        dueDate: '16 Dec 2026',
        status: 'Due',
      },
      {
        id: `MS-${Date.now()}-2`,
        title: `Equipment Delivery (${deliveryPct}%)`,
        percentage: deliveryPct,
        amountEgp: Math.round((quoteAmount * deliveryPct) / 100),
        dueDate: '26 Dec 2026',
        status: 'Upcoming',
      },
      {
        id: `MS-${Date.now()}-3`,
        title: `Handover (${handoverPct}%)`,
        percentage: handoverPct,
        amountEgp:
          quoteAmount -
          Math.round((quoteAmount * depositPct) / 100) -
          Math.round((quoteAmount * deliveryPct) / 100),
        dueDate: '10 Jan 2027',
        status: 'Upcoming',
      },
    ];
    await sendOrderQuotation(selected.id, quoteAmount, milestones, partnerCompany.name);
    setQuoteModalOpen(false);
  };

  const currentStepNum = selected ? activeStepNumber(selected.status) : 1;

  return (
    <PartnerPortalShell
      breadcrumb="Partner / Orders & quotations"
      pageTitle="Orders, Quotations & Handover"
      headerActions={
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl border border-[#DED7C8] bg-[#F5F2EA] text-xs font-medium">
            State: Live data
          </span>
          <button
            onClick={toggleLanguage}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#DED7C8] bg-white text-xs font-medium"
          >
            <Languages className="w-3.5 h-3.5" />
            {language === 'en' ? 'العربية' : 'EN'}
          </button>
          <span className="px-3 py-1.5 rounded-xl border border-[#DED7C8] bg-[#FAF8F3] text-xs font-mono-num">
            11 Dec 2026
          </span>
        </div>
      }
    >
      <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4 mb-5 space-y-2.5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8 relative">
            <Search className="w-4 h-4 text-[#62695E] absolute start-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search order ref or customer name..."
              className="w-full ps-9 pe-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-xs"
            />
          </div>
          <div className="md:col-span-4">
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value as 'ALL' | OrderStatus)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-xs"
            >
              <option value="ALL">All stages</option>
              <option value="PendingPartnerConfirmation">PendingPartnerConfirmation</option>
              <option value="PendingCompanyPricing">PendingCompanyPricing</option>
              <option value="PricedAwaitingCustomerApproval">PricedAwaitingCustomerApproval</option>
              <option value="ConfirmedAwaitingSurvey">ConfirmedAwaitingSurvey</option>
              <option value="EquipmentDispatched">EquipmentDispatched</option>
              <option value="InstallationInProgress">InstallationInProgress</option>
              <option value="CompletedAndHandedOver">CompletedAndHandedOver</option>
            </select>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#62695E]">
          <span>Showing {filtered.length} orders · Sorted by oldest waiting first</span>
          <span>Customer full name &amp; address unlock after acceptance</span>
        </div>
      </div>

      {!selected ? (
        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-8 text-center text-xs text-[#62695E]">
          No orders matching the current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <div className="xl:col-span-7 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto bg-white">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-[#F5F2EA] border-b border-[#E5DFD3] text-[#62695E]">
                    <th className="p-3 text-start font-semibold">Order ref</th>
                    <th className="p-3 text-start font-semibold">Customer</th>
                    <th className="p-3 text-start font-semibold">Type</th>
                    <th className="p-3 text-start font-semibold">Total</th>
                    <th className="p-3 text-start font-semibold">Status</th>
                    <th className="p-3 text-end font-semibold">Waiting</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5DFD3]">
                  {filtered.map((ord) => {
                    const isSel = ord.id === selected.id;
                    return (
                      <tr
                        key={ord.id}
                        onClick={() => setSelectedId(ord.id)}
                        className={`cursor-pointer transition-colors ${
                          isSel ? 'bg-[#EFECE3]' : 'hover:bg-[#FAF8F3]'
                        }`}
                      >
                        <td className="p-3 font-mono-num font-medium whitespace-nowrap">{ord.id}</td>
                        <td className="p-3">
                          <div className="font-semibold text-[#1D241E]">{ord.customerName}</div>
                          <div className="text-[11px] text-[#62695E]">
                            {ord.customerGovernorate}
                          </div>
                        </td>
                        <td className="p-3">
                          {ord.orderType === 'CompleteSystem'
                            ? 'Complete system'
                            : 'Individual products'}
                        </td>
                        <td className="p-3 font-mono-num whitespace-nowrap">
                          {ord.totalEgp ? (
                            <span className="font-semibold">
                              EGP {ord.totalEgp.toLocaleString()}
                            </span>
                          ) : (
                            <span className="italic text-[#62695E]">Pending pricing</span>
                          )}
                        </td>
                        <td className="p-3">
                          <StatusBadge label={ord.status} tone={statusTone(ord.status)} />
                        </td>
                        <td className="p-3 text-end font-mono-num text-[#62695E]">
                          {ord.waitingDuration}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="xl:col-span-5 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-4">
            <div>
              <div className="text-[11px] font-mono-num text-[#62695E]">
                {selected.id} ·{' '}
                {selected.orderType === 'CompleteSystem'
                  ? 'Complete system'
                  : 'Individual products'}
              </div>
              <h2 className="text-xl font-semibold mt-0.5">
                {selected.customerName}
                {selected.systemCapacityKw ? ` · ${selected.systemCapacityKw} kW` : ''}
              </h2>
              <div className="mt-2 flex items-center gap-2 flex-wrap">
                <StatusBadge
                  label={selected.status}
                  tone={statusTone(selected.status)}
                  icon="clock"
                />
              </div>
              <div className="text-xs text-[#62695E] mt-2">
                Payment status: <strong className="text-[#1D241E]">{selected.paymentStatus}</strong>{' '}
                · <span className="font-mono-num">{selected.createdAt}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {(selected.status === 'PendingPartnerConfirmation' ||
                selected.status === 'PendingCompanyPricing') && (
                <>
                  <button
                    onClick={() => {
                      setQuoteAmount(235000);
                      setQuoteModalOpen(true);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#314B3A] text-white text-xs font-semibold"
                  >
                    Prepare &amp; Send Quotation
                  </button>
                  <button
                    onClick={() =>
                      updateOrderStatus(selected.id, 'RejectedByPartner', partnerCompany.name)
                    }
                    className="px-3.5 py-2 rounded-xl border border-[#A63022] text-[#A63022] bg-white text-xs font-semibold"
                  >
                    Decline Request
                  </button>
                </>
              )}
              {selected.status === 'ConfirmedAwaitingSurvey' && (
                <button
                  onClick={() =>
                    updateOrderStatus(selected.id, 'InstallationInProgress', partnerCompany.name)
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#314B3A] text-white text-xs font-semibold"
                >
                  Start Installation
                </button>
              )}
              {selected.status === 'InstallationInProgress' && (
                <button
                  onClick={() =>
                    updateOrderStatus(selected.id, 'CompletedAndHandedOver', partnerCompany.name)
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#2E6B40] text-white text-xs font-semibold"
                >
                  Complete &amp; Handover
                </button>
              )}
              {(() => {
                const customerRef = users.find((u) => u.id === selected.customerId);
                const customerWaHref = buildWhatsAppUrl(
                  {
                    whatsAppLink: selected.customerWhatsAppLink ?? customerRef?.whatsAppLink,
                    whatsAppNumber: customerRef?.whatsAppNumber,
                  },
                  WHATSAPP_DEFAULT_MESSAGES.partnerOrderFollowUp(
                    selected.customerName,
                    partnerCompany.name,
                    selected.id
                  )
                );
                if (!customerWaHref) return null;
                return (
                  <a
                    href={customerWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#25D366]/40 bg-[#EFFAF2] hover:bg-[#E1F5E7] text-[#1C6B3A] text-xs font-semibold"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp Customer</span>
                  </a>
                );
              })()}
            </div>

            <div className="bg-white border border-[#DED7C8] rounded-xl p-4 space-y-3 text-xs">
              <h3 className="text-sm font-semibold">Site &amp; system requirements</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-[11px] text-[#62695E]">Site type</div>
                  <div className="font-semibold">{selected.siteType}</div>
                </div>
                <div>
                  <div className="text-[11px] text-[#62695E]">Usage purpose</div>
                  <div className="font-semibold">{selected.usagePurpose}</div>
                </div>
                <div>
                  <div className="text-[11px] text-[#62695E]">Governorate</div>
                  <div className="font-semibold">{selected.customerGovernorate}</div>
                </div>
                {selected.gpsCoords && (
                  <div>
                    <div className="text-[11px] text-[#62695E]">GPS coordinates</div>
                    <div className="font-mono-num text-[#314B3A] inline-flex items-center gap-1 underline">
                      {selected.gpsCoords}
                      <ExternalLink className="w-3 h-3" />
                    </div>
                  </div>
                )}
              </div>
              <div>
                <div className="text-[11px] text-[#62695E]">Address</div>
                <div className="font-medium">{selected.siteAddress}</div>
              </div>
              {(selected.targetEnergyKwhYear || selected.avgMonthlyBillEgp) && (
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <div className="text-[11px] text-[#62695E]">Target energy output</div>
                    <div className="font-mono-num font-semibold">
                      {selected.targetEnergyKwhYear?.toLocaleString()} kWh/year
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#62695E]">Avg. monthly electricity bill</div>
                    <div className="font-mono-num font-semibold">
                      EGP {selected.avgMonthlyBillEgp?.toLocaleString()}
                    </div>
                  </div>
                </div>
              )}
              {selected.availableAreaM2 && (
                <div>
                  <div className="text-[11px] text-[#62695E]">Available area</div>
                  <div className="font-mono-num font-semibold">{selected.availableAreaM2} m²</div>
                </div>
              )}
            </div>

            {selected.monitoringConfig && (
              <div className="bg-white border border-[#DED7C8] rounded-xl p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Monitoring configuration</h3>
                  <StatusBadge label={selected.monitoringConfig} tone="neutral" />
                </div>
                <div className="font-mono-num text-[#4E554B]">{selected.stringsSummary}</div>
              </div>
            )}

            {selected.customerNotes && (
              <div className="bg-white border border-[#DED7C8] border-s-4 border-s-[#314B3A] rounded-xl p-4 space-y-1 text-xs">
                <div className="text-[11px] text-[#62695E] italic">Customer notes</div>
                <div className="italic text-[#1D241E]">&ldquo;{selected.customerNotes}&rdquo;</div>
              </div>
            )}

            <div className="bg-white border border-[#DED7C8] rounded-xl p-4 space-y-4 text-xs">
              <h3 className="text-sm font-semibold">Status &amp; history</h3>
              <div className="grid grid-cols-6 gap-1 text-center">
                {STEPPER_STAGES.map((st) => {
                  const done = currentStepNum > st.num;
                  const current = currentStepNum === st.num;
                  return (
                    <div key={st.num} className="flex flex-col items-center gap-1">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center font-semibold text-[11px] ${
                          done
                            ? 'bg-[#2E6B40] text-white'
                            : current
                            ? 'bg-[#FFF8E6] border-2 border-[#D69B2E] text-[#8E5B12]'
                            : 'bg-[#F0ECE1] text-[#62695E]'
                        }`}
                      >
                        {done ? <Check className="w-3.5 h-3.5" /> : st.num}
                      </div>
                      <span className="text-[10px] font-medium truncate w-full">{st.label}</span>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2 pt-2 border-t border-[#E5DFD3]">
                <div className="font-semibold text-[#1D241E]">Activity history</div>
                {selected.activities.map((act) => (
                  <div key={act.id} className="pb-2 border-b border-[#F2EDE2] last:border-none">
                    <div className="font-medium">{act.label}</div>
                    <div className="text-[11px] font-mono-num text-[#62695E]">
                      {act.timestamp} · {act.actor}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <Modal
        open={quoteModalOpen}
        onClose={() => setQuoteModalOpen(false)}
        title={`Prepare Complete-System Quotation (${selected?.id || ''})`}
        subtitle={`Customer: ${selected?.customerName || ''} · Define total price & payment milestones`}
      >
        <form onSubmit={handleSendQuote} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold mb-1">Total Quoted Price (EGP)</label>
            <input
              type="number"
              value={quoteAmount}
              onChange={(e) => setQuoteAmount(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white font-mono-num text-sm"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold mb-1">Deposit (%)</label>
              <input
                type="number"
                value={depositPct}
                onChange={(e) => setDepositPct(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white font-mono-num"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Delivery (%)</label>
              <input
                type="number"
                value={deliveryPct}
                onChange={(e) => setDeliveryPct(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white font-mono-num"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Handover (%)</label>
              <input
                disabled
                value={Math.max(0, 100 - depositPct - deliveryPct)}
                className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-[#F5F2EA] font-mono-num"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setQuoteModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#DED7C8]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#314B3A] text-white font-semibold"
            >
              Send Quotation to Customer
            </button>
          </div>
        </form>
      </Modal>
    </PartnerPortalShell>
  );
};
