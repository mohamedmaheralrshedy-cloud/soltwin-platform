import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Languages, MessageCircle, MessageSquare, Package, Plus } from 'lucide-react';
import { CustomerPortalShell } from './CustomerPortalShell';
import { Modal, StatusBadge } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { SystemQuotation } from '../../types/domain';
import { buildWhatsAppUrl, WHATSAPP_DEFAULT_MESSAGES } from '../../utils/whatsapp';

export const RequestsQuotationsPage: React.FC = () => {
  const {
    companies,
    quotations,
    orders,
    acceptQuotation,
    submitCounterOffer,
    requestNewQuote,
    setActiveCheckoutTarget,
    language,
    toggleLanguage,
  } = useApp();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'quotations' | 'orders'>('quotations');
  const [sortBy, setSortBy] = useState<'lowest' | 'fastest'>('lowest');
  const [previewEmpty, setPreviewEmpty] = useState(false);

  const [counterTarget, setCounterTarget] = useState<SystemQuotation | null>(null);
  const [counterNote, setCounterNote] = useState('');

  const groups = useMemo(() => {
    if (previewEmpty) return [];
    const map = new Map<string, SystemQuotation[]>();
    quotations.forEach((q) => {
      const list = map.get(q.requestGroupId) || [];
      list.push(q);
      map.set(q.requestGroupId, list);
    });
    return Array.from(map.entries()).map(([groupId, items]) => {
      const sorted = [...items].sort((a, b) => {
        if (sortBy === 'lowest') {
          return (a.totalEgp ?? Number.MAX_SAFE_INTEGER) - (b.totalEgp ?? Number.MAX_SAFE_INTEGER);
        }
        return a.responseTimeLabel.localeCompare(b.responseTimeLabel);
      });
      return {
        groupId,
        title: sorted[0]?.systemTitle,
        subtitle: sorted[0]?.systemSubtitle,
        items: sorted,
      };
    });
  }, [quotations, sortBy, previewEmpty]);

  const handleAccept = async (qtId: string) => {
    const order = await acceptQuotation(qtId);
    if (order) navigate('/customer/payments/checkout');
  };

  return (
    <CustomerPortalShell
      breadcrumb="SolTwin Customer / My Requests & Quotations"
      pageTitle="My Requests & Quotation Comparison"
      headerActions={
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPreviewEmpty((v) => !v)}
            className="px-3 py-2 rounded-xl border border-[#DED7C8] bg-[#F5F2EA] text-xs font-medium"
          >
            {previewEmpty ? 'Restore live quotes' : 'Preview empty state'}
          </button>
          <button
            onClick={() => navigate('/customer/request-system')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#1D241E]/25 bg-white hover:bg-[#F5F2EA] text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            Request another company
          </button>
          <button
            onClick={toggleLanguage}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs font-medium"
          >
            <Languages className="w-3.5 h-3.5" />
            {language === 'en' ? 'العربية' : 'EN'}
          </button>
        </div>
      }
    >
      <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4 mb-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setTab('quotations')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold ${
              tab === 'quotations'
                ? 'bg-[#314B3A] text-white'
                : 'bg-white border border-[#DED7C8] text-[#1D241E]'
            }`}
          >
            Quotation Comparison ({groups.length})
          </button>
          <button
            onClick={() => setTab('orders')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold ${
              tab === 'orders'
                ? 'bg-[#314B3A] text-white'
                : 'bg-white border border-[#DED7C8] text-[#1D241E]'
            }`}
          >
            Track Orders &amp; Installation ({orders.length})
          </button>
        </div>

        {tab === 'quotations' && (
          <div className="flex items-center gap-3 text-xs text-[#62695E]">
            <span>Requests are grouped by system. You can accept one quotation per system.</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'lowest' | 'fastest')}
              className="px-3 py-1.5 rounded-xl border border-[#DED7C8] bg-white text-[#1D241E] font-medium"
            >
              <option value="lowest">Lowest total</option>
              <option value="fastest">Fastest response</option>
            </select>
          </div>
        )}
      </div>

      {tab === 'quotations' ? (
        groups.length === 0 ? (
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-10 text-center space-y-3">
            <h3 className="text-base font-semibold">No active quotation requests</h3>
            <p className="text-xs text-[#62695E] max-w-md mx-auto">
              Submit a complete solar or monitoring system request to receive and compare itemized
              quotations from verified partners.
            </p>
            <button
              onClick={() => {
                setPreviewEmpty(false);
                navigate('/customer/request-system');
              }}
              className="px-4 py-2 rounded-xl bg-[#314B3A] text-white text-xs font-semibold"
            >
              Request Complete System
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {groups.map((grp) => {
              const receivedCount = grp.items.filter(
                (i) => i.status === 'Sent' || i.status === 'Approved'
              ).length;
              const hasIssues = grp.items.some(
                (i) => i.status === 'Expired' || i.status === 'Rejected'
              );
              return (
                <div
                  key={grp.groupId}
                  className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl overflow-hidden"
                >
                  <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E5DFD3]">
                    <div>
                      <h2 className="text-base font-semibold text-[#1D241E]">{grp.title}</h2>
                      <p className="text-xs text-[#62695E] mt-0.5">{grp.subtitle}</p>
                    </div>
                    <StatusBadge
                      label={
                        hasIssues
                          ? 'Action needed · 1 expired, 1 declined'
                          : `Waiting for quotations (${receivedCount} of ${grp.items.length} received)`
                      }
                      tone="outline"
                    />
                  </div>

                  <div className="overflow-x-auto bg-white">
                    <table className="w-full text-xs border-collapse min-w-[680px]">
                      <thead>
                        <tr className="border-b border-[#E5DFD3] bg-[#FAF8F3]">
                          <th className="p-3.5 text-start font-medium text-[#62695E] w-44">
                            Comparison detail
                          </th>
                          {grp.items.map((item) => (
                            <th key={item.id} className="p-3.5 text-start align-top">
                              <div className="text-sm font-semibold text-[#1D241E]">
                                {item.companyName}
                              </div>
                              <div className="text-[11px] font-normal text-[#62695E] mt-0.5">
                                {item.companySpecialty} · ★ {item.companyRating}
                              </div>
                              <div className="text-[11px] font-normal text-[#62695E]">
                                {item.responseTimeLabel}
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5DFD3]">
                        <tr>
                          <td className="p-3.5 font-medium text-[#62695E]">Total (EGP)</td>
                          {grp.items.map((item) => (
                            <td key={item.id} className="p-3.5 font-mono-num text-sm font-bold">
                              {item.totalEgp
                                ? `EGP ${item.totalEgp.toLocaleString()}`
                                : item.status === 'PendingPricing'
                                ? `Waiting for ${item.companyName}`
                                : '—'}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="p-3.5 font-medium text-[#62695E]">Line-item summary</td>
                          {grp.items.map((item) => (
                            <td
                              key={item.id}
                              className={`p-3.5 leading-relaxed ${
                                item.status === 'Rejected' ? 'text-[#A63022]' : 'text-[#1D241E]'
                              }`}
                            >
                              {item.lineItemSummary}
                              {item.counterOfferNote && (
                                <div className="mt-1 text-[11px] text-[#314B3A] font-medium">
                                  Counter-offer: {item.counterOfferNote}
                                </div>
                              )}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="p-3.5 font-medium text-[#62695E]">Milestones</td>
                          {grp.items.map((item) => (
                            <td key={item.id} className="p-3.5">
                              {item.milestonesSummary}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="p-3.5 font-medium text-[#62695E]">Validity date</td>
                          {grp.items.map((item) => (
                            <td key={item.id} className="p-3.5 font-mono-num">
                              {item.validityDate || '—'}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="p-3.5 font-medium text-[#62695E]">Status</td>
                          {grp.items.map((item) => (
                            <td key={item.id} className="p-3.5">
                              {item.status === 'Sent' && <StatusBadge label="Quoted" tone="neutral" />}
                              {item.status === 'Approved' && (
                                <StatusBadge label="Accepted" tone="green" icon="check" />
                              )}
                              {item.status === 'PendingPricing' && (
                                <StatusBadge label="Waiting" tone="outline" icon="clock" />
                              )}
                              {item.status === 'Expired' && (
                                <StatusBadge label="Expired" tone="neutral" icon="clock" />
                              )}
                              {item.status === 'Rejected' && (
                                <StatusBadge label="Declined by company" tone="rust" icon="error" />
                              )}
                              {item.status === 'Cancelled' && (
                                <StatusBadge label="Superseded" tone="neutral" />
                              )}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="p-3.5 font-medium text-[#62695E]">Action</td>
                          {grp.items.map((item) => {
                            const companyRef = companies.find((c) => c.id === item.companyId);
                            const waHref = buildWhatsAppUrl(
                              {
                                whatsAppLink:
                                  item.companyWhatsAppLink ?? companyRef?.whatsAppLink,
                                whatsAppNumber:
                                  item.companyWhatsAppNumber ?? companyRef?.whatsAppNumber,
                              },
                              WHATSAPP_DEFAULT_MESSAGES.quotationFollowUp(
                                item.companyName,
                                item.id,
                                grp.title || item.systemTitle
                              )
                            );
                            return (
                              <td key={item.id} className="p-3.5">
                                <div className="flex flex-col gap-1.5">
                                  {item.status === 'Sent' && (
                                    <>
                                      <button
                                        onClick={() => handleAccept(item.id)}
                                        className="w-full py-2 px-3 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white font-semibold"
                                      >
                                        Accept
                                      </button>
                                      <button
                                        onClick={() => {
                                          setCounterTarget(item);
                                          setCounterNote('');
                                        }}
                                        className="w-full py-1.5 px-3 rounded-xl border border-[#DED7C8] bg-white hover:bg-[#F5F2EA] text-[11px] font-medium inline-flex items-center justify-center gap-1"
                                      >
                                        <MessageSquare className="w-3 h-3" />
                                        Counter-offer
                                      </button>
                                    </>
                                  )}
                                  {item.status === 'Expired' && (
                                    <button
                                      onClick={() => requestNewQuote(item.id)}
                                      className="w-full py-2 px-3 rounded-xl border border-[#DED7C8] bg-white hover:bg-[#F5F2EA] font-semibold"
                                    >
                                      Request a new quote
                                    </button>
                                  )}
                                  {item.status === 'Rejected' && (
                                    <button
                                      onClick={() => navigate('/customer')}
                                      className="w-full py-2 px-3 rounded-xl border border-[#DED7C8] bg-white hover:bg-[#F5F2EA] font-semibold"
                                    >
                                      Browse other companies
                                    </button>
                                  )}
                                  {(item.status === 'PendingPricing' ||
                                    item.status === 'Cancelled') &&
                                    !waHref && <span className="text-[#62695E]">—</span>}
                                  {item.status === 'Approved' && (
                                    <button
                                      onClick={() => setTab('orders')}
                                      className="w-full py-2 px-3 rounded-xl bg-[#2E6B40] text-white font-semibold"
                                    >
                                      Track Order
                                    </button>
                                  )}
                                  {waHref && (
                                    <a
                                      href={waHref}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="w-full py-1.5 px-3 rounded-xl border border-[#25D366]/40 bg-[#EFFAF2] hover:bg-[#E1F5E7] text-[#1C6B3A] text-[11px] font-semibold inline-flex items-center justify-center gap-1"
                                    >
                                      <MessageCircle className="w-3 h-3" />
                                      WhatsApp
                                    </a>
                                  )}
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => (
            <div
              key={ord.id}
              className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono-num text-xs font-semibold text-[#314B3A]">
                      {ord.id}
                    </span>
                    <StatusBadge
                      label={ord.status}
                      tone={
                        ord.status === 'CompletedAndHandedOver'
                          ? 'green'
                          : ord.status === 'RejectedByPartner'
                          ? 'rust'
                          : 'amber'
                      }
                    />
                    <StatusBadge label={`Payment: ${ord.paymentStatus}`} tone="neutral" />
                  </div>
                  <h3 className="text-base font-semibold mt-1">{ord.siteLabel}</h3>
                  <p className="text-xs text-[#62695E]">
                    Partner: {ord.companyName} · {ord.siteAddress}
                  </p>
                </div>
                <div className="text-end">
                  <div className="text-base font-bold font-mono-num">
                    {ord.totalEgp ? `EGP ${ord.totalEgp.toLocaleString()}` : 'Pending Pricing'}
                  </div>
                  {ord.deliveryStatus && (
                    <div className="text-xs text-[#314B3A] font-medium inline-flex items-center gap-1 mt-1">
                      <Package className="w-3.5 h-3.5" />
                      Delivery: {ord.deliveryStatus}
                    </div>
                  )}
                  {(() => {
                    const companyRef = companies.find((c) => c.id === ord.companyId);
                    const waHref = buildWhatsAppUrl(
                      {
                        whatsAppLink: ord.companyWhatsAppLink ?? companyRef?.whatsAppLink,
                        whatsAppNumber:
                          ord.companyWhatsAppNumber ?? companyRef?.whatsAppNumber,
                      },
                      WHATSAPP_DEFAULT_MESSAGES.customerOrderFollowUp(
                        ord.companyName,
                        ord.id,
                        ord.siteLabel
                      )
                    );
                    if (!waHref) return null;
                    return (
                      <div className="mt-2">
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#25D366]/40 bg-[#EFFAF2] hover:bg-[#E1F5E7] text-[#1C6B3A] text-xs font-semibold"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp Company</span>
                        </a>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {ord.milestones.length > 0 && (
                <div className="bg-white border border-[#E5DFD3] rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs">
                    <span className="font-semibold">Payment Milestones:</span>{' '}
                    {ord.milestones.map((m) => `${m.title} (${m.status})`).join(' · ')}
                  </div>
                  {ord.milestones.some((m) => m.status === 'Due') && (
                    <button
                      onClick={() => {
                        const due = ord.milestones.find((m) => m.status === 'Due')!;
                        setActiveCheckoutTarget({
                          purpose: 'OrderPayment',
                          orderId: ord.id,
                          title: ord.siteLabel,
                          partnerName: ord.companyName,
                          amountEgp: due.amountEgp,
                          milestoneId: due.id,
                          milestoneLabel: due.title,
                        });
                        navigate('/customer/payments/checkout');
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#314B3A] text-white text-xs font-semibold shrink-0"
                    >
                      Pay Due Milestone
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        open={!!counterTarget}
        onClose={() => setCounterTarget(null)}
        title={`Counter-offer to ${counterTarget?.companyName || ''}`}
        subtitle={`Quotation ${counterTarget?.id} · Current Total: EGP ${
          counterTarget?.totalEgp?.toLocaleString() || '—'
        }`}
      >
        <div className="space-y-4">
          <textarea
            rows={3}
            value={counterNote}
            onChange={(e) => setCounterNote(e.target.value)}
            placeholder="Propose target price, milestone split (e.g., 30/50/20), or panel brand adjustment..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setCounterTarget(null)}
              className="px-4 py-2 rounded-xl border border-[#DED7C8] text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              onClick={async () => {
                if (counterTarget && counterNote.trim()) {
                  await submitCounterOffer(counterTarget.id, counterNote.trim());
                  setCounterTarget(null);
                }
              }}
              className="px-4 py-2 rounded-xl bg-[#314B3A] text-white text-xs font-semibold"
            >
              Send Counter-Offer
            </button>
          </div>
        </div>
      </Modal>
    </CustomerPortalShell>
  );
};
