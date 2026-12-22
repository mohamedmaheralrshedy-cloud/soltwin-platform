import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, Check, Languages } from 'lucide-react';
import { CustomerPortalShell } from './CustomerPortalShell';
import { StatusBadge } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { EGYPT_GOVERNORATES } from '../../data/egyptGovernorates';
import { MonitoringConfiguration, UsagePurpose } from '../../types/domain';

type StepKey = 'site' | 'usage' | 'energy' | 'panels' | 'monitoring' | 'review';

export const RequestSystemPage: React.FC = () => {
  const { companies, submitCompleteSystemRequest, language, toggleLanguage, pushToast } = useApp();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const activeCompanies = companies.filter((c) => c.status === 'Active');
  const paramCompanyId = searchParams.get('company');
  const paramCompany = companies.find((c) => c.id === paramCompanyId);

  const initialQuotationType: 'CompleteSolarSystem' | 'CompleteMonitoringSystem' =
    paramCompany?.companyType === 'MonitoringHardware'
      ? 'CompleteMonitoringSystem'
      : 'CompleteSolarSystem';

  const [quotationType, setQuotationType] = useState<
    'CompleteSolarSystem' | 'CompleteMonitoringSystem'
  >(initialQuotationType);

  const matchingCompanies = useMemo(() => {
    const targetType =
      quotationType === 'CompleteSolarSystem' ? 'SolarEnergy' : 'MonitoringHardware';
    return activeCompanies.filter((c) => c.companyType === targetType);
  }, [activeCompanies, quotationType]);

  const [selectedCompanyIds, setSelectedCompanyIds] = useState<string[]>(() => {
    if (
      paramCompany &&
      paramCompany.status === 'Active' &&
      ((initialQuotationType === 'CompleteSolarSystem' &&
        paramCompany.companyType === 'SolarEnergy') ||
        (initialQuotationType === 'CompleteMonitoringSystem' &&
          paramCompany.companyType === 'MonitoringHardware'))
    ) {
      return [paramCompany.id];
    }
    const fallback = activeCompanies.find(
      (c) =>
        c.companyType ===
        (initialQuotationType === 'CompleteSolarSystem' ? 'SolarEnergy' : 'MonitoringHardware')
    );
    return fallback ? [fallback.id] : [];
  });

  const steps = useMemo<{ key: StepKey; label: string }[]>(() => {
    if (quotationType === 'CompleteSolarSystem') {
      return [
        { key: 'site', label: 'Site' },
        { key: 'usage', label: 'Usage purpose' },
        { key: 'energy', label: 'Energy requirements' },
        { key: 'review', label: 'Review' },
      ];
    }
    return [
      { key: 'site', label: 'Site' },
      { key: 'usage', label: 'Usage purpose' },
      { key: 'energy', label: 'Energy requirements' },
      { key: 'panels', label: 'Panels & strings' },
      { key: 'monitoring', label: 'Monitoring configuration' },
      { key: 'review', label: 'Review' },
    ];
  }, [quotationType]);

  const [stepIndex, setStepIndex] = useState(0);
  const safeStepIndex = Math.min(stepIndex, steps.length - 1);
  const currentStep = steps[safeStepIndex];

  const [siteLabel, setSiteLabel] = useState('El-Shawaria, Nag Hammadi');
  const [governorate, setGovernorate] = useState('Qena');
  const [address, setAddress] = useState('El-Shawaria, Nag Hammadi, Qena, Egypt');
  const [usagePurpose, setUsagePurpose] = useState<UsagePurpose>('Residential');
  const [targetKwh, setTargetKwh] = useState(18400);
  const [monthlyBillEgp, setMonthlyBillEgp] = useState(3200);
  const [areaM2, setAreaM2] = useState(110);
  const [panelsCount, setPanelsCount] = useState(22);
  const [stringsCount, setStringsCount] = useState(2);
  const [monitoringConfig, setMonitoringConfig] =
    useState<MonitoringConfiguration>('PerString');
  const [notes, setNotes] = useState('');

  const handleQuotationTypeChange = (
    nextType: 'CompleteSolarSystem' | 'CompleteMonitoringSystem'
  ) => {
    setQuotationType(nextType);
    setStepIndex(0);
    const targetCompanyType =
      nextType === 'CompleteSolarSystem' ? 'SolarEnergy' : 'MonitoringHardware';
    const eligible = activeCompanies.filter((c) => c.companyType === targetCompanyType);
    setSelectedCompanyIds((prev) => {
      const kept = prev.filter((id) => eligible.some((c) => c.id === id));
      if (kept.length > 0) return kept;
      return eligible[0] ? [eligible[0].id] : [];
    });
  };

  const primaryCompany =
    matchingCompanies.find((c) => c.id === selectedCompanyIds[0]) || matchingCompanies[0];

  const toggleCompany = (id: string) => {
    setSelectedCompanyIds((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]
    );
  };

  const handleSubmit = async () => {
    await submitCompleteSystemRequest({
      companyIds: selectedCompanyIds,
      quotationType,
      siteLabel,
      governorate,
      address,
      usagePurpose,
      targetKwh,
      monthlyBillEgp: usagePurpose === 'Residential' ? monthlyBillEgp : 0,
      areaM2,
      panelsCount,
      stringsCount,
      monitoringConfig,
      notes,
    });
    navigate('/customer/requests');
  };

  const pct = Math.round(((safeStepIndex + 1) / steps.length) * 100);

  return (
    <CustomerPortalShell
      breadcrumb="SolTwin Customer / Companies / Request Complete System"
      pageTitle="Request Complete System"
      headerActions={
        <div className="flex items-center gap-2">
          <button
            onClick={() => pushToast('Draft saved locally.', 'info')}
            className="px-3.5 py-2 rounded-xl border border-[#DED7C8] bg-white hover:bg-[#F5F2EA] text-xs font-medium"
          >
            Save as draft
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
      <div className="space-y-4">
        {primaryCompany && (
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#314B3A] text-white font-semibold flex items-center justify-center">
                {primaryCompany.initials}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base font-semibold text-[#1D241E]">{primaryCompany.name}</h2>
                  <StatusBadge label="Verified" tone="green" icon="check" />
                </div>
                <p className="text-xs text-[#62695E] mt-0.5">
                  {primaryCompany.companyType === 'SolarEnergy'
                    ? 'Solar energy company'
                    : 'Sensors & IoT company'}{' '}
                  · {primaryCompany.governorate} · Est. {primaryCompany.establishedYear} · ★{' '}
                  {primaryCompany.rating} / 5 · {primaryCompany.projectsCount} deployments
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="px-3 py-1.5 rounded-xl border border-[#DED7C8] bg-white text-xs">
                <div className="text-[10px] text-[#62695E]">System type</div>
                <select
                  value={quotationType}
                  onChange={(e) =>
                    handleQuotationTypeChange(
                      e.target.value as 'CompleteSolarSystem' | 'CompleteMonitoringSystem'
                    )
                  }
                  className="font-semibold bg-transparent focus:outline-none"
                >
                  <option value="CompleteSolarSystem">Complete solar system</option>
                  <option value="CompleteMonitoringSystem">Complete monitoring system</option>
                </select>
              </div>
              <button
                onClick={() => navigate('/customer')}
                className="px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-xs font-semibold"
              >
                Change company
              </button>
            </div>
          </div>
        )}

        <div className="bg-[#FCF3D9] border border-[#E5C98B] rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[#6B460B]">
            <AlertTriangle className="w-4 h-4 shrink-0 text-[#C98A2B]" />
            <span>
              You already have an open request with {primaryCompany?.name || 'this partner'} for
              this site.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => navigate('/customer/requests')}
              className="px-3 py-1.5 rounded-lg bg-[#314B3A] text-white text-xs font-semibold"
            >
              View request
            </button>
            <button
              onClick={() => setStepIndex(0)}
              className="px-3 py-1.5 rounded-lg bg-white border border-[#DED7C8] text-xs font-semibold"
            >
              Create a separate system request
            </button>
          </div>
        </div>

        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-3.5">
          <div className="flex items-center justify-between text-xs text-[#62695E] mb-2">
            <span>
              Step {safeStepIndex + 1} of {steps.length} · {currentStep.label}
            </span>
            <span className="font-mono-num">{pct}%</span>
          </div>
          <div className="h-1.5 bg-[#E0DACB] rounded-full overflow-hidden">
            <div className="h-full bg-[#314B3A] transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-3 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-3 space-y-2">
            {steps.map((s, idx) => {
              const isCurrent = safeStepIndex === idx;
              const isDone = safeStepIndex > idx;
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setStepIndex(idx)}
                  className={`w-full px-3 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2.5 text-start border transition-colors ${
                    isCurrent
                      ? 'bg-[#314B3A] text-white border-[#314B3A]'
                      : 'bg-white text-[#1D241E] border-[#DED7C8] hover:bg-[#FAF8F3]'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0 ${
                      isCurrent
                        ? 'bg-white text-[#314B3A]'
                        : isDone
                        ? 'bg-[#2E6B40] text-white'
                        : 'bg-[#F0ECE1] text-[#62695E]'
                    }`}
                  >
                    {isDone ? <Check className="w-3 h-3" /> : idx + 1}
                  </span>
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-6 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 sm:p-6 space-y-4">
            {currentStep.key === 'site' && (
              <>
                <h3 className="text-lg font-semibold">Site details</h3>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Site label</label>
                  <input
                    value={siteLabel}
                    onChange={(e) => setSiteLabel(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Governorate</label>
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
                  <label className="block text-xs font-semibold mb-1.5">Full address</label>
                  <input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                  />
                </div>
              </>
            )}

            {currentStep.key === 'usage' && (
              <>
                <h3 className="text-lg font-semibold">Usage purpose</h3>
                <p className="text-xs text-[#62695E]">
                  Select how the solar installation will primarily be used.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {(['Residential', 'Commercial', 'Farm', 'Station'] as UsagePurpose[]).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setUsagePurpose(u)}
                      className={`p-4 rounded-xl border text-start text-sm font-semibold ${
                        usagePurpose === u
                          ? 'bg-[#314B3A] text-white border-[#314B3A]'
                          : 'bg-white border-[#DED7C8] text-[#1D241E]'
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </>
            )}

            {currentStep.key === 'energy' && (
              <>
                <h3 className="text-lg font-semibold">Energy requirements</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      Target energy output (kWh / year)
                    </label>
                    <input
                      type="number"
                      value={targetKwh}
                      onChange={(e) => setTargetKwh(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm font-mono-num"
                    />
                  </div>
                  {usagePurpose === 'Residential' && (
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        Average monthly electricity bill (EGP)
                      </label>
                      <input
                        type="number"
                        value={monthlyBillEgp}
                        onChange={(e) => setMonthlyBillEgp(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm font-mono-num"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      Available installation area (m²)
                    </label>
                    <input
                      type="number"
                      value={areaM2}
                      onChange={(e) => setAreaM2(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm font-mono-num"
                    />
                  </div>
                </div>
              </>
            )}

            {currentStep.key === 'panels' && (
              <>
                <h3 className="text-lg font-semibold">Panels &amp; strings</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      Total number of solar panels
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={panelsCount}
                      onChange={(e) => setPanelsCount(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm font-mono-num"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">Number of strings</label>
                    <input
                      type="number"
                      min={1}
                      value={stringsCount}
                      onChange={(e) => setStringsCount(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm font-mono-num"
                    />
                  </div>
                </div>
                <div className="bg-white border border-[#DED7C8] rounded-xl p-3 text-xs text-[#62695E]">
                  Estimated array size:{' '}
                  <strong className="text-[#1D241E] font-mono-num">
                    {((panelsCount * 550) / 1000).toFixed(1)} kWp
                  </strong>{' '}
                  (~{Math.round(panelsCount / Math.max(stringsCount, 1))} panels per string)
                </div>
              </>
            )}

            {currentStep.key === 'monitoring' && (
              <>
                <h3 className="text-lg font-semibold">Monitoring configuration</h3>
                <p className="text-xs text-[#62695E]">
                  Specify whether ESP32 + sensors will monitor each panel individually or per string.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setMonitoringConfig('PerString')}
                    className={`p-4 rounded-xl border text-start ${
                      monitoringConfig === 'PerString'
                        ? 'bg-[#314B3A] text-white border-[#314B3A]'
                        : 'bg-white border-[#DED7C8]'
                    }`}
                  >
                    <div className="text-sm font-semibold">Per string</div>
                    <div className="text-xs opacity-80 mt-1">
                      1 ESP32 telemetry node per string ({stringsCount} strings · {panelsCount}{' '}
                      panels)
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMonitoringConfig('PerPanel')}
                    className={`p-4 rounded-xl border text-start ${
                      monitoringConfig === 'PerPanel'
                        ? 'bg-[#314B3A] text-white border-[#314B3A]'
                        : 'bg-white border-[#DED7C8]'
                    }`}
                  >
                    <div className="text-sm font-semibold">Per panel</div>
                    <div className="text-xs opacity-80 mt-1">
                      Individual panel-level telemetry across all {panelsCount} panels
                    </div>
                  </button>
                </div>
              </>
            )}

            {currentStep.key === 'review' && (
              <>
                <h3 className="text-lg font-semibold">Review &amp; distribute request</h3>
                <p className="text-xs text-[#62695E]">
                  Showing verified{' '}
                  <strong>
                    {quotationType === 'CompleteSolarSystem'
                      ? 'Solar Energy companies'
                      : 'Sensors & IoT companies'}
                  </strong>{' '}
                  matching your selected system type.
                </p>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {matchingCompanies.map((c) => {
                    const checked = selectedCompanyIds.includes(c.id);
                    return (
                      <label
                        key={c.id}
                        className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#DED7C8] cursor-pointer text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleCompany(c.id)}
                            className="accent-[#314B3A]"
                          />
                          <span className="font-semibold">{c.name}</span>
                        </div>
                        <span className="text-[#62695E]">
                          {c.companyType === 'SolarEnergy' ? 'Solar Energy' : 'IoT Sensors'}
                        </span>
                      </label>
                    );
                  })}
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Additional notes for partner engineers
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., Flat concrete roof with unobstructed southern exposure."
                    className="w-full px-3.5 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs"
                  />
                </div>
              </>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-[#E5DFD3]">
              <button
                type="button"
                disabled={safeStepIndex === 0}
                onClick={() => setStepIndex((s) => Math.max(0, s - 1))}
                className="px-4 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs font-semibold disabled:opacity-50"
              >
                Back
              </button>
              {safeStepIndex < steps.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setStepIndex((s) => Math.min(steps.length - 1, s + 1))}
                  className="px-5 py-2 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white text-xs font-semibold"
                >
                  Continue
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="px-5 py-2 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white text-xs font-semibold"
                >
                  Submit System Request ({selectedCompanyIds.length})
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-3 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-3 text-xs">
            <h3 className="text-base font-semibold text-[#1D241E]">Request summary</h3>
            <div className="divide-y divide-[#E5DFD3]">
              <div className="py-2 flex justify-between gap-2">
                <span className="text-[#62695E]">Company</span>
                <span className="font-semibold text-end">{primaryCompany?.name}</span>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <span className="text-[#62695E]">System type</span>
                <span className="font-semibold text-end">
                  {quotationType === 'CompleteSolarSystem'
                    ? 'Complete solar system'
                    : 'Complete monitoring system'}
                </span>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <span className="text-[#62695E]">Site</span>
                <span className="text-end">{siteLabel}</span>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <span className="text-[#62695E]">Governorate</span>
                <span className="text-end">{governorate}</span>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <span className="text-[#62695E]">Usage</span>
                <span className="text-end">{usagePurpose}</span>
              </div>
              {quotationType === 'CompleteMonitoringSystem' && (
                <>
                  <div className="py-2 flex justify-between gap-2">
                    <span className="text-[#62695E]">Panels &amp; strings</span>
                    <span className="font-mono-num text-end">
                      {panelsCount} panels · {stringsCount} strings
                    </span>
                  </div>
                  <div className="py-2 flex justify-between gap-2">
                    <span className="text-[#62695E]">Monitoring</span>
                    <span className="text-end">
                      {monitoringConfig === 'PerString' ? 'Per string' : 'Per panel'}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </CustomerPortalShell>
  );
};
