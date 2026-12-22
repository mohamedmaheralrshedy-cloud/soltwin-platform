import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Sparkles, TrendingUp, WifiOff } from 'lucide-react';
import { CustomerPortalShell } from './CustomerPortalShell';
import { CameraGridSection } from '../../components/CameraGridSection';
import { Modal, StatusBadge, TelemetryAreaChart } from '../../components/ui';
import { useApp } from '../../context/AppContext';

export const MonitoringSystemPage: React.FC = () => {
  const {
    solarSystems,
    cameraDevices,
    cycleCameraStatus,
    dataAccessRequests,
    respondDataAccessRequest,
    setActiveCheckoutTarget,
    unlockAdvancedAiReport,
  } = useApp();
  const navigate = useNavigate();

  const system = solarSystems[0];
  const [reportPeriod, setReportPeriod] = useState<'Daily' | 'Weekly' | 'Monthly'>('Daily');
  const [simulateOffline, setSimulateOffline] = useState(false);
  const [subModalOpen, setSubModalOpen] = useState(false);

  if (!system) {
    return (
      <CustomerPortalShell breadcrumb="SolTwin Customer / Live IoT Telemetry" pageTitle="Monitoring System">
        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-8 text-center text-xs text-[#62695E]">
          No active monitoring unit linked to your account yet.
        </div>
      </CustomerPortalShell>
    );
  }

  const customerConsents = dataAccessRequests.filter((d) => d.customerId === system.customerId);
  const systemCameras = cameraDevices.filter((c) => c.systemId === system.id);
  const periodData = {
    Daily: { yield: '52.4 kWh', peak: '9.42 kW', predicted: `${system.predictedTomorrowKwh} kWh` },
    Weekly: { yield: '368.0 kWh', peak: '9.65 kW', predicted: '382.5 kWh' },
    Monthly: {
      yield: '1,482.0 kWh',
      peak: '10.10 kW',
      predicted: `${system.predictedMonthlyKwh.toLocaleString()} kWh`,
    },
  }[reportPeriod];

  return (
    <CustomerPortalShell
      breadcrumb="SolTwin Customer / Live IoT Telemetry"
      pageTitle={`Monitoring System (${system.id} · ESP32)`}
      headerActions={
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSimulateOffline((v) => !v)}
            className="px-3 py-1.5 rounded-xl border border-[#DED7C8] bg-white text-xs font-medium"
          >
            {simulateOffline ? 'Restore ESP32 Online' : 'Simulate Offline'}
          </button>
          <button
            onClick={() => setSubModalOpen(true)}
            className="px-3.5 py-1.5 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white text-xs font-semibold"
          >
            Request AI &amp; Monitoring Subscription
          </button>
          <StatusBadge
            label={simulateOffline ? 'ESP32 Offline · Last sync 12:00' : 'ESP32 Online · 15-min Sync'}
            tone={simulateOffline ? 'rust' : 'green'}
          />
        </div>
      }
    >
      <div className="space-y-5">
        {simulateOffline && (
          <div className="bg-[#FDF2F0] border border-[#E6B8B2] rounded-2xl p-4 flex items-center gap-3 text-xs text-[#A63022]">
            <WifiOff className="w-4 h-4 shrink-0" />
            <span>
              <strong>ESP32 Disconnected (SRS 3.5.2):</strong> Telemetry node stopped transmitting.
              Showing latest recorded measurements with timestamp (11 Dec 2026, 12:00) — missing
              readings are marked unavailable rather than inferred.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="text-xs text-[#62695E]">DC Power Output</div>
            <div className="text-2xl font-bold font-mono-num text-[#2E6B40] mt-1">
              {simulateOffline ? 'Unavailable' : `${system.dcPowerKw} kW`}
            </div>
            <div className="text-[11px] text-[#62695E] mt-1">
              78.5% of {system.capacityKw} kW rated capacity
            </div>
          </div>
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="text-xs text-[#62695E]">String DC Voltage / Current</div>
            <div className="text-2xl font-bold font-mono-num mt-1">
              {simulateOffline ? '— / —' : `${system.dcVoltageV} V / ${system.dcCurrentA} A`}
            </div>
            <div className="text-[11px] text-[#62695E] mt-1">Balanced across String 1 &amp; 2</div>
          </div>
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="text-xs text-[#62695E]">Panel / Ambient Temp</div>
            <div className="text-2xl font-bold font-mono-num mt-1">
              {system.panelTempC} °C / {system.ambientTempC} °C
            </div>
            <div className="text-[11px] font-medium text-[#2E6B40] mt-1">
              Within normal thermal range
            </div>
          </div>
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="text-xs text-[#62695E]">Battery State of Charge</div>
            <div className="text-2xl font-bold font-mono-num mt-1">
              {system.batterySocPercent}%
            </div>
            <div className="text-[11px] text-[#62695E] mt-1">
              Charging at +{system.batteryChargeRateKw} kW
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <h2 className="text-base font-semibold">Today&apos;s 15-Minute DC Power Curve</h2>
                <p className="text-xs text-[#62695E]">
                  Real-time generation (kW) from ESP32 telemetry node
                </p>
              </div>
              <span className="text-xs font-mono-num text-[#62695E]">11 Dec 2026</span>
            </div>
            <TelemetryAreaChart
              points={system.telemetryCurve.map((p) => ({ time: p.time, value: p.powerKw }))}
            />
          </div>

          <div className="lg:col-span-5 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold">ESP32-CAM Vision</h2>
              <StatusBadge
                label={`AI Result: ${system.latestImageAnalysis.classificationLabel} (${Math.round(
                  system.latestImageAnalysis.confidence * 100
                )}%)`}
                tone="amber"
              />
            </div>

            <div className="h-40 rounded-xl overflow-hidden border border-[#DED7C8] relative bg-[#2A3A4A]">
              <svg viewBox="0 0 400 180" className="w-full h-full">
                <rect width="400" height="180" fill="#B6C6D4" />
                <polygon
                  points="20,160 140,25 380,25 320,160"
                  fill="#23374B"
                  stroke="#E5E9EC"
                  strokeWidth="3"
                />
                {[0, 1, 2, 3, 4].map((i) => (
                  <line
                    key={i}
                    x1={50 + i * 58}
                    y1={160}
                    x2={160 + i * 44}
                    y2={25}
                    stroke="#6D8CA8"
                    strokeWidth="1.5"
                  />
                ))}
                {[55, 90, 125].map((y) => (
                  <line key={y} x1="40" y1={y} x2="365" y2={y} stroke="#6D8CA8" strokeWidth="1.2" />
                ))}
                <ellipse cx="220" cy="105" rx="95" ry="38" fill="#D5B883" fillOpacity="0.34" />
              </svg>
              <div className="absolute bottom-2 start-2 px-2 py-0.5 rounded bg-black/60 text-white text-[10px] font-mono-num">
                {system.latestImageAnalysis.cameraSerial} · {system.latestImageAnalysis.capturedAt}
              </div>
            </div>

            <p className="text-xs text-[#4E554B] leading-relaxed">
              {system.latestImageAnalysis.summary}
            </p>

            <button
              onClick={() => navigate('/customer/solar-system')}
              className="w-full py-2.5 rounded-xl border border-[#1D241E]/25 bg-white hover:bg-[#FAF8F3] text-xs font-semibold"
            >
              View Maintenance Schedule
            </button>
          </div>
        </div>

        <CameraGridSection
          cameras={systemCameras}
          forceAllOffline={simulateOffline}
          onCycleCameraStatus={cycleCameraStatus}
        />

        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">
                Historical Energy Reports &amp; AI Yield Prediction
              </h2>
              <p className="text-xs text-[#62695E]">
                Basic daily/weekly/monthly reports + Random Forest Regression energy forecasting
                (decision-support)
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex gap-1.5">
                {(['Daily', 'Weekly', 'Monthly'] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => setReportPeriod(p)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                      reportPeriod === p
                        ? 'bg-[#314B3A] text-white'
                        : 'bg-white border border-[#DED7C8]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setSubModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white text-xs font-semibold"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Request AI Subscription ({system.subscriptionPlan || 'Annual'})
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-[#DED7C8] rounded-xl p-4">
              <div className="text-xs text-[#62695E]">{reportPeriod} Measured Generation</div>
              <div className="text-xl font-bold font-mono-num mt-1">{periodData.yield}</div>
              <div className="text-[11px] text-[#2E6B40] mt-1">Peak DC: {periodData.peak}</div>
            </div>

            <div className="bg-white border border-[#DED7C8] rounded-xl p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#62695E]">Random Forest Sensor Analysis</span>
                <StatusBadge label="Normal Pattern" tone="green" />
              </div>
              <div className="text-sm font-semibold mt-2">
                No internal short-circuit or thermal runaway detected
              </div>
              <div className="text-[11px] text-[#62695E] mt-1">
                Surface dust advisory active from EfficientNetV2B1 (0.89 confidence)
              </div>
            </div>

            <div className="bg-white border border-[#DED7C8] rounded-xl p-4">
              {system.hasAdvancedAiReportAccess ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#62695E]">
                      AI Energy Prediction ({reportPeriod})
                    </span>
                    <Sparkles className="w-4 h-4 text-[#D69B2E]" />
                  </div>
                  <div className="text-xl font-bold font-mono-num text-[#314B3A] mt-1 flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4" />
                    {periodData.predicted}
                  </div>
                  <div className="text-[11px] text-[#62695E] mt-1">
                    Estimated forecast (R² = 0.93) · Included in Annual plan
                  </div>
                </>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    <Lock className="w-3.5 h-3.5 text-[#C98A2B]" />
                    Paid Advanced AI Report
                  </div>
                  <p className="text-[11px] text-[#62695E]">
                    Unlock Random Forest yield forecasting via separate purchase (EGP 250) or
                    upgrade to Annual Premium.
                  </p>
                  <button
                    onClick={() => unlockAdvancedAiReport(system.id)}
                    className="px-3 py-1.5 rounded-lg bg-[#314B3A] text-white text-[11px] font-semibold"
                  >
                    Unlock Report (EGP 250)
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-3">
          <div>
            <h2 className="text-base font-semibold">Partner Data-Access Consents</h2>
            <p className="text-xs text-[#62695E]">
              Control which partner companies can read your live ESP32 telemetry and fault
              diagnostics.
            </p>
          </div>

          <div className="space-y-2.5">
            {customerConsents.map((dar) => (
              <div
                key={dar.id}
                className="bg-white border border-[#DED7C8] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono-num text-xs text-[#62695E]">{dar.id}</span>
                    <span className="text-sm font-semibold">{dar.companyName}</span>
                    <StatusBadge
                      label={dar.status === 'Pending' ? 'Pending Approval' : dar.status}
                      tone={
                        dar.status === 'Approved'
                          ? 'green'
                          : dar.status === 'Pending'
                          ? 'amber'
                          : 'rust'
                      }
                    />
                  </div>
                  <div className="text-xs text-[#4E554B] mt-1">
                    Scope: {dar.scopes.join(', ')} · Duration: {dar.durationLabel}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {dar.status === 'Pending' ? (
                    <>
                      <button
                        onClick={() => respondDataAccessRequest(dar.id, 'Rejected')}
                        className="px-4 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs font-semibold"
                      >
                        Decline
                      </button>
                      <button
                        onClick={() => respondDataAccessRequest(dar.id, 'Approved')}
                        className="px-4 py-2 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white text-xs font-semibold"
                      >
                        Approve Access
                      </button>
                    </>
                  ) : dar.status === 'Approved' ? (
                    <button
                      onClick={() => respondDataAccessRequest(dar.id, 'Revoked')}
                      className="px-4 py-2 rounded-xl border border-[#A63022] text-[#A63022] text-xs font-semibold"
                    >
                      Revoke Access
                    </button>
                  ) : (
                    <span className="text-xs text-[#62695E]">Access blocked</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Modal
        open={subModalOpen}
        onClose={() => setSubModalOpen(false)}
        title="Monitoring Subscription Plans"
        subtitle="Select a Monthly or Annual monitoring plan for ESP32 telemetry & AI vision"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-xl p-4 space-y-3">
            <div className="font-semibold text-sm">Monthly Plan</div>
            <div className="text-xl font-bold font-mono-num">EGP 450 / mo</div>
            <ul className="space-y-1 text-[#4E554B]">
              <li>• 15-min ESP32 sensor telemetry</li>
              <li>• 4× daily ESP32-CAM AI classification</li>
              <li>• Basic daily/weekly/monthly reports</li>
            </ul>
            <button
              onClick={() => {
                setActiveCheckoutTarget({
                  purpose: 'MonitoringSubscription',
                  subscriptionPlan: 'Monthly',
                  title: 'Monthly Monitoring Plan',
                  partnerName: 'SolTwin Platform Subscription',
                  amountEgp: 450,
                  milestoneLabel: 'Monthly Plan',
                });
                setSubModalOpen(false);
                navigate('/customer/payments/checkout');
              }}
              className="w-full py-2 rounded-xl border border-[#314B3A] text-[#314B3A] font-semibold bg-white"
            >
              Select Monthly
            </button>
          </div>

          <div className="bg-[#F5F2EA] border-2 border-[#314B3A] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm">Annual Premium</span>
              <StatusBadge label="Best Value" tone="green" />
            </div>
            <div className="text-xl font-bold font-mono-num">EGP 4,800 / yr</div>
            <ul className="space-y-1 text-[#4E554B]">
              <li>• Everything in Monthly</li>
              <li>• Unlimited Paid Advanced AI Reports</li>
              <li>• Random Forest yield predictions</li>
            </ul>
            <button
              onClick={() => {
                setActiveCheckoutTarget({
                  purpose: 'MonitoringSubscription',
                  subscriptionPlan: 'Annual',
                  title: 'Annual Monitoring & AI Plan',
                  partnerName: 'SolTwin Platform Subscription',
                  amountEgp: 4800,
                  milestoneLabel: 'Annual Premium Plan',
                });
                setSubModalOpen(false);
                navigate('/customer/payments/checkout');
              }}
              className="w-full py-2 rounded-xl bg-[#314B3A] text-white font-semibold"
            >
              Renew / Upgrade Annual
            </button>
          </div>
        </div>
      </Modal>
    </CustomerPortalShell>
  );
};
