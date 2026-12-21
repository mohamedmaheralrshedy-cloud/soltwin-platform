import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  History,
  Languages,
  Lock,
  RotateCcw,
  Upload,
  Wallet,
  XCircle,
} from 'lucide-react';
import { CustomerPortalShell } from './CustomerPortalShell';
import { Modal, StatusBadge, BadgeTone } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import {
  PaymentEntityStatus,
  PaymentPurpose,
  PaymentTransactionStatus,
} from '../../types/domain';

export const PaymentCheckoutPage: React.FC = () => {
  const {
    activeCheckoutTarget,
    setActiveCheckoutTarget,
    orders,
    processPayment,
    language,
    toggleLanguage,
    pushToast,
  } = useApp();
  const navigate = useNavigate();

  const [purpose, setPurpose] = useState<PaymentPurpose>(
    activeCheckoutTarget?.purpose || 'OrderPayment'
  );
  const [methodType, setMethodType] = useState<'Online' | 'Manual'>('Online');
  const [onlineChannel, setOnlineChannel] = useState('Bank Card (Visa / Mastercard / Meeza)');
  const [receiptUploaded, setReceiptUploaded] = useState(false);
  const [confirmedTerms, setConfirmedTerms] = useState(false);

  const currentOrder = orders.find(
    (o) => o.id === (activeCheckoutTarget?.orderId || 'ORD-2026-418')
  );
  const milestones = currentOrder?.milestones || [];
  const selectedMilestone = milestones.find((m) => m.status === 'Due') || milestones[0];

  const amountDue =
    purpose === 'OrderPayment'
      ? activeCheckoutTarget?.amountEgp || selectedMilestone?.amountEgp || 65400
      : purpose === 'MonitoringSubscription'
      ? 4800
      : 3200;

  const handlePurposeChange = (next: PaymentPurpose) => {
    setPurpose(next);
    if (next === 'MonitoringSubscription') {
      setActiveCheckoutTarget({
        purpose: 'MonitoringSubscription',
        subscriptionPlan: 'Annual',
        title: 'Annual Monitoring & AI Vision Plan',
        partnerName: 'SolTwin Platform Subscription',
        amountEgp: 4800,
        milestoneLabel: '12 Months · Full AI Reports Included',
      });
    } else if (next === 'MaintenanceService') {
      setActiveCheckoutTarget({
        purpose: 'MaintenanceService',
        maintenanceId: 'MR-905',
        title: 'String 2 MC4 Connector Check & Panel Wash',
        partnerName: 'NileSun Engineering S.A.E.',
        amountEgp: 3200,
        milestoneLabel: 'Approved Maintenance Quotation',
      });
    } else {
      setActiveCheckoutTarget({
        purpose: 'OrderPayment',
        orderId: currentOrder?.id || 'ORD-2026-418',
        title: currentOrder?.siteLabel || '12 kWp Villa Solar System',
        partnerName: currentOrder?.companyName || 'Al-Shams Integrated Solar',
        amountEgp: selectedMilestone?.amountEgp || 65400,
        milestoneId: selectedMilestone?.id || 'MS-2',
        milestoneLabel: selectedMilestone?.title || 'Milestone 2 · Equipment Delivery',
      });
    }
  };

  const handlePay = async () => {
    if (!confirmedTerms) {
      pushToast('Please confirm payment details and terms.', 'warning');
      return;
    }
    if (methodType === 'Manual' && !receiptUploaded) {
      pushToast('Please attach bank transfer receipt first.', 'warning');
      return;
    }
    await processPayment(
      methodType,
      methodType === 'Online' ? onlineChannel : 'Bank Transfer Receipt'
    );
    navigate('/customer/payments/result');
  };

  return (
    <CustomerPortalShell
      breadcrumb="SolTwin Customer / Payments / Checkout"
      pageTitle="Payment Checkout"
      headerActions={
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/customer/payments')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs font-semibold"
          >
            <History className="w-3.5 h-3.5" />
            Payment history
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
      <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-3.5 mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-[#62695E] font-medium">Purpose:</span>
          {(
            [
              { id: 'OrderPayment', label: 'Order payment' },
              { id: 'MonitoringSubscription', label: 'Monitoring subscription' },
              { id: 'MaintenanceService', label: 'Maintenance service' },
            ] as { id: PaymentPurpose; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => handlePurposeChange(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                purpose === tab.id
                  ? 'bg-[#314B3A] text-white'
                  : 'bg-white border border-[#DED7C8] text-[#1D241E]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="text-xs font-medium text-[#2E6B40]">State: Ready to pay</div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-5">
          {purpose === 'OrderPayment' && milestones.length > 0 && (
            <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-3">
              <div>
                <h2 className="text-base font-semibold">Payment milestones</h2>
                <p className="text-xs text-[#62695E]">You can pay only the currently due milestone.</p>
              </div>
              <StatusBadge label="Payment overdue · Due 05 Dec 2026" tone="outline" icon="clock" />

              <div className="space-y-2.5 pt-1">
                {milestones.map((m) => {
                  const isDue = m.status === 'Due';
                  return (
                    <div
                      key={m.id}
                      className={`p-3.5 rounded-xl border bg-white flex items-center justify-between gap-3 ${
                        isDue ? 'border-[#314B3A] ring-1 ring-[#314B3A]' : 'border-[#DED7C8]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          checked={isDue}
                          readOnly
                          disabled={!isDue}
                          className="accent-[#314B3A]"
                        />
                        <div>
                          <div className="text-xs font-semibold">{m.title}</div>
                          <div className="text-[11px] font-mono-num text-[#62695E]">
                            Due: {m.dueDate}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono-num text-xs font-semibold">
                          EGP {m.amountEgp.toLocaleString()}
                        </span>
                        <StatusBadge
                          label={m.status}
                          tone={m.status === 'Paid' ? 'green' : isDue ? 'amber' : 'neutral'}
                          icon={m.status === 'Paid' ? 'check' : 'clock'}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-between text-xs pt-2 border-t border-[#E5DFD3]">
                <span className="text-[#62695E]">Remaining order balance after this payment</span>
                <span className="font-mono-num font-semibold">EGP 87,200</span>
              </div>
            </div>
          )}

          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-3">
            <div>
              <h2 className="text-base font-semibold">Choose payment method</h2>
              <p className="text-xs text-[#62695E]">
                No card details are entered or stored on SolTwin.
              </p>
            </div>

            <div
              onClick={() => setMethodType('Online')}
              className={`p-4 rounded-xl border bg-white cursor-pointer space-y-3 ${
                methodType === 'Online' ? 'border-[#314B3A] ring-1 ring-[#314B3A]' : 'border-[#DED7C8]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-2.5 text-xs font-semibold cursor-pointer">
                  <input
                    type="radio"
                    checked={methodType === 'Online'}
                    onChange={() => setMethodType('Online')}
                    className="accent-[#314B3A]"
                  />
                  Online payment (Paymob / Fawry / InstaPay)
                </label>
                <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-[#F5F2EA] border border-[#DED7C8]">
                  <Lock className="w-3 h-3" />
                  Hosted gateway
                </span>
              </div>
              <p className="text-[11px] text-[#62695E] ps-6">
                You will be redirected to our secure payment partner.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 ps-6">
                {[
                  { label: 'Bank Card (Visa / Mastercard / Meeza)', icon: CreditCard },
                  { label: 'Mobile Wallet / InstaPay', icon: Wallet },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = onlineChannel === opt.label;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setMethodType('Online');
                        setOnlineChannel(opt.label);
                      }}
                      className={`p-2.5 rounded-xl border text-start text-[11px] font-medium flex items-center gap-2 ${
                        active
                          ? 'border-[#314B3A] bg-[#F5F2EA]'
                          : 'border-[#DED7C8] bg-[#FDFCF9]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0 text-[#314B3A]" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              onClick={() => setMethodType('Manual')}
              className={`p-4 rounded-xl border bg-white cursor-pointer space-y-2 ${
                methodType === 'Manual' ? 'border-[#314B3A] ring-1 ring-[#314B3A]' : 'border-[#DED7C8]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-2.5 text-xs font-semibold cursor-pointer">
                  <input
                    type="radio"
                    checked={methodType === 'Manual'}
                    onChange={() => setMethodType('Manual')}
                    className="accent-[#314B3A]"
                  />
                  Manual bank transfer &amp; receipt upload
                </label>
                <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-[#F5F2EA] border border-[#DED7C8]">
                  <Building2 className="w-3 h-3" />
                  Verified in 1–2 business days
                </span>
              </div>
              <p className="text-[11px] text-[#62695E] ps-6">
                Transfer the due amount to CIB IBAN EG380010000400000010004829130 and upload your
                transfer receipt.
              </p>
              {methodType === 'Manual' && (
                <div className="ps-6 pt-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setReceiptUploaded(true);
                      pushToast('Bank transfer receipt attached (receipt_418.pdf).', 'info');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#314B3A] text-xs font-semibold text-[#314B3A] bg-[#F5F2EA]"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {receiptUploaded ? 'Receipt attached ✓' : 'Attach transfer receipt (PDF/JPG)'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <StatusBadge
              label={
                purpose === 'OrderPayment'
                  ? 'Order payment'
                  : purpose === 'MonitoringSubscription'
                  ? 'Monitoring subscription'
                  : 'Maintenance service'
              }
              tone="neutral"
            />
            <span className="font-mono-num text-xs text-[#62695E]">
              {activeCheckoutTarget?.orderId || 'ORD-2026-0418'}
            </span>
          </div>

          <div>
            <h3 className="text-lg font-semibold">
              {activeCheckoutTarget?.title || '12 kWp Villa Solar System'}
            </h3>
            <p className="text-xs text-[#62695E]">
              {activeCheckoutTarget?.partnerName || 'Al-Shams Integrated Solar'}
            </p>
          </div>

          <div className="bg-white border border-[#DED7C8] rounded-xl p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#62695E]">Payment stage</span>
              <span className="font-semibold">
                {purpose === 'OrderPayment' ? 'Installment' : 'FullPayment'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#62695E]">Milestone / Plan</span>
              <span className="font-semibold text-end">
                {activeCheckoutTarget?.milestoneLabel || 'Milestone 2 · Equipment Delivery'}
              </span>
            </div>
            <div className="pt-2 border-t border-[#E5DFD3] flex items-baseline justify-between">
              <span className="font-semibold">Amount due</span>
              <span className="text-xl font-bold font-mono-num">
                EGP {amountDue.toLocaleString()}
              </span>
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[#3A4238] cursor-pointer">
            <input
              type="checkbox"
              checked={confirmedTerms}
              onChange={(e) => setConfirmedTerms(e.target.checked)}
              className="mt-0.5 accent-[#314B3A]"
            />
            <span>
              I confirm the payment details and accept SolTwin&apos;s payment and refund terms.
            </span>
          </label>

          <button
            onClick={handlePay}
            className="w-full py-3 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white text-xs font-semibold inline-flex items-center justify-center gap-2"
          >
            Pay {amountDue.toLocaleString()} EGP
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => navigate('/customer/payments')}
            className="w-full py-2.5 rounded-xl border border-[#DED7C8] bg-white text-xs font-semibold"
          >
            Pay later
          </button>
        </div>
      </div>
    </CustomerPortalShell>
  );
};

export const PaymentResultPage: React.FC = () => {
  const { lastPaymentResultState, setLastPaymentResultState, lastPaymentRecord, pushToast } =
    useApp();
  const navigate = useNavigate();

  const states: PaymentTransactionStatus[] = [
    'Succeeded',
    'Pending',
    'AwaitingVerification',
    'Failed',
    'Expired',
    'Cancelled',
  ];

  const isSuccess = lastPaymentResultState === 'Succeeded';
  const isError = lastPaymentResultState === 'Failed' || lastPaymentResultState === 'Expired';

  return (
    <CustomerPortalShell
      breadcrumb="SolTwin Customer / Payments / Transaction Result"
      pageTitle="Payment Status"
      headerActions={
        <button
          onClick={() => navigate('/customer/payments')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs font-semibold"
        >
          <History className="w-3.5 h-3.5" />
          Payment history
        </button>
      }
    >
      <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-3.5 mb-5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-[#62695E] font-medium">Result state:</span>
        <div className="flex flex-wrap gap-1.5">
          {states.map((st) => (
            <button
              key={st}
              onClick={() => setLastPaymentResultState(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium ${
                lastPaymentResultState === st
                  ? 'bg-[#314B3A] text-white'
                  : 'bg-white border border-[#DED7C8] text-[#1D241E]'
              }`}
            >
              {st === 'AwaitingVerification' ? 'Awaiting verification' : st}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-7 sm:p-10 max-w-3xl mx-auto text-center space-y-5">
        <div
          className={`w-14 h-14 rounded-full mx-auto flex items-center justify-center text-white ${
            isSuccess ? 'bg-[#2E6B40]' : isError ? 'bg-[#A63022]' : 'bg-[#D69B2E]'
          }`}
        >
          {isSuccess ? (
            <CheckCircle2 className="w-7 h-7" />
          ) : isError ? (
            <XCircle className="w-7 h-7" />
          ) : (
            <Clock className="w-7 h-7" />
          )}
        </div>

        <div className="space-y-2">
          <StatusBadge
            label={lastPaymentResultState}
            tone={isSuccess ? 'green' : isError ? 'rust' : 'amber'}
          />
          <h2 className="text-2xl font-semibold">
            {isSuccess
              ? 'Payment received'
              : lastPaymentResultState === 'AwaitingVerification'
              ? 'Receipt submitted — awaiting verification'
              : lastPaymentResultState === 'Pending'
              ? 'Payment pending confirmation'
              : `Payment ${lastPaymentResultState.toLowerCase()}`}
          </h2>
          <p className="text-xs text-[#62695E] max-w-md mx-auto">
            Your payment of EGP {(lastPaymentRecord?.amountEgp || 65400).toLocaleString()} has status{' '}
            <strong>{lastPaymentResultState}</strong>.
          </p>
        </div>

        <div className="bg-white border border-[#E5DFD3] rounded-2xl p-5 max-w-md mx-auto grid grid-cols-2 gap-4 text-start text-xs">
          <div>
            <div className="text-[#62695E]">Amount</div>
            <div className="text-base font-bold font-mono-num mt-0.5">
              EGP {(lastPaymentRecord?.amountEgp || 65400).toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-[#62695E]">Transaction reference</div>
            <div className="font-mono-num font-semibold mt-0.5">
              {lastPaymentRecord?.transactionRef || 'TXN-2026-88412'}
            </div>
          </div>
          <div>
            <div className="text-[#62695E]">Order / Purpose</div>
            <div className="font-mono-num mt-0.5">
              {lastPaymentRecord?.orderOrTargetRef || 'ORD-2026-0418'}
            </div>
          </div>
          <div>
            <div className="text-[#62695E]">Timestamp</div>
            <div className="font-mono-num mt-0.5">11 Dec 2026, 15:42</div>
          </div>
        </div>

        <div className="bg-white border border-[#E5DFD3] rounded-xl p-3.5 max-w-md mx-auto text-[11px] text-[#4E554B] text-start">
          For monitoring subscriptions, status shows &quot;Activation pending&quot; until confirmed,
          then &quot;Active&quot; with start and end dates. For maintenance orders, your technician
          is scheduled after confirmation.
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-1">
          <button
            onClick={() => navigate('/customer/requests')}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#314B3A] text-white text-xs font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to order
          </button>
          <button
            onClick={() => pushToast('PDF Receipt downloaded (TXN_Receipt.pdf).', 'info')}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" />
            Download receipt
          </button>
        </div>
      </div>
    </CustomerPortalShell>
  );
};

export const PaymentHistoryPage: React.FC = () => {
  const { payments } = useApp();
  const navigate = useNavigate();

  const [statusFilter, setStatusFilter] = useState<'ALL' | PaymentEntityStatus>('ALL');
  const [purposeFilter, setPurposeFilter] = useState<'ALL' | PaymentPurpose>('ALL');

  const filtered = useMemo(() => {
    return payments.filter((p) => {
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (purposeFilter !== 'ALL' && p.purpose !== purposeFilter) return false;
      return true;
    });
  }, [payments, statusFilter, purposeFilter]);

  const statusTone = (s: PaymentEntityStatus): BadgeTone => {
    if (s === 'Succeeded') return 'green';
    if (s === 'PartiallyRefunded') return 'amber';
    if (s === 'Pending') return 'outline';
    if (s === 'Failed') return 'rust';
    return 'neutral';
  };

  return (
    <CustomerPortalShell
      breadcrumb="SolTwin Customer / Payments"
      pageTitle="Payment History"
      headerActions={
        <button
          onClick={() => navigate('/customer/payments/checkout')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#314B3A] text-white text-xs font-semibold"
        >
          <CreditCard className="w-3.5 h-3.5" />
          Pay due milestone
        </button>
      }
    >
      <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4 mb-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div>
          <label className="block text-[11px] font-semibold mb-1">Status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | PaymentEntityStatus)}
            className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs"
          >
            <option value="ALL">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="Succeeded">Succeeded</option>
            <option value="PartiallyRefunded">Partially refunded</option>
            <option value="Refunded">Refunded</option>
            <option value="Failed">Failed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-semibold mb-1">Purpose</label>
          <select
            value={purposeFilter}
            onChange={(e) => setPurposeFilter(e.target.value as 'ALL' | PaymentPurpose)}
            className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs"
          >
            <option value="ALL">All purposes</option>
            <option value="OrderPayment">Order payment</option>
            <option value="MonitoringSubscription">Monitoring subscription</option>
            <option value="MaintenanceService">Maintenance service</option>
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-semibold mb-1">From date</label>
          <input
            type="text"
            defaultValue="10/01/2026"
            className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs font-mono-num"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold mb-1">To date</label>
          <input
            type="text"
            defaultValue="12/31/2026"
            className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs font-mono-num"
          />
        </div>
      </div>

      <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto bg-white">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-[#F5F2EA] border-b border-[#E5DFD3] text-[#62695E]">
                <th className="p-3.5 text-start font-semibold">Date</th>
                <th className="p-3.5 text-start font-semibold">Purpose</th>
                <th className="p-3.5 text-start font-semibold">Reference</th>
                <th className="p-3.5 text-start font-semibold">Amount</th>
                <th className="p-3.5 text-start font-semibold">Status</th>
                <th className="p-3.5 text-end font-semibold">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DFD3]">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAF8F3]">
                  <td className="p-3.5 font-mono-num whitespace-nowrap">{p.dateLabel}</td>
                  <td className="p-3.5 font-medium">{p.purpose}</td>
                  <td className="p-3.5 font-mono-num text-[#4E554B]">
                    {p.transactionRef} · {p.orderOrTargetRef}
                  </td>
                  <td className="p-3.5 font-mono-num font-semibold whitespace-nowrap">
                    EGP {p.amountEgp.toLocaleString()}
                  </td>
                  <td className="p-3.5">
                    <StatusBadge label={p.status} tone={statusTone(p.status)} />
                  </td>
                  <td className="p-3.5 text-end">
                    <button
                      onClick={() => navigate(`/customer/payments/${p.transactionRef}`)}
                      className="font-semibold text-[#314B3A] hover:underline"
                    >
                      View ›
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </CustomerPortalShell>
  );
};

export const PaymentDetailPage: React.FC = () => {
  const { txRef } = useParams();
  const { payments, requestPaymentRefund, pushToast } = useApp();
  const navigate = useNavigate();
  const [refundOpen, setRefundOpen] = useState(false);

  const record = payments.find((p) => p.transactionRef === txRef) || payments[1] || payments[0];
  if (!record) {
    return (
      <CustomerPortalShell breadcrumb="SolTwin Customer / Payments / Detail" pageTitle="Payment Detail">
        <div className="p-8 text-center text-xs text-[#62695E]">No payment record found.</div>
      </CustomerPortalShell>
    );
  }

  return (
    <CustomerPortalShell
      breadcrumb="SolTwin Customer / Payments / Detail"
      pageTitle={record.transactionRef}
      headerActions={
        <button
          onClick={() => navigate('/customer/payments')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to history
        </button>
      }
    >
      <div className="space-y-4">
        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono-num text-xs text-[#62695E]">{record.transactionRef}</span>
              <StatusBadge label={record.status} tone="green" icon="check" />
            </div>
            <h2 className="text-xl font-semibold mt-1">
              {record.purpose} · {record.orderOrTargetRef}
            </h2>
            <p className="text-xs text-[#62695E] mt-0.5">
              {record.milestoneLabel || record.channelLabel} · {record.partnerName}
            </p>
          </div>
          <div className="text-end">
            <div className="text-xs text-[#62695E]">Amount paid</div>
            <div className="text-2xl font-bold font-mono-num">
              EGP {record.amountEgp.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4 flex flex-wrap gap-2.5">
          <button
            onClick={() => pushToast(`Receipt ${record.transactionRef}.pdf downloaded.`, 'info')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#314B3A] text-white text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" />
            Download receipt
          </button>
          <button
            onClick={() => setRefundOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-xs font-semibold"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Request a refund
          </button>
        </div>

        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 max-w-2xl">
          <h3 className="text-base font-semibold mb-4">Transaction timeline</h3>
          <div className="space-y-4">
            {record.timeline.map((step, i) => (
              <div
                key={i}
                className="flex items-start gap-3 pb-3 border-b border-[#E5DFD3] last:border-none last:pb-0"
              >
                <div className="w-7 h-7 rounded-full bg-[#2E6B40] text-white flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">{step.status}</span>
                    <span className="text-[11px] font-mono-num text-[#62695E]">
                      {step.timestamp}
                    </span>
                  </div>
                  <p className="text-xs text-[#4E554B] mt-0.5">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Modal
        open={refundOpen}
        onClose={() => setRefundOpen(false)}
        title="Request Payment Refund"
        subtitle={`${record.transactionRef} · EGP ${record.amountEgp.toLocaleString()}`}
      >
        <div className="space-y-4 text-xs">
          <p className="text-[#4E554B]">
            Submitting a refund request logs a <code>PaymentRefund</code> record for Financial Admin
            and Partner review.
          </p>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setRefundOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#DED7C8]"
            >
              Cancel
            </button>
            <button
              onClick={async () => {
                await requestPaymentRefund(record.id);
                setRefundOpen(false);
              }}
              className="px-4 py-2 rounded-xl bg-[#314B3A] text-white font-semibold"
            >
              Confirm Refund Request
            </button>
          </div>
        </div>
      </Modal>
    </CustomerPortalShell>
  );
};
