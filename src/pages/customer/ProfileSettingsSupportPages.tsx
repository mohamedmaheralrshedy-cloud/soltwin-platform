import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Plus } from 'lucide-react';
import { CustomerPortalShell } from './CustomerPortalShell';
import { StatusBadge } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { EGYPT_GOVERNORATES } from '../../data/egyptGovernorates';
import { ComplaintCategory, SiteType } from '../../types/domain';
import { authService } from '../../services/authService';
import { USE_MOCK_API } from '../../services/apiClient';
import { normalizeWhatsAppDigits } from '../../utils/whatsapp';

export const CustomerProfilePage: React.FC = () => {
  const { currentUser, updateCustomerProfile, solarSystems, pushToast } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState(currentUser?.name || 'Mohamed Maher');
  const [phone, setPhone] = useState(currentUser?.phone || '01002172114');
  const [usePhoneAsWhatsApp, setUsePhoneAsWhatsApp] = useState(
    Boolean(currentUser?.whatsAppNumber || currentUser?.whatsAppLink)
  );
  const [email, setEmail] = useState(currentUser?.email || 'MohamedMaher@example.eg');
  const [governorate, setGovernorate] = useState(currentUser?.governorate || 'Qena');
  const [siteType, setSiteType] = useState<SiteType>(currentUser?.siteType || 'ResidentialHome');
  const [siteAddress, setSiteAddress] = useState(
    currentUser?.siteAddress || 'El-Shawaria, Nag Hammadi, Qena, Egypt'
  );

  const sys = solarSystems[0];

  return (
    <CustomerPortalShell
      breadcrumb="SolTwin Customer / Account"
      pageTitle="Customer Profile"
    >
      <div className="space-y-5">
        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <label className="relative group cursor-pointer shrink-0" title="Upload profile photo">
              <div className="w-16 h-16 rounded-full bg-[#314B3A] text-white text-lg font-semibold flex items-center justify-center overflow-hidden border-2 border-[#DED7C8]">
                {currentUser?.avatarUrl ? (
                  <img
                    src={currentUser.avatarUrl}
                    alt={name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  currentUser?.avatarInitials || 'MM'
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
                      updateCustomerProfile({ avatarUrl: reader.result });
                    }
                  };
                  reader.readAsDataURL(file);
                }}
              />
            </label>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-semibold">{name}</h2>
                <StatusBadge label="Verified Account" tone="green" />
              </div>
              <div className="text-xs text-[#4E554B] mt-0.5">
                Customer ID: <span className="font-mono-num">CUS-8841</span> · Property Type:{' '}
                <strong>Residential Home</strong>
              </div>
              <div className="text-[11px] text-[#62695E] mt-0.5 flex items-center gap-2 flex-wrap">
                <span>
                  Member since {currentUser?.memberSince || 'March 2025'} ·{' '}
                  {siteAddress}
                </span>
                {currentUser?.avatarUrl && (
                  <button
                    type="button"
                    onClick={() => updateCustomerProfile({ avatarUrl: undefined })}
                    className="text-[#A63022] hover:underline font-medium"
                  >
                    Remove photo
                  </button>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={() => navigate('/customer/solar-system')}
            className="px-4 py-2.5 rounded-xl bg-[#314B3A] text-white text-xs font-semibold shrink-0"
          >
            View My Solar System
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-4">
            <h3 className="text-base font-semibold">Personal &amp; Contact Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Full Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Mobile Number</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm font-mono-num"
                />
                <label className="flex items-center gap-2 text-[11px] text-[#3A4238] mt-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={usePhoneAsWhatsApp}
                    onChange={(e) => setUsePhoneAsWhatsApp(e.target.checked)}
                    className="rounded accent-[#314B3A]"
                  />
                  <span>Use mobile number as my WhatsApp contact link</span>
                </label>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Email Address</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Governorate</label>
                <select
                  value={governorate}
                  onChange={(e) => setGovernorate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                >
                  {EGYPT_GOVERNORATES.map((gov) => (
                    <option key={gov.value} value={gov.value}>
                      {gov.value}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Property Category</label>
                <select
                  value={siteType}
                  onChange={(e) => setSiteType(e.target.value as SiteType)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                >
                  <option value="ResidentialHome">ResidentialHome</option>
                  <option value="CommercialBuilding">CommercialBuilding</option>
                  <option value="IndustrialFactory">IndustrialFactory</option>
                  <option value="AgriculturalFarm">AgriculturalFarm</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Installation Site Address</label>
              <textarea
                rows={2}
                value={siteAddress}
                onChange={(e) => setSiteAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#E5DFD3]">
              <button
                type="button"
                onClick={() => pushToast('Changes discarded.', 'info')}
                className="px-4 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs font-semibold"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={() => {
                  const e164 = usePhoneAsWhatsApp ? normalizeWhatsAppDigits(phone) : null;
                  updateCustomerProfile({
                    name,
                    phone,
                    whatsAppNumber: usePhoneAsWhatsApp ? phone.trim() : null,
                    whatsAppLink: usePhoneAsWhatsApp && e164 ? `https://wa.me/${e164}` : null,
                    email,
                    governorate,
                    siteType,
                    siteAddress,
                  });
                }}
                className="px-4 py-2 rounded-xl bg-[#314B3A] text-white text-xs font-semibold"
              >
                Save Profile
              </button>
            </div>
          </div>

          {sys && (
            <div className="lg:col-span-4 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-4">
              <h3 className="text-base font-semibold">Linked Solar Installation</h3>
              <div className="divide-y divide-[#E5DFD3] text-xs">
                <div className="py-2.5 flex justify-between">
                  <span className="text-[#62695E]">System ID</span>
                  <span className="font-mono-num font-semibold">{sys.id}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-[#62695E]">Capacity</span>
                  <span className="font-mono-num font-semibold">
                    {sys.capacityKw} kW {sys.systemType}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-[#62695E]">Primary Partner</span>
                  <span className="font-semibold text-end">{sys.solarPartnerName}</span>
                </div>
                <div className="py-2.5 flex justify-between items-center">
                  <span className="text-[#62695E]">IoT Telemetry Node</span>
                  <StatusBadge label="ESP32 Online" tone="green" />
                </div>
              </div>
              <button
                onClick={() => navigate('/customer/monitoring')}
                className="w-full py-2.5 rounded-xl border border-[#1D241E]/25 bg-white text-xs font-semibold"
              >
                Open Live Monitoring
              </button>
            </div>
          )}
        </div>
      </div>
    </CustomerPortalShell>
  );
};

export const CustomerSettingsPage: React.FC = () => {
  const { language, setLanguage, pushToast } = useApp();
  const navigate = useNavigate();

  const [aiAlerts, setAiAlerts] = useState(true);
  const [quoteUpdates, setQuoteUpdates] = useState(true);
  const [monthlyDigest, setMonthlyDigest] = useState(false);
  const [curPwd, setCurPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');

  return (
    <CustomerPortalShell breadcrumb="SolTwin Customer / Preferences" pageTitle="Account Settings">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-5">
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-4">
            <h3 className="text-base font-semibold">Language &amp; Regional Format</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Interface Language</label>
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
                <label className="block text-xs font-semibold mb-1.5">Timezone &amp; Currency</label>
                <select className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm">
                  <option>Africa/Cairo (UTC+2) · EGP</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-4">
            <h3 className="text-base font-semibold">Notification &amp; Alert Channels</h3>
            <div className="divide-y divide-[#E5DFD3]">
              <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
                <div>
                  <div className="text-xs font-semibold">AI Dust &amp; Fault Alerts</div>
                  <div className="text-[11px] text-[#62695E]">
                    Instant alerts when ESP32-CAM detects soiling or inverter voltage drops
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={aiAlerts}
                  onChange={(e) => setAiAlerts(e.target.checked)}
                  className="w-4 h-4 accent-[#314B3A]"
                />
              </label>
              <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
                <div>
                  <div className="text-xs font-semibold">Quotation &amp; Order Updates</div>
                  <div className="text-[11px] text-[#62695E]">
                    Email and SMS updates when partners respond to quote requests
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={quoteUpdates}
                  onChange={(e) => setQuoteUpdates(e.target.checked)}
                  className="w-4 h-4 accent-[#314B3A]"
                />
              </label>
              <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
                <div>
                  <div className="text-xs font-semibold">Monthly Yield Digest</div>
                  <div className="text-[11px] text-[#62695E]">
                    End-of-month kWh generation &amp; savings report
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={monthlyDigest}
                  onChange={(e) => setMonthlyDigest(e.target.checked)}
                  className="w-4 h-4 accent-[#314B3A]"
                />
              </label>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-5">
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-4">
            <h3 className="text-base font-semibold">Security &amp; Password</h3>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Current Password</label>
              <input
                type="password"
                value={curPwd}
                onChange={(e) => setCurPwd(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">New Password</label>
              <input
                type="password"
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
              />
            </div>
            <div className="flex items-center justify-between">
              <button
                onClick={() => navigate('/forgot-password')}
                className="text-xs font-medium text-[#314B3A] hover:underline"
              >
                Reset via email
              </button>
              <button
                onClick={async () => {
                  if (newPwd.length < 8) {
                    pushToast('New password must be at least 8 characters.', 'warning');
                    return;
                  }
                  if (!USE_MOCK_API) {
                    await authService.changePassword(curPwd, newPwd);
                  }
                  setCurPwd('');
                  setNewPwd('');
                  pushToast('Password updated securely.');
                }}
                className="px-4 py-2 rounded-xl bg-[#314B3A] text-white text-xs font-semibold"
              >
                Update Password
              </button>
            </div>
          </div>

          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-3">
            <h3 className="text-base font-semibold">Telemetry Privacy</h3>
            <p className="text-xs text-[#4E554B] leading-relaxed">
              Partner companies can only view your ESP32 telemetry after your explicit approval. You
              can revoke access anytime.
            </p>
            <button
              onClick={() => navigate('/customer/monitoring')}
              className="w-full py-2.5 rounded-xl border border-[#1D241E]/25 bg-white text-xs font-semibold"
            >
              Manage Data Consents
            </button>
          </div>
        </div>
      </div>
    </CustomerPortalShell>
  );
};

export const CustomerSupportPage: React.FC = () => {
  const { complaints, companies, submitComplaint } = useApp();
  const [category, setCategory] = useState<ComplaintCategory>('OrderIssue');
  const [targetName, setTargetName] = useState(companies[0]?.name || 'SolTwin Platform');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) return;
    await submitComplaint({
      category,
      targetType: targetName === 'SolTwin Platform' ? 'Platform' : 'Company',
      targetName,
      subject,
      description,
    });
    setSubject('');
    setDescription('');
  };

  return (
    <CustomerPortalShell
      breadcrumb="SolTwin Customer / Support"
      pageTitle="Complaints & Platform Support"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-3.5"
        >
          <h3 className="text-base font-semibold">Submit a Complaint or Support Ticket</h3>
          <div>
            <label className="block text-xs font-semibold mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
              className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs"
            >
              <option value="OrderIssue">OrderIssue</option>
              <option value="InstallationDelay">InstallationDelay</option>
              <option value="MaintenanceService">MaintenanceService</option>
              <option value="TechnicalIssue">TechnicalIssue</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Target Company / Platform</label>
            <select
              value={targetName}
              onChange={(e) => setTargetName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs"
            >
              <option value="SolTwin Platform">SolTwin Platform</option>
              {companies.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Subject</label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Summarize your issue..."
              className="w-full px-3.5 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Details</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#314B3A] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Submit Complaint
          </button>
        </form>

        <div className="lg:col-span-7 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-3">
          <h3 className="text-base font-semibold">My Tracked Complaints ({complaints.length})</h3>
          {complaints.map((c) => (
            <div key={c.id} className="bg-white border border-[#DED7C8] rounded-xl p-4 space-y-1.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-mono-num text-xs font-semibold text-[#314B3A]">{c.id}</span>
                <StatusBadge
                  label={c.status}
                  tone={
                    c.status === 'Resolved'
                      ? 'green'
                      : c.status === 'Escalated'
                      ? 'rust'
                      : 'amber'
                  }
                />
              </div>
              <div className="text-sm font-semibold">{c.subject}</div>
              <div className="text-xs text-[#62695E]">
                {c.category} · Target: {c.targetName} · {c.createdAt}
              </div>
              {c.resolutionNote && (
                <div className="text-xs text-[#2E6B40] bg-[#F2F7F3] p-2 rounded-lg mt-1">
                  Resolution: {c.resolutionNote}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </CustomerPortalShell>
  );
};
