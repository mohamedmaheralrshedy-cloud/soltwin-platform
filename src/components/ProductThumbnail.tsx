import React from 'react';
import { BatteryCharging, Camera, Cpu, Gauge, Sun, Zap } from 'lucide-react';
import { ProductCategory } from '../types/domain';

interface ProductThumbnailProps {
  imageUrl?: string;
  category?: ProductCategory;
  name: string;
  size?: 'sm' | 'md' | 'lg';
}

const CATEGORY_THEME: Record<
  ProductCategory,
  { bg: string; accent: string; badge: string }
> = {
  SolarPanel: { bg: 'from-[#1E3328] to-[#314B3A]', accent: '#E8B84B', badge: 'PV' },
  Inverter: { bg: 'from-[#2A3B47] to-[#1B2832]', accent: '#8CC69B', badge: 'INV' },
  Battery: { bg: 'from-[#2E3F33] to-[#1C2A21]', accent: '#7BD39A', badge: 'LFP' },
  String: { bg: 'from-[#3A3528] to-[#242018]', accent: '#E8C56B', badge: 'STR' },
  Sensor: { bg: 'from-[#2F3F44] to-[#1E2B30]', accent: '#74C2D6', badge: 'SNS' },
  ESP: { bg: 'from-[#233229] to-[#152019]', accent: '#85D4A0', badge: 'ESP32' },
  Camera: { bg: 'from-[#32363F] to-[#1E2128]', accent: '#A8B8D8', badge: 'CAM' },
};

export const ProductThumbnail: React.FC<ProductThumbnailProps> = ({
  imageUrl,
  category = 'SolarPanel',
  name,
  size = 'md',
}) => {
  const sizeClass =
    size === 'sm'
      ? 'w-12 h-12 rounded-lg'
      : size === 'lg'
      ? 'w-24 h-24 rounded-xl'
      : 'w-16 h-16 rounded-xl';

  if (imageUrl) {
    return (
      <div
        className={`${sizeClass} bg-white border border-[#DED7C8] overflow-hidden shrink-0 flex items-center justify-center`}
      >
        <img src={imageUrl} alt={name} className="w-full h-full object-cover" />
      </div>
    );
  }

  const theme = CATEGORY_THEME[category] || CATEGORY_THEME.SolarPanel;
  const Icon =
    category === 'SolarPanel'
      ? Sun
      : category === 'Inverter'
      ? Zap
      : category === 'Battery'
      ? BatteryCharging
      : category === 'Camera'
      ? Camera
      : category === 'ESP'
      ? Cpu
      : Gauge;

  return (
    <div
      className={`${sizeClass} bg-gradient-to-br ${theme.bg} border border-[#DED7C8] shrink-0 flex flex-col items-center justify-center relative overflow-hidden text-white`}
      title={name}
    >
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
          backgroundSize: '10px 10px',
        }}
      />
      <Icon
        className={size === 'sm' ? 'w-5 h-5 relative z-10' : 'w-7 h-7 relative z-10'}
        style={{ color: theme.accent }}
      />
      {size !== 'sm' && (
        <span className="text-[9px] font-mono-num tracking-wider uppercase opacity-90 mt-1 relative z-10">
          {theme.badge}
        </span>
      )}
    </div>
  );
};
