import React, { useState } from 'react';
import { Shield } from 'lucide-react';
import { AdminPortalShell } from './AdminPortalShell';
import { StatusBadge } from '../../components/ui';
import { useApp } from '../../context/AppContext';

export const AdminDeviceAssignmentPage: React.FC = () => {
  const {
    solarSystems,
    esp32Devices,
    cameraDevices,
    assignDeviceToSystem,
    activateSystemMonitoring,
    pushToast,
  } = useApp();

  const [selectedSystemId, setSelectedSystemId] = useState('SYS-112');
  const [subscriptionPlan, setSubscriptionPlan] = useState(
    'Annual Plan (12 Months · Telemetry + AI Dust Alerts)'
  );
  const [deviceKind, setDeviceKind] = useState<'ESP32' | 'Camera'>('ESP32');
  const [serialNumber, setSerialNumber] = useState('');
  const [locationLabel, setLocationLabel] = useState('');
  const [linkedEsp32Serial, setLinkedEsp32Serial] = useState('ESP32-S3-88412');

  const [checks, setChecks] = useState({
    orderVerified: true,
    assignmentsValid: true,
    uniqueSerials: true,
    connectivityVerified: true,
  });

  const system = solarSystems.find((s) => s.id === selectedSystemId) || solarSystems[0];
  const sysEsp32 = system ? esp32Devices.filter((d) => d.systemId === system.id) : [];
  const sysCameras = system ? cameraDevices.filter((c) => c.systemId === system.id) : [];

  const allChecksPass = Object.values(checks).every(Boolean);

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!system) return;
    const res = await assignDeviceToSystem({
      deviceKind,
      serialNumber,
      systemId: system.id,
      locationLabel,
      linkedEsp32Serial: deviceKind === 'Camera' ? linkedEsp32Serial : undefined,
    });
    if (!res.ok) {
      pushToast(res.error || 'Could not assign device.', 'error');
      return;
    }
    setSerialNumber('');
    setLocationLabel('');
  };

  return (
    <AdminPortalShell
      breadcrumb="SolTwin Support Admin / Hardware Linking"
      pageTitle="ESP32 & ESP32-CAM Device Assignment"
      headerActions={
        <div className="flex items-center gap-2">
          <StatusBadge label="Role: Support Admin" tone="neutral" icon="check" />
          <StatusBadge label="Ready to Activate" tone="amber" />
        </div>
      }
    >
      {!system ? (
        <div className="p-8 text-center text-xs text-[#62695E]">No solar systems available.</div>
      ) : (
        <div className="space-y-5">
          <div className="bg-[#FAF8F3] border border-[#E5DFD3] rounded-2xl p-4 flex items-start gap-3 text-xs">
            <Shield className="w-4 h-4 text-[#314B3A] shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-[#1D241E]">
                Support Admin Role Restriction &amp; Customer Privacy Boundary
              </div>
              <p className="text-[#4E554B] mt-1 leading-relaxed">
                Device assignment and monitoring activation are restricted exclusively to the{' '}
                <strong>Support Admin</strong> role. Linking ESP32 or ESP32-CAM hardware does not
                grant Support Admin, platform staff, or partner companies access to protected
                customer telemetry, panel camera images, or AI diagnostic reports—explicit customer
                consent remains mandatory.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-3.5 text-xs">
                <h2 className="text-base font-semibold">
                  1. Customer, System &amp; Subscription Plan
                </h2>
                <div>
                  <label className="block font-semibold mb-1">Select Customer / System</label>
                  <select
                    value={selectedSystemId}
                    onChange={(e) => setSelectedSystemId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#DED7C8] bg-white"
                  >
                    {solarSystems.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.customerName} · {s.governorate} ({s.id})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">
                    Completed Installation Order / Solar System
                  </label>
                  <input
                    readOnly
                    value={`ORD-2026-412 · ${system.id} (${system.capacityKw} kW ${system.systemType} · Completed)`}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#DED7C8] bg-white font-mono-num"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Monitoring Subscription Plan</label>
                  <select
                    value={subscriptionPlan}
                    onChange={(e) => setSubscriptionPlan(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#DED7C8] bg-white"
                  >
                    <option>Annual Plan (12 Months · Telemetry + AI Dust Alerts)</option>
                    <option>Monthly Plan (Telemetry + Basic Reports)</option>
                  </select>
                </div>

                <div className="pt-1 space-y-2.5">
                  <div className="font-semibold text-[#1D241E]">
                    Separated Partner Responsibilities
                  </div>
                  <div className="bg-white border border-[#DED7C8] rounded-xl p-3.5">
                    <div className="flex justify-between text-[11px] text-[#62695E]">
                      <span>Solar System Partner (SolarEnergy)</span>
                      <span className="font-mono-num">{system.solarPartnerId}</span>
                    </div>
                    <div className="text-sm font-semibold mt-0.5">{system.solarPartnerName}</div>
                    <p className="text-[11px] text-[#4E554B] mt-1">
                      Responsible for solar panels, hybrid inverter, battery storage, installation
                      &amp; solar maintenance.
                    </p>
                  </div>
                  <div className="bg-white border border-[#DED7C8] rounded-xl p-3.5">
                    <div className="flex justify-between text-[11px] text-[#62695E]">
                      <span>Monitoring Hardware Partner (MonitoringHardware)</span>
                      <span className="font-mono-num">{system.iotPartnerId || 'CMP-112'}</span>
                    </div>
                    <div className="text-sm font-semibold mt-0.5">
                      {system.iotPartnerName || 'SolarPulse IoT Systems'}
                    </div>
                    <p className="text-[11px] text-[#4E554B] mt-1">
                      Responsible for ESP32 telemetry sensors, ESP32-CAM visual units, firmware
                      &amp; device connectivity.
                    </p>
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleAssign}
                className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-3.5 text-xs"
              >
                <div>
                  <h2 className="text-base font-semibold">
                    2. Assign ESP32 &amp; ESP32-CAM Devices
                  </h2>
                  <p className="text-[#62695E] mt-0.5">
                    Add multiple ESP32 devices and multiple ESP32-CAM cameras independently. Each
                    serial number is unique across all active systems.
                  </p>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Device Type</label>
                  <select
                    value={deviceKind}
                    onChange={(e) => setDeviceKind(e.target.value as 'ESP32' | 'Camera')}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#DED7C8] bg-white"
                  >
                    <option value="ESP32">ESP32 Telemetry Device</option>
                    <option value="Camera">ESP32-CAM Visual Module</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">
                    {deviceKind === 'ESP32'
                      ? 'ESP32 Unique Serial Number'
                      : 'ESP32-CAM Serial Number'}
                  </label>
                  <input
                    value={serialNumber}
                    onChange={(e) => setSerialNumber(e.target.value)}
                    placeholder={
                      deviceKind === 'ESP32' ? 'e.g. ESP32-S3-90211' : 'e.g. CAM-OV2640-3109'
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-[#DED7C8] bg-white font-mono-num"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Array / String Location</label>
                  <input
                    value={locationLabel}
                    onChange={(e) => setLocationLabel(e.target.value)}
                    placeholder="e.g. String 3 · North Annex"
                    className="w-full px-3 py-2.5 rounded-xl border border-[#DED7C8] bg-white"
                  />
                </div>
                {deviceKind === 'Camera' && sysEsp32.length > 0 && (
                  <div>
                    <label className="block font-semibold mb-1">Link to ESP32 (Optional)</label>
                    <select
                      value={linkedEsp32Serial}
                      onChange={(e) => setLinkedEsp32Serial(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#DED7C8] bg-white font-mono-num"
                    >
                      <option value="">Independent (Array-wide)</option>
                      {sysEsp32.map((d) => (
                        <option key={d.id} value={d.serialNumber}>
                          {d.serialNumber}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white font-semibold"
                >
                  Assign Device to System
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-3">
                <div>
                  <h2 className="text-base font-semibold">
                    3. Assigned Devices &amp; Connectivity
                  </h2>
                  <p className="text-xs text-[#62695E]">
                    Flexible multi-device topology: multiple ESP32s &amp; multiple cameras per
                    system
                  </p>
                </div>
                <div className="flex gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-white border border-[#DED7C8] text-xs font-mono-num">
                    ESP32: {sysEsp32.length}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-white border border-[#DED7C8] text-xs font-mono-num">
                    Cameras: {sysCameras.length}
                  </span>
                </div>

                <div className="overflow-x-auto bg-white border border-[#E5DFD3] rounded-xl">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-[#F5F2EA] border-b border-[#E5DFD3] text-[#62695E]">
                        <th className="p-3 text-start font-semibold">Device Type</th>
                        <th className="p-3 text-start font-semibold">Serial Number</th>
                        <th className="p-3 text-start font-semibold">Location / Association</th>
                        <th className="p-3 text-start font-semibold">System</th>
                        <th className="p-3 text-end font-semibold">Connection</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5DFD3]">
                      {sysEsp32.map((d) => (
                        <tr key={d.id}>
                          <td className="p-3">ESP32 Node</td>
                          <td className="p-3 font-mono-num font-semibold">{d.serialNumber}</td>
                          <td className="p-3">{d.locationLabel}</td>
                          <td className="p-3 font-mono-num">{d.systemId}</td>
                          <td className="p-3 text-end">
                            <StatusBadge label={d.connectionStatus} tone="green" />
                          </td>
                        </tr>
                      ))}
                      {sysCameras.map((c) => (
                        <tr key={c.id}>
                          <td className="p-3">ESP32-CAM</td>
                          <td className="p-3 font-mono-num font-semibold">{c.serialNumber}</td>
                          <td className="p-3">{c.locationLabel}</td>
                          <td className="p-3 font-mono-num">{c.systemId}</td>
                          <td className="p-3 text-end">
                            <StatusBadge label={c.connectionStatus} tone="green" />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-4 text-xs">
                <div>
                  <h2 className="text-base font-semibold">
                    4. Installation &amp; Activation Verification
                  </h2>
                  <p className="text-[#62695E]">
                    Monitoring activation is blocked until all four verification checks pass.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { key: 'orderVerified', label: 'Completed installation order verified' },
                    {
                      key: 'assignmentsValid',
                      label: 'Valid ESP32 & camera assignments verified',
                    },
                    { key: 'uniqueSerials', label: 'Unique ESP32 serial numbers confirmed' },
                    {
                      key: 'connectivityVerified',
                      label: 'Successful device connectivity verified',
                    },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-[#DED7C8] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checks[item.key as keyof typeof checks]}
                        onChange={(e) => setChecks({ ...checks, [item.key]: e.target.checked })}
                        className="accent-[#314B3A]"
                      />
                      <span className="font-medium">{item.label}</span>
                    </label>
                  ))}
                </div>
                <div className="flex justify-end">
                  <button
                    disabled={!allChecksPass}
                    onClick={() => activateSystemMonitoring(system.id)}
                    className="px-5 py-2.5 rounded-xl bg-[#314B3A] disabled:bg-[#A6B2A6] text-white font-semibold"
                  >
                    Activate Monitoring
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminPortalShell>
  );
};
