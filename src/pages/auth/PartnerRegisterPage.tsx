import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Cpu,
  Languages,
  ShieldCheck,
  Sun,
  Wrench,
} from 'lucide-react';
import { SolTwinLogo } from '../../components/Logo';
import { useApp } from '../../context/AppContext';
import { EGYPT_GOVERNORATES } from '../../data/egyptGovernorates';
import { CompanyType, CompanyUserRole, TechnicianSpecialization } from '../../types/domain';
import { normalizeWhatsAppDigits } from '../../utils/whatsapp';

export const PartnerRegisterPage: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const {
    companies,
    registerPartnerCompany,
    registerPartnerTechnician,
    language,
    toggleLanguage,
  } = useApp();
  const navigate = useNavigate();

  const activeCompanies = companies.filter((c) => c.status === 'Active');

  const [partnerRole, setPartnerRole] = useState<CompanyUserRole>('CompanyOwner');
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [ownerName, setOwnerName] = useState('Eng. Tarek El-Shenawy');
  const [ownerMobile, setOwnerMobile] = useState('+20 122 840 9911');
  const [useMobileAsWhatsApp, setUseMobileAsWhatsApp] = useState(true);
  const [businessEmail, setBusinessEmail] = useState('tarek@nilesun.eg');
  const [password, setPassword] = useState('SolTwin2026!');

  // Technician-specific partner permissions & assignment
  const [affiliatedCompanyId, setAffiliatedCompanyId] = useState(
    activeCompanies[0]?.id || 'CMP-104'
  );
  const [techSpecialization, setTechSpecialization] =
    useState<TechnicianSpecialization>('Maintenance');
  const [techServiceAreas, setTechServiceAreas] = useState('Cairo, Giza');

  // Company Owner registration fields
  const [companyName, setCompanyName] = useState('SunValley Grid Solutions');
  const [hotline, setHotline] = useState('+20 2 3850 1120');
  const [governorate, setGovernorate] = useState('Giza');
  const [serviceGovernorates, setServiceGovernorates] = useState('Cairo, Giza, Alexandria');
  const [description, setDescription] = useState(
    'Residential hybrid solar EPC & battery storage contractor accredited by NREA.'
  );

  const [companyType, setCompanyType] = useState<CompanyType>('SolarEnergy');

  const [crNumber, setCrNumber] = useState('CR-112940-GIZA');
  const [taxNumber, setTaxNumber] = useState('TAX-512-904-118');
  const [accreditationNumber, setAccreditationNumber] = useState('NREA-EPC-2026-309');

  const handleRoleChange = (role: CompanyUserRole) => {
    setPartnerRole(role);
    setStep(1);
    if (role === 'Technician' && ownerName === 'Eng. Tarek El-Shenawy') {
      setOwnerName('Mahmoud Ragab');
      setBusinessEmail('tech.new@nilesun.eg');
    } else if (role === 'CompanyOwner' && ownerName === 'Mahmoud Ragab') {
      setOwnerName('Eng. Tarek El-Shenawy');
      setBusinessEmail('tarek@nilesun.eg');
    }
  };

  const handleSubmitTechnician = async (e: React.FormEvent) => {
    e.preventDefault();
    await registerPartnerTechnician({
      name: ownerName.trim() || 'Partner Technician',
      phone: ownerMobile.trim(),
      whatsAppNumber: useMobileAsWhatsApp ? ownerMobile.trim() : null,
      email: businessEmail.trim(),
      companyId: affiliatedCompanyId,
      governorate,
      specialization: techSpecialization,
      serviceAreas: techServiceAreas.trim() || governorate,
      password,
    });
    navigate('/technician');
  };

  const handleSubmitApplication = async () => {
    const waNumber = useMobileAsWhatsApp ? ownerMobile.trim() || hotline.trim() : null;
    const e164 = normalizeWhatsAppDigits(waNumber);
    await registerPartnerCompany({
      name: companyName,
      companyType,
      status: 'Pending',
      governorate,
      serviceGovernorates,
      establishedYear: 2024,
      hotline,
      whatsAppNumber: waNumber,
      whatsAppLink: e164 ? `https://wa.me/${e164}` : null,
      description,
      documents: [
        { id: 'D1', type: 'CommercialRegister', documentNumber: crNumber, verified: false },
        { id: 'D2', type: 'TaxCard', documentNumber: taxNumber, verified: false },
        {
          id: 'D3',
          type: 'AccreditationCertificate',
          documentNumber: accreditationNumber,
          verified: false,
        },
      ],
    });
    navigate('/account-status');
  };

  const content = (
    <div className="max-w-3xl w-full mx-auto space-y-4">
        {partnerRole === 'CompanyOwner' && (
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { num: 1, label: '1. Role & Account' },
              { num: 2, label: '2. Profile' },
              { num: 3, label: '3. Company Type' },
              { num: 4, label: '4. Documents' },
            ].map((s) => (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num as 1 | 2 | 3 | 4)}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-medium text-start border transition-colors ${
                  step === s.num
                    ? 'bg-[#314B3A] text-white border-[#314B3A]'
                    : 'bg-white text-[#1D241E] border-[#DED7C8]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}

        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-6 sm:p-7 space-y-5">
          {step === 1 && (
            <>
              <div>
                <h1 className="text-2xl font-semibold text-[#1D241E]">
                  Partner Sign Up &amp; Permissions
                </h1>
                <p className="text-xs text-[#62695E] mt-1">
                  Choose your Partner role (`Company Owner` or `Field Technician`) to define your
                  workspace access permissions.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleRoleChange('CompanyOwner')}
                  className={`p-4 rounded-2xl border text-start transition-all ${
                    partnerRole === 'CompanyOwner'
                      ? 'border-[#314B3A] bg-white ring-2 ring-[#314B3A]/20'
                      : 'border-[#DED7C8] bg-white/70'
                  }`}
                >
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-[#314B3A] text-white flex items-center justify-center">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#1D241E]">Company Owner</div>
                      <div className="text-[11px] text-[#62695E]">Full Partner Permissions</div>
                    </div>
                  </div>
                  <p className="text-[11px] text-[#4E554B] leading-relaxed">
                    Register a new company, manage catalog, quotes, orders, technicians, and
                    financial settlements.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleRoleChange('Technician')}
                  className={`p-4 rounded-2xl border text-start transition-all ${
                    partnerRole === 'Technician'
                      ? 'border-[#314B3A] bg-white ring-2 ring-[#314B3A]/20'
                      : 'border-[#DED7C8] bg-white/70'
                  }`}
                >
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-[#D69B2E] text-white flex items-center justify-center">
                      <Wrench className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#1D241E]">
                        Partner Technician
                      </div>
                      <div className="text-[11px] text-[#62695E]">Field Scope Permissions</div>
                    </div>
                  </div>
                  <p className="text-[11px] text-[#4E554B] leading-relaxed">
                    Join a registered Partner company with technician permissions (assigned
                    installations &amp; maintenance visits only).
                  </p>
                </button>
              </div>

              {partnerRole === 'CompanyOwner' ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Owner full name</label>
                      <input
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Owner mobile</label>
                      <input
                        value={ownerMobile}
                        onChange={(e) => setOwnerMobile(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm font-mono-num"
                      />
                      <label className="flex items-center gap-2 text-[11px] text-[#3A4238] mt-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={useMobileAsWhatsApp}
                          onChange={(e) => setUseMobileAsWhatsApp(e.target.checked)}
                          className="rounded accent-[#314B3A]"
                        />
                        <span>Use my mobile number as company WhatsApp number</span>
                      </label>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Business email</label>
                      <input
                        type="email"
                        value={businessEmail}
                        onChange={(e) => setBusinessEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Password</label>
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#314B3A] text-white text-xs font-semibold"
                    >
                      Next: Company profile
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </>
              ) : (
                <form onSubmit={handleSubmitTechnician} className="space-y-4">
                  <div className="bg-white border border-[#DED7C8] rounded-xl p-3.5 text-xs space-y-1.5">
                    <div className="flex items-center gap-1.5 font-semibold text-[#314B3A]">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Partner Technician RBAC Permissions (CompanyUser · Technician)</span>
                    </div>
                    <div className="text-[#4E554B]">
                      • <strong>Allowed:</strong> View &amp; complete assigned field maintenance
                      visits and installations.
                    </div>
                    <div className="text-[#62695E]">
                      • <strong>Restricted:</strong> Product pricing, quotations, commission
                      settlements, and company legal settings.
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        Technician full name
                      </label>
                      <input
                        required
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Mobile number</label>
                      <input
                        required
                        value={ownerMobile}
                        onChange={(e) => setOwnerMobile(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm font-mono-num"
                      />
                      <label className="flex items-center gap-2 text-[11px] text-[#3A4238] mt-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={useMobileAsWhatsApp}
                          onChange={(e) => setUseMobileAsWhatsApp(e.target.checked)}
                          className="rounded accent-[#314B3A]"
                        />
                        <span>Use my mobile number as my WhatsApp number</span>
                      </label>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Work email</label>
                      <input
                        required
                        type="email"
                        value={businessEmail}
                        onChange={(e) => setBusinessEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Password</label>
                      <input
                        required
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Partner Company</label>
                      <select
                        value={affiliatedCompanyId}
                        onChange={(e) => setAffiliatedCompanyId(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                      >
                        {activeCompanies.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Specialization</label>
                      <select
                        value={techSpecialization}
                        onChange={(e) =>
                          setTechSpecialization(e.target.value as TechnicianSpecialization)
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                      >
                        <option value="Maintenance">Maintenance</option>
                        <option value="Installation">Installation</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Base Governorate</label>
                      <select
                        value={governorate}
                        onChange={(e) => setGovernorate(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                      >
                        {EGYPT_GOVERNORATES.map((gov) => (
                          <option key={gov.value} value={gov.value}>
                            {language === 'ar' ? `${gov.ar} (${gov.value})` : gov.value}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Service Areas</label>
                      <input
                        value={techServiceAreas}
                        onChange={(e) => setTechServiceAreas(e.target.value)}
                        placeholder="e.g. Cairo, Giza"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white text-xs font-semibold"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Create Partner Technician Account
                    </button>
                  </div>
                </form>
              )}
            </>
          )}

          {partnerRole === 'CompanyOwner' && step === 2 && (
            <>
              <div>
                <h1 className="text-2xl font-semibold text-[#1D241E]">Company Public Profile</h1>
                <p className="text-xs text-[#62695E] mt-1">
                  Displayed to customers in the verified SolTwin Marketplace after admin approval.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Registered legal name</label>
                  <input
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Hotline / dispatch phone</label>
                  <input
                    value={hotline}
                    onChange={(e) => setHotline(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">HQ Governorate</label>
                  <select
                    value={governorate}
                    onChange={(e) => setGovernorate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                  >
                    {EGYPT_GOVERNORATES.map((gov) => (
                      <option key={gov.value} value={gov.value}>
                        {language === 'ar' ? `${gov.ar} (${gov.value})` : gov.value}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Service governorates</label>
                  <input
                    value={serviceGovernorates}
                    onChange={(e) => setServiceGovernorates(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Company overview</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                />
              </div>
              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-xs font-semibold"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#314B3A] text-white text-xs font-semibold"
                >
                  Next: Company Type
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          )}

          {partnerRole === 'CompanyOwner' && step === 3 && (
            <>
              <div>
                <h1 className="text-2xl font-semibold text-[#1D241E]">Select Company Type</h1>
                <p className="text-xs text-[#62695E] mt-1">
                  Determines order routing and portal permissions (Company FR-08, FR-09, FR-10).
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setCompanyType('SolarEnergy')}
                  className={`p-5 rounded-2xl border text-start transition-all ${
                    companyType === 'SolarEnergy'
                      ? 'border-[#314B3A] bg-white ring-2 ring-[#314B3A]/20'
                      : 'border-[#DED7C8] bg-white/70'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-[#314B3A] text-white flex items-center justify-center mb-3">
                    <Sun className="w-5 h-5" />
                  </div>
                  <div className="text-sm font-semibold">Solar Panel Company (SolarEnergy)</div>
                  <p className="text-xs text-[#62695E] mt-1">
                    Supplies &amp; installs PV panels, inverters, batteries, complete solar systems,
                    and preventive maintenance.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setCompanyType('MonitoringHardware')}
                  className={`p-5 rounded-2xl border text-start transition-all ${
                    companyType === 'MonitoringHardware'
                      ? 'border-[#314B3A] bg-white ring-2 ring-[#314B3A]/20'
                      : 'border-[#DED7C8] bg-white/70'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-[#D69B2E] text-white flex items-center justify-center mb-3">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <div className="text-sm font-semibold">
                    Sensors &amp; IoT Company (MonitoringHardware)
                  </div>
                  <p className="text-xs text-[#62695E] mt-1">
                    Supplies &amp; configures ESP32 nodes, INA219/DS18B20 sensors, and ESP32-CAM
                    visual telemetry kits.
                  </p>
                </button>
              </div>
              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-xs font-semibold"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#314B3A] text-white text-xs font-semibold"
                >
                  Next: Legal Documents
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          )}

          {partnerRole === 'CompanyOwner' && step === 4 && (
            <>
              <div>
                <h1 className="text-2xl font-semibold text-[#1D241E]">
                  Legal &amp; Accreditation Documents
                </h1>
                <p className="text-xs text-[#62695E] mt-1">
                  Platform Admins verify your Commercial Register, Tax Card, and Accreditation
                  Certificate before activating your storefront.
                </p>
              </div>
              <div className="space-y-3">
                <div className="bg-white border border-[#DED7C8] rounded-xl p-4">
                  <label className="block text-xs font-semibold mb-1.5">
                    Commercial Register Number (CommercialRegister)
                  </label>
                  <input
                    value={crNumber}
                    onChange={(e) => setCrNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DED7C8] text-sm font-mono-num"
                  />
                </div>
                <div className="bg-white border border-[#DED7C8] rounded-xl p-4">
                  <label className="block text-xs font-semibold mb-1.5">
                    Tax Card Number (TaxCard)
                  </label>
                  <input
                    value={taxNumber}
                    onChange={(e) => setTaxNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DED7C8] text-sm font-mono-num"
                  />
                </div>
                <div className="bg-white border border-[#DED7C8] rounded-xl p-4">
                  <label className="block text-xs font-semibold mb-1.5">
                    Accreditation Certificate (NREA / NTRA)
                  </label>
                  <input
                    value={accreditationNumber}
                    onChange={(e) => setAccreditationNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DED7C8] text-sm font-mono-num"
                  />
                </div>
              </div>
              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-xs font-semibold"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleSubmitApplication}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white text-xs font-semibold"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Submit for Admin Review
                </button>
              </div>
            </>
          )}
        </div>
      </div>
  );

  if (embedded) return content;

  return (
    <div className="min-h-screen bg-white px-4 py-6 flex flex-col">
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <SolTwinLogo />
        <div className="flex items-center gap-3">
          <button
            onClick={toggleLanguage}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#1D241E]/25 bg-white text-xs font-medium"
          >
            <Languages className="w-3.5 h-3.5" />
            {language === 'en' ? 'العربية' : 'English'}
          </button>
          <Link to="/login" className="text-xs font-semibold text-[#1D241E] hover:underline">
            Sign in
          </Link>
        </div>
      </div>

      <div className="my-8">{content}</div>
    </div>
  );
};
