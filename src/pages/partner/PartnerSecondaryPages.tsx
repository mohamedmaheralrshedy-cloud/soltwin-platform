import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Settings } from 'lucide-react';
import { PartnerPortalShell } from './PartnerPortalShell';
import { StatusBadge } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { CompanyType, DeliveryStatus } from '../../types/domain';
import { normalizeWhatsAppDigits } from '../../utils/whatsapp';

export const PartnerProfilePage: React.FC = () => {
  const { partnerCompany, updateCompanyProfile, currentUser, updateCustomerProfile } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState(partnerCompany.name);
  const [companyType, setCompanyType] = useState<CompanyType>(partnerCompany.companyType);
  const [hotline, setHotline] = useState(partnerCompany.hotline);
  const [whatsAppNumber, setWhatsAppNumber] = useState(partnerCompany.whatsAppNumber || '');
  const [serviceGovernorates, setServiceGovernorates] = useState(partnerCompany.serviceGovernorates);
  const [description, setDescription] = useState(partnerCompany.description);

  return (
    <PartnerPortalShell
      breadcrumb="SolTwin Partner / Company Profile"
      pageTitle={`${partnerCompany.name} — Legal & Public Profile`}
      headerActions={
        <button
          onClick={() => navigate('/partner/settings')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs font-semibold"
        >
          <Settings className="w-3.5 h-3.5" />
          Portal Settings
        </button>
      }
    >
      <div className="space-y-5">
        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <label
              className="relative group cursor-pointer shrink-0"
              title="Upload Partner account photo"
            >
              <div className="w-16 h-16 rounded-2xl bg-[#314B3A] text-white font-semibold text-lg flex items-center justify-center overflow-hidden border-2 border-[#DED7C8]">
                {currentUser?.avatarUrl || partnerCompany.logoUrl ? (
                  <img
                    src={currentUser?.avatarUrl || partnerCompany.logoUrl}
                    alt={partnerCompany.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  partnerCompany.initials
                )}
              </div>
              <span className="absolute -bottom-1 -end-1 w-6 h-6 rounded-full bg-white border border-[#DED7C8] shadow-sm flex items-center justify-center text-[#314B3A] group-hover:bg-[#F5F2EA]">
                <Camera className="w-3.5 h-3.5" />
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    if (typeof reader.result === 'string') {
                      const dataUrl = reader.result;
                      updateCompanyProfile(partnerCompany.id, { logoUrl: dataUrl });
                      updateCustomerProfile({ avatarUrl: dataUrl });
                    }
                  };
                  reader.readAsDataURL(file);
                }}
              />
            </label>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-semibold">{partnerCompany.name}</h2>
                <StatusBadge label="Active · NREA Accredited" tone="green" />
              </div>
              <div className="text-xs text-[#4E554B] mt-0.5">
                Company Type: <strong>{partnerCompany.companyType}</strong> · Rating:{' '}
                <span className="font-mono-num">{partnerCompany.rating} / 5</span> (
                {partnerCompany.projectsCount} completed projects)
              </div>
              {(currentUser?.avatarUrl || partnerCompany.logoUrl) && (
                <button
                  type="button"
                  onClick={() => {
                    updateCompanyProfile(partnerCompany.id, { logoUrl: undefined });
                    updateCustomerProfile({ avatarUrl: undefined });
                  }}
                  className="text-[11px] text-[#A63022] hover:underline font-medium mt-1"
                >
                  Remove photo
                </button>
              )}
            </div>
          </div>
          <span className="font-mono-num text-xs text-[#62695E]">
            Partner ID: {partnerCompany.id}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-4">
            <h3 className="text-base font-semibold">Public Marketplace Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Registered Legal Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Company Type</label>
                <select
                  value={companyType}
                  onChange={(e) => setCompanyType(e.target.value as CompanyType)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                >
                  <option value="SolarEnergy">SolarEnergy</option>
                  <option value="MonitoringHardware">MonitoringHardware</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Hotline / Dispatch Phone</label>
                <input
                  value={hotline}
                  onChange={(e) => setHotline(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Company WhatsApp Number (Public)
                </label>
                <input
                  value={whatsAppNumber}
                  onChange={(e) => setWhatsAppNumber(e.target.value)}
                  placeholder="Leave empty to hide WhatsApp contact button"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Service Governorates</label>
                <input
                  value={serviceGovernorates}
                  onChange={(e) => setServiceGovernorates(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Company Overview</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
              />
            </div>
            <div className="flex justify-end pt-2 border-t border-[#E5DFD3]">
              <button
                onClick={() => {
                  const trimmedWa = whatsAppNumber.trim();
                  const e164 = normalizeWhatsAppDigits(trimmedWa);
                  updateCompanyProfile(partnerCompany.id, {
                    name,
                    companyType,
                    hotline,
                    whatsAppNumber: trimmedWa || null,
                    whatsAppLink: e164 ? `https://wa.me/${e164}` : null,
                    serviceGovernorates,
                    description,
                  });
                }}
                className="px-5 py-2.5 rounded-xl bg-[#314B3A] text-white text-xs font-semibold"
              >
                Save Changes
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-3">
            <h3 className="text-base font-semibold">Legal &amp; Accreditation Records</h3>
            <div className="divide-y divide-[#E5DFD3]">
              {partnerCompany.documents.map((doc) => (
                <div key={doc.id} className="py-3 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold">{doc.type}</div>
                    <div className="text-[11px] font-mono-num text-[#62695E]">
                      {doc.documentNumber}
                      {doc.expiryDate ? ` · Valid until ${doc.expiryDate}` : ''}
                    </div>
                  </div>
                  <StatusBadge label={doc.verified ? 'Verified' : 'Pending'} tone="green" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PartnerPortalShell>
  );
};

export const PartnerSettingsPage: React.FC = () => {
  const { partnerCompany, updateCompanyProfile, language, setLanguage, pushToast } = useApp();
  const navigate = useNavigate();

  const [validityDays, setValidityDays] = useState(partnerCompany.defaultQuoteValidityDays);
  const [slaHours, setSlaHours] = useState(partnerCompany.urgentMaintenanceSlaHours);
  const [autoNotify, setAutoNotify] = useState(partnerCompany.autoNotifyAlerts);
  const [acceptCart, setAcceptCart] = useState(partnerCompany.acceptIndividualCartOrders);
  const [bank, setBank] = useState(
    partnerCompany.settlementBank || 'Commercial International Bank (CIB)'
  );
  const [iban, setIban] = useState(partnerCompany.iban || 'EG380010000400000010004829130');

  return (
    <PartnerPortalShell
      breadcrumb="SolTwin Partner / Configuration"
      pageTitle="Company Portal Settings"
      headerActions={
        <button
          onClick={() => navigate('/partner/profile')}
          className="px-3.5 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs font-semibold"
        >
          Company Profile
        </button>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-5">
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-4">
            <h3 className="text-base font-semibold">Quotation &amp; Maintenance SLA Rules</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Default Quotation Validity (Days)
                </label>
                <input
                  type="number"
                  value={validityDays}
                  onChange={(e) => setValidityDays(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Urgent Maintenance SLA (Hours)
                </label>
                <input
                  type="number"
                  value={slaHours}
                  onChange={(e) => setSlaHours(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm font-mono-num"
                />
              </div>
            </div>
            <div className="divide-y divide-[#E5DFD3]">
              <label className="py-3 flex items-center justify-between cursor-pointer">
                <div>
                  <div className="text-xs font-semibold">Auto-notify on AI Dust/Fault Alerts</div>
                  <div className="text-[11px] text-[#62695E]">
                    Alert dispatch team for consented systems
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={autoNotify}
                  onChange={(e) => setAutoNotify(e.target.checked)}
                  className="w-4 h-4 accent-[#314B3A]"
                />
              </label>
              <label className="py-3 flex items-center justify-between cursor-pointer">
                <div>
                  <div className="text-xs font-semibold">Accept Individual Product Cart Orders</div>
                  <div className="text-[11px] text-[#62695E]">
                    Allow customers to order SKUs without full EPC quote
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={acceptCart}
                  onChange={(e) => setAcceptCart(e.target.checked)}
                  className="w-4 h-4 accent-[#314B3A]"
                />
              </label>
            </div>
          </div>

          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-4">
            <h3 className="text-base font-semibold">Platform Commission &amp; Settlement Account</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Settlement Bank</label>
                <input
                  value={bank}
                  onChange={(e) => setBank(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">IBAN (EGP)</label>
                <input
                  value={iban}
                  onChange={(e) => setIban(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm font-mono-num"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-4">
          <h3 className="text-base font-semibold">Portal Language &amp; Security</h3>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Portal Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as 'en' | 'ar')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
            >
              <option value="en">English (LTR)</option>
              <option value="ar">العربية (RTL)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Update Owner Password</label>
            <input
              type="password"
              placeholder="Enter new password"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
            />
          </div>
          <button
            onClick={async () => {
              await updateCompanyProfile(partnerCompany.id, {
                defaultQuoteValidityDays: validityDays,
                urgentMaintenanceSlaHours: slaHours,
                autoNotifyAlerts: autoNotify,
                acceptIndividualCartOrders: acceptCart,
                settlementBank: bank,
                iban,
              });
              pushToast('Company portal settings saved.');
            }}
            className="w-full py-2.5 rounded-xl bg-[#314B3A] text-white text-xs font-semibold"
          >
            Save Portal Settings
          </button>
        </div>
      </div>
    </PartnerPortalShell>
  );
};

export const PartnerCustomersPage: React.FC = () => {
  const { solarSystems } = useApp();
  return (
    <PartnerPortalShell breadcrumb="SolTwin Partner / Customers" pageTitle="Partner Customers Directory">
      <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto bg-white">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-[#F5F2EA] border-b border-[#E5DFD3] text-[#62695E]">
                <th className="p-3.5 text-start font-semibold">Customer</th>
                <th className="p-3.5 text-start font-semibold">System ID</th>
                <th className="p-3.5 text-start font-semibold">Capacity / Type</th>
                <th className="p-3.5 text-start font-semibold">Location</th>
                <th className="p-3.5 text-start font-semibold">Operational Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DFD3]">
              {solarSystems.map((s) => (
                <tr key={s.id}>
                  <td className="p-3.5 font-semibold">{s.customerName}</td>
                  <td className="p-3.5 font-mono-num">{s.id}</td>
                  <td className="p-3.5">
                    {s.capacityKw} kW · {s.systemType}
                  </td>
                  <td className="p-3.5">{s.governorate}</td>
                  <td className="p-3.5">
                    <StatusBadge
                      label={s.operationalStatus}
                      tone={s.operationalStatus === 'OnlineNormal' ? 'green' : 'amber'}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PartnerPortalShell>
  );
};

export const PartnerSystemsPage: React.FC = () => {
  const { solarSystems, esp32Devices } = useApp();
  const navigate = useNavigate();

  return (
    <PartnerPortalShell
      breadcrumb="SolTwin Partner / Registered Solar Systems"
      pageTitle="Installed & Commissioned Solar Systems"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {solarSystems.map((s) => {
          const esp = esp32Devices.find((d) => d.systemId === s.id);
          return (
            <div
              key={s.id}
              className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-3 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono-num text-[11px] text-[#62695E]">
                    {s.id} · {s.title}
                  </div>
                  <h3 className="text-base font-semibold text-[#1D241E] mt-0.5">{s.customerName}</h3>
                  <div className="text-[#4E554B]">{s.siteAddress}</div>
                </div>
                <StatusBadge
                  label={s.operationalStatus}
                  tone={s.operationalStatus === 'OnlineNormal' ? 'green' : 'amber'}
                />
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E5DFD3]">
                <div>
                  <div className="text-[11px] text-[#62695E]">Capacity</div>
                  <div className="font-mono-num font-semibold">{s.capacityKw} kWp</div>
                </div>
                <div>
                  <div className="text-[11px] text-[#62695E]">Array</div>
                  <div className="font-mono-num font-semibold">
                    {s.totalPanels} panels · {s.arrayLayout}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#62695E]">ESP32 Node</div>
                  <div className="font-mono-num font-semibold">
                    {esp?.serialNumber || 'Not linked'}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => navigate('/partner/monitoring-access')}
                  className="px-3 py-1.5 rounded-lg border border-[#DED7C8] bg-white font-semibold"
                >
                  Monitoring Consent
                </button>
                <button
                  onClick={() => navigate('/partner/monitoring-data')}
                  className="px-3 py-1.5 rounded-lg bg-[#314B3A] text-white font-semibold"
                >
                  View Telemetry
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </PartnerPortalShell>
  );
};

export const PartnerInstallationsPage: React.FC = () => {
  const { orders, updateOrderDelivery, partnerCompany } = useApp();
  const active = orders.filter((o) => o.status !== 'RejectedByPartner' && o.status !== 'Cancelled');
  return (
    <PartnerPortalShell
      breadcrumb="SolTwin Partner / Installations & Delivery"
      pageTitle="Equipment Delivery & Installation Tracking"
    >
      <div className="space-y-3">
        {active.map((o) => (
          <div
            key={o.id}
            className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono-num text-xs font-semibold text-[#314B3A]">{o.id}</span>
                <StatusBadge label={o.status} tone="amber" />
                <StatusBadge
                  label={`Delivery: ${o.deliveryStatus || 'PendingArrangement'}`}
                  tone="neutral"
                />
              </div>
              <div className="text-sm font-semibold mt-1">
                {o.customerName} · {o.siteLabel}
              </div>
              <div className="text-xs text-[#62695E]">{o.siteAddress}</div>
            </div>
            <select
              value={o.deliveryStatus || 'PendingArrangement'}
              onChange={(e) =>
                updateOrderDelivery(o.id, e.target.value as DeliveryStatus, partnerCompany.name)
              }
              className="px-3 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs font-medium"
            >
              <option value="PendingArrangement">PendingArrangement</option>
              <option value="Preparing">Preparing</option>
              <option value="Shipped">Shipped</option>
              <option value="OutForDelivery">OutForDelivery</option>
              <option value="Delayed">Delayed</option>
              <option value="Delivered">Delivered</option>
            </select>
          </div>
        ))}
      </div>
    </PartnerPortalShell>
  );
};

export const PartnerCommissionsPage: React.FC = () => {
  const { commissions, complaints, submitComplaint, partnerCompany } = useApp();
  const [subject, setSubject] = useState('');
  const row = commissions.find((c) => c.companyId === partnerCompany.id) || commissions[0];
  const fee = row ? Math.round((row.grossSalesEgp * row.ratePercent) / 100) : 0;

  return (
    <PartnerPortalShell
      breadcrumb="SolTwin Partner / Commissions & Complaints"
      pageTitle="Commissions, Invoices & Platform Complaints"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {row && (
          <div className="lg:col-span-6 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-3 text-xs">
            <h3 className="text-base font-semibold">Current Cycle Commission Invoice</h3>
            <div className="bg-white border border-[#DED7C8] rounded-xl p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-[#62695E]">Invoice Reference</span>
                <span className="font-mono-num font-semibold">{row.invoiceRef}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#62695E]">Gross Sales</span>
                <span className="font-mono-num font-semibold">
                  {row.grossSalesEgp.toLocaleString()} EGP
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#62695E]">Platform Fee ({row.ratePercent}%)</span>
                <span className="font-mono-num font-semibold">{fee.toLocaleString()} EGP</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-[#E5DFD3]">
                <span className="text-[#62695E]">Settlement Status</span>
                <StatusBadge
                  label={row.settlementStatus}
                  tone={row.settlementStatus === 'Settled' ? 'green' : 'amber'}
                />
              </div>
            </div>
          </div>
        )}

        <div className="lg:col-span-6 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-3 text-xs">
          <h3 className="text-base font-semibold">Submit Company Complaint (UC-19)</h3>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!subject.trim()) return;
              await submitComplaint({
                category: 'OrderIssue',
                targetType: 'Platform',
                targetName: 'SolTwin Support',
                subject,
                description: subject,
              });
              setSubject('');
            }}
            className="flex gap-2"
          >
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Describe settlement or platform issue..."
              className="flex-1 px-3 py-2 rounded-xl border border-[#DED7C8] bg-white"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#314B3A] text-white font-semibold"
            >
              Submit
            </button>
          </form>
          <div className="space-y-2 pt-2">
            {complaints.map((c) => (
              <div key={c.id} className="bg-white border border-[#DED7C8] rounded-xl p-3">
                <div className="flex justify-between">
                  <span className="font-mono-num font-semibold">{c.id}</span>
                  <StatusBadge label={c.status} tone={c.status === 'Resolved' ? 'green' : 'amber'} />
                </div>
                <div className="mt-1 font-medium">{c.subject}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PartnerPortalShell>
  );
};
