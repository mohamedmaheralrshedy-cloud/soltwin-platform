import React, { useMemo } from 'react';
import { CameraOff } from 'lucide-react';
import { CameraDevice } from '../types/domain';
import { StatusBadge } from './ui';

export type CameraHealthTier = 'Offline' | 'Warning' | 'Online';

const STATUS_RANK: Record<CameraHealthTier, number> = {
  Offline: 0,
  Warning: 1,
  Online: 2,
};

const BORDER_STYLE_BY_TIER: Record<CameraHealthTier, string> = {
  Offline: 'border-2 border-[#C83E30]',
  Warning: 'border-2 border-[#E28A2B]',
  Online: 'border-2 border-[#2E6B40]',
};

const BADGE_TONE_BY_TIER: Record<CameraHealthTier, 'rust' | 'amber' | 'green'> = {
  Offline: 'rust',
  Warning: 'amber',
  Online: 'green',
};

export function resolveCameraHealthTier(
  cam: CameraDevice,
  forceAllOffline = false
): CameraHealthTier {
  if (
    forceAllOffline ||
    cam.connectionStatus === 'Offline' ||
    cam.connectionStatus === 'HardwareFault' ||
    cam.cameraStatus === 'Disconnected'
  ) {
    return 'Offline';
  }
  if (cam.cameraStatus === 'InitializationFailed' || cam.cameraStatus === 'CaptureFailed') {
    return 'Warning';
  }
  return 'Online';
}

export function getCameraDisplayName(cam: CameraDevice): string {
  if (cam.name?.trim()) return cam.name.trim();
  const shortLocation = cam.locationLabel.split('·')[0]?.trim();
  return shortLocation || cam.serialNumber;
}

function buildCameraSnapshotSvg(cam: CameraDevice, tier: CameraHealthTier): string {
  const accent =
    tier === 'Offline' ? '#C83E30' : tier === 'Warning' ? '#E28A2B' : '#2E6B40';
  const skyBg = tier === 'Offline' ? '#1E242B' : '#B6C6D4';
  const panelFill = tier === 'Offline' ? '#2A313A' : '#23374B';
  const overlayDust =
    tier === 'Warning'
      ? '<ellipse cx="340" cy="180" rx="145" ry="56" fill="#D5B883" fill-opacity="0.42" />'
      : '';
  const safeLabel = getCameraDisplayName(cam).replace(/[<>&"']/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360">
    <rect width="640" height="360" fill="${skyBg}" />
    <polygon points="48,320 205,46 592,46 490,320" fill="${panelFill}" stroke="#E5E9EC" stroke-width="4" />
    <line x1="115" y1="320" x2="255" y2="46" stroke="#6D8CA8" stroke-width="2" />
    <line x1="198" y1="320" x2="328" y2="46" stroke="#6D8CA8" stroke-width="2" />
    <line x1="286" y1="320" x2="405" y2="46" stroke="#6D8CA8" stroke-width="2" />
    <line x1="378" y1="320" x2="486" y2="46" stroke="#6D8CA8" stroke-width="2" />
    <line x1="88" y1="120" x2="565" y2="120" stroke="#6D8CA8" stroke-width="1.8" />
    <line x1="68" y1="195" x2="538" y2="195" stroke="#6D8CA8" stroke-width="1.8" />
    <line x1="52" y1="265" x2="512" y2="265" stroke="#6D8CA8" stroke-width="1.8" />
    ${overlayDust}
    <rect x="16" y="16" width="12" height="12" rx="6" fill="${accent}" />
    <rect x="16" y="314" width="330" height="30" rx="8" fill="rgba(16,22,28,0.72)" />
    <text x="28" y="334" font-family="monospace" font-size="14" fill="#FFFFFF">${safeLabel} · ${cam.serialNumber}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

interface CameraGridSectionProps {
  cameras: CameraDevice[];
  forceAllOffline?: boolean;
  onCycleCameraStatus?: (cameraId: string) => void;
}

export const CameraGridSection: React.FC<CameraGridSectionProps> = ({
  cameras,
  forceAllOffline = false,
  onCycleCameraStatus,
}) => {
  const sortedCameras = useMemo(() => {
    return [...cameras]
      .map((cam) => ({
        cam,
        tier: resolveCameraHealthTier(cam, forceAllOffline),
        displayName: getCameraDisplayName(cam),
      }))
      .sort((a, b) => {
        const statusDiff = STATUS_RANK[a.tier] - STATUS_RANK[b.tier];
        if (statusDiff !== 0) return statusDiff;
        return a.displayName.localeCompare(b.displayName);
      });
  }, [cameras, forceAllOffline]);

  return (
    <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-[#1D241E]">
            ESP32-CAM Live Cameras ({sortedCameras.length})
          </h2>
          <p className="text-xs text-[#62695E]">
            Sorted automatically: Offline first, Warning second, Online third (alphabetical by name)
          </p>
        </div>
        <div className="flex items-center gap-2 text-[11px] flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-[#C83E30] text-[#A63022] font-medium">
            <span className="w-2 h-2 rounded-full bg-[#C83E30]" />
            Offline
          </span>
          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-[#E28A2B] text-[#8E5B12] font-medium">
            <span className="w-2 h-2 rounded-full bg-[#E28A2B]" />
            Warning
          </span>
          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-[#2E6B40] text-[#2E6B40] font-medium">
            <span className="w-2 h-2 rounded-full bg-[#2E6B40]" />
            Online
          </span>
        </div>
      </div>

      {sortedCameras.length === 0 ? (
        <div className="bg-white border border-dashed border-[#DED7C8] rounded-xl p-10 text-center space-y-2">
          <CameraOff className="w-8 h-8 text-[#62695E] mx-auto" />
          <div className="text-sm font-semibold text-[#1D241E]">No cameras available</div>
          <p className="text-xs text-[#62695E]">
            There are currently no ESP32-CAM units connected to this solar monitoring system.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedCameras.map(({ cam, tier, displayName }) => (
            <div
              key={cam.id}
              className={`bg-white rounded-xl overflow-hidden shadow-xs transition-all flex flex-col ${BORDER_STYLE_BY_TIER[tier]}`}
            >
              <div className="aspect-video w-full bg-[#1E2B38] overflow-hidden relative">
                <img
                  src={cam.imageUrl || buildCameraSnapshotSvg(cam, tier)}
                  alt={displayName}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-3.5 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-[#1D241E] truncate">{displayName}</h3>
                  <div className="text-[11px] font-mono-num text-[#62695E] mt-0.5 truncate">
                    {cam.serialNumber} · {cam.lastCapture}
                  </div>
                </div>
                <StatusBadge label={tier} tone={BADGE_TONE_BY_TIER[tier]} />
              </div>

              {onCycleCameraStatus && (
                <div className="px-3.5 pb-3 pt-0 flex justify-end">
                  <button
                    type="button"
                    onClick={() => onCycleCameraStatus(cam.id)}
                    className="text-[11px] font-semibold text-[#314B3A] hover:underline"
                  >
                    Cycle live status
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
