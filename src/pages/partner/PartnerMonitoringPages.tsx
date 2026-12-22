import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { PartnerPortalShell } from './PartnerPortalShell';
import { CameraGridSection } from '../../components/CameraGridSection';
import { DualTelemetryChart, Modal, StatusBadge } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { DataAccessScopeFlag } from '../../types/domain';

export const PartnerMonitoringAccessPage: React.FC = () => {
  const { dataAccessRequests, solarSystems, createDataAccessRequest } = useApp();
  const navigate = useNavigate();

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSystemId, setSelectedSystemId] = useState('SYS-112');
  const [maintenanceRef, setMaintenanceRef] = useState('MR-908');
  const [durationLabel, setDurationLabel] = useState('7 days');
  const [scopes, setScopes] = useState<DataAccessScopeFlag[]>([
    'SensorReadings',
    'PanelImages',
    'AiReports',
  ]);

  const toggleScope = (sc: DataAccessScopeFlag) => {
    setScopes((prev) =>
      prev.includes(sc) ? (prev.length > 1 ? prev.filter((x) => x !== sc) : prev) : [...prev, sc]
    );
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createDataAccessRequest({
      systemId: selectedSystemId,
      maintenanceRef: maintenanceRef || undefined,
      scopes,
      durationLabel,
    });
    setModalOpen(false);
  };

  return (
    <PartnerPortalShell
      breadcrumb="SolTwin Partner / Monitoring Access"
      pageTitle="Customer Consent & Data Access Requests"
      headerActions={
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white text-xs font-semibold"
        >
          <Lock className="w-3.5 h-3.5" />
          Create Data Access Request
        </button>
      }
    >
      <div className="space-y-5">
        <div className="bg-[#FAF8F3] border border-[#E5DFD3] rounded-2xl p-4 flex items-start gap-3 text-xs">
          <ShieldCheck className="w-4 h-4 text-[#314B3A] shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-[#1D241E]">
              Strict Customer Authorization &amp; Audit Policy
            </div>
            <p className="text-[#4E554B] mt-1 leading-relaxed">
              Pending, Rejected, Expired, or Revoked requests never grant access. Protected
              SensorReadings, PanelImages, and AiReports remain hidden until explicit customer
              approval is recorded, and every access operation is logged in{' '}
              <code>DataAccessAuditLog</code>. Platform administrators cannot bypass customer consent.
            </p>
          </div>
        </div>

        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto bg-white">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[#F5F2EA] border-b border-[#E5DFD3] text-[#62695E]">
                  <th className="p-3.5 text-start font-semibold">Request ID</th>
                  <th className="p-3.5 text-start font-semibold">Customer &amp; System</th>
                  <th className="p-3.5 text-start font-semibold">Maintenance Ref</th>
                  <th className="p-3.5 text-start font-semibold">Approved / Requested Scope</th>
                  <th className="p-3.5 text-start font-semibold">Duration / Expiry</th>
                  <th className="p-3.5 text-start font-semibold">Status</th>
                  <th className="p-3.5 text-end font-semibold">Access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DFD3]">
                {dataAccessRequests.map((dar) => (
                  <tr key={dar.id} className="hover:bg-[#FAF8F3]">
                    <td className="p-3.5 font-mono-num">{dar.id}</td>
                    <td className="p-3.5">
                      <div className="font-semibold text-[#1D241E]">{dar.customerName}</div>
                      <div className="text-[11px] font-mono-num text-[#62695E]">
                        {dar.systemId} ({dar.systemLocation})
                      </div>
                    </td>
                    <td className="p-3.5 font-mono-num">{dar.maintenanceRef || '—'}</td>
                    <td className="p-3.5">{dar.scopes.join(', ')}</td>
                    <td className="p-3.5 font-mono-num">{dar.durationLabel}</td>
                    <td className="p-3.5">
                      <StatusBadge
                        label={dar.status}
                        tone={
                          dar.status === 'Approved'
                            ? 'green'
                            : dar.status === 'Pending'
                            ? 'amber'
                            : dar.status === 'Revoked' || dar.status === 'Rejected'
                            ? 'rust'
                            : 'neutral'
                        }
                      />
                    </td>
                    <td className="p-3.5 text-end">
                      {dar.status === 'Approved' ? (
                        <button
                          onClick={() => navigate(`/partner/monitoring-data?system=${dar.systemId}`)}
                          className="px-3.5 py-1.5 rounded-xl bg-[#314B3A] text-white font-semibold"
                        >
                          Open Data
                        </button>
                      ) : dar.status === 'Revoked' ? (
                        <span className="text-[#A63022] font-semibold">Blocked</span>
                      ) : (
                        <span className="text-[#62695E]">Restricted</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Customer Data Access Request"
        subtitle="Access requires explicit customer approval before protected telemetry or AI images are exposed"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold mb-1">Customer Solar System</label>
            <select
              value={selectedSystemId}
              onChange={(e) => setSelectedSystemId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#DED7C8] bg-white"
            >
              {solarSystems.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} · {s.customerName} ({s.governorate})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Maintenance Ticket Ref (Optional)</label>
              <input
                value={maintenanceRef}
                onChange={(e) => setMaintenanceRef(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white font-mono-num"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Access Duration</label>
              <select
                value={durationLabel}
                onChange={(e) => setDurationLabel(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white"
              >
                <option value="48 hours">48 hours</option>
                <option value="7 days">7 days</option>
                <option value="30 days">30 days</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block font-semibold mb-1.5">DataAccessScope [Flags]</label>
            <div className="flex flex-wrap gap-2">
              {(['SensorReadings', 'PanelImages', 'AiReports'] as DataAccessScopeFlag[]).map(
                (sc) => (
                  <label
                    key={sc}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-[#DED7C8] bg-white cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={scopes.includes(sc)}
                      onChange={() => toggleScope(sc)}
                      className="accent-[#314B3A]"
                    />
                    <span>{sc}</span>
                  </label>
                )
              )}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#DED7C8]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#314B3A] text-white font-semibold"
            >
              Send Consent Request
            </button>
          </div>
        </form>
      </Modal>
    </PartnerPortalShell>
  );
};

export const PartnerMonitoringDataPage: React.FC = () => {
  const { solarSystems, cameraDevices, dataAccessRequests, logDataAccessView } = useApp();
  const [selectedSysId, setSelectedSysId] = useState<'SYS-104' | 'SYS-089'>('SYS-104');

  const sys = solarSystems.find((s) => s.id === selectedSysId) || solarSystems[1] || solarSystems[0];
  const systemCameras = cameraDevices.filter((c) => c.systemId === selectedSysId);
  const consent = dataAccessRequests.find((d) => d.systemId === selectedSysId);
  const isApproved = consent?.status === 'Approved';

  return (
    <PartnerPortalShell
      breadcrumb="SolTwin Partner / Monitoring Data & AI Findings"
      pageTitle="Authorized System Telemetry & Panel Inspection"
      headerActions={
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setSelectedSysId('SYS-104');
              logDataAccessView('SYS-104', 'SensorReadings');
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border ${
              selectedSysId === 'SYS-104'
                ? 'bg-[#314B3A] text-white border-[#314B3A]'
                : 'bg-white border-[#DED7C8]'
            }`}
          >
            SYS-104 (Approved)
          </button>
          <button
            onClick={() => setSelectedSysId('SYS-089')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border ${
              selectedSysId === 'SYS-089'
                ? 'bg-[#314B3A] text-white border-[#314B3A]'
                : 'bg-white border-[#DED7C8]'
            }`}
          >
            SYS-089 (Revoked)
          </button>
        </div>
      }
    >
      {!isApproved || !sys ? (
        <div className="bg-[#FDF2F0] border border-[#E6B8B2] rounded-2xl p-8 text-center max-w-2xl mx-auto space-y-3">
          <ShieldAlert className="w-10 h-10 text-[#A63022] mx-auto" />
          <StatusBadge label={`Access ${consent?.status || 'Restricted'}`} tone="rust" />
          <h2 className="text-xl font-semibold text-[#1D241E]">
            Protected Customer Telemetry Unavailable ({selectedSysId})
          </h2>
          <p className="text-xs text-[#4E554B] leading-relaxed">
            Data Access Request <strong>{consent?.id}</strong> is currently{' '}
            <strong>{consent?.status || 'Restricted'}</strong>. Per SolTwin privacy constraints and
            SRS Customer FR-14, ESP32 readings, ESP32-CAM images, and AI findings remain strictly
            hidden without active customer authorization.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="bg-[#FAF8F3] border border-[#E5DFD3] rounded-2xl p-4 space-y-1.5 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge label={`Approved · ${consent?.id}`} tone="green" />
              <span>
                Scope: <strong>{consent?.scopes.join(', ')}</strong> · Expires{' '}
                <span className="font-mono-num">{consent?.expiresAt || '17 Dec 2026'}</span> ·
                Logged in <code>DataAccessAuditLog</code>
              </span>
            </div>
            <div className="font-mono-num text-[#62695E]">
              ESP32 interval: 15 min · Last reading: 10 Dec 2026, 13:15
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
              <div className="text-xs text-[#62695E]">DC Voltage</div>
              <div className="text-2xl font-bold font-mono-num mt-1">{sys.dcVoltageV} V</div>
              <div className="text-[11px] font-medium text-[#2E6B40] mt-1">Measured</div>
            </div>
            <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
              <div className="text-xs text-[#62695E]">DC Current</div>
              <div className="text-2xl font-bold font-mono-num mt-1">{sys.dcCurrentA} A</div>
              <div className="text-[11px] font-medium text-[#2E6B40] mt-1">Measured</div>
            </div>
            <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
              <div className="text-xs text-[#62695E]">DC Power</div>
              <div className="text-2xl font-bold font-mono-num mt-1">
                {Math.round(sys.dcPowerKw * 1000).toLocaleString()} W
              </div>
              <div className="text-[11px] font-medium text-[#2E6B40] mt-1">Measured</div>
            </div>
            <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
              <div className="text-xs text-[#62695E]">Module Temp</div>
              <div className="text-2xl font-bold font-mono-num mt-1">{sys.panelTempC} °C</div>
              <div className="text-[11px] font-medium text-[#2E6B40] mt-1">Measured</div>
            </div>
            <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
              <div className="text-xs text-[#62695E]">Ambient Temp</div>
              <div className="text-2xl font-bold font-mono-num mt-1">{sys.ambientTempC} °C</div>
              <div className="text-[11px] font-medium text-[#2E6B40] mt-1">Measured</div>
            </div>
            <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
              <div className="text-xs text-[#62695E]">ESP32 Status</div>
              <div className="mt-1.5">
                <StatusBadge label="Online" tone="green" />
              </div>
              <div className="text-[11px] font-mono-num text-[#62695E] mt-1.5">ESP-104-A</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-5 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold">Panel Image &amp; AI Finding</h3>
                <StatusBadge label="AI estimate · Decision support" tone="amber" />
              </div>
              <div className="h-44 rounded-xl overflow-hidden border border-[#DED7C8] bg-[#223447]">
                <svg viewBox="0 0 400 180" className="w-full h-full">
                  <rect width="400" height="180" fill="#A9BCCB" />
                  <polygon
                    points="15,165 130,20 385,20 330,165"
                    fill="#1E3144"
                    stroke="#E8ECF0"
                    strokeWidth="3"
                  />
                  {[0, 1, 2, 3, 4].map((i) => (
                    <line
                      key={i}
                      x1={50 + i * 62}
                      y1={165}
                      x2={155 + i * 46}
                      y2={20}
                      stroke="#6E8FA9"
                      strokeWidth="1.5"
                    />
                  ))}
                  <ellipse cx="215" cy="100" rx="100" ry="42" fill="#CFAF79" fillOpacity="0.35" />
                </svg>
              </div>
              <div className="bg-white border border-[#DED7C8] rounded-xl p-3.5 space-y-1.5 text-xs">
                <div className="flex items-center justify-between font-semibold">
                  <span>Classification: {sys.latestImageAnalysis.classificationLabel}</span>
                  <span className="font-mono-num">
                    Confidence: {sys.latestImageAnalysis.confidence}
                  </span>
                </div>
                <div className="text-[11px] font-mono-num text-[#62695E]">
                  Captured: {sys.latestImageAnalysis.capturedAt} · Status:{' '}
                  {sys.latestImageAnalysis.analysisStatus}
                </div>
                <p className="text-[#4E554B] pt-1">{sys.latestImageAnalysis.summary}</p>
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 flex flex-col justify-between">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-base font-semibold">
                    15-Minute DC Power &amp; Voltage History
                  </h3>
                  <p className="text-xs text-[#62695E]">
                    Measured ESP32 readings (not live-streamed)
                  </p>
                </div>
                <span className="text-xs font-mono-num text-[#62695E]">10 Dec 2026</span>
              </div>
              <DualTelemetryChart points={sys.telemetryCurve} />
            </div>
          </div>

          <CameraGridSection cameras={systemCameras} />
        </div>
      )}
    </PartnerPortalShell>
  );
};
