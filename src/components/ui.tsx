import React from 'react';
import { CheckCircle2, Clock, AlertTriangle, XCircle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export type BadgeTone = 'green' | 'amber' | 'rust' | 'forest' | 'neutral' | 'outline';

export const StatusBadge: React.FC<{
  label: string;
  tone?: BadgeTone;
  icon?: 'check' | 'clock' | 'warn' | 'error' | 'none';
}> = ({ label, tone = 'neutral', icon = 'none' }) => {
  const styles: Record<BadgeTone, string> = {
    green: 'bg-[#2E6B40] text-white',
    forest: 'bg-[#314B3A] text-white',
    amber: 'bg-[#D69B2E] text-white',
    rust: 'bg-[#A63022] text-white',
    neutral: 'bg-[#EAE4D7] text-[#4E554B]',
    outline: 'bg-[#FDFBF5] text-[#8E5B12] border border-[#E5C98B]',
  };

  const IconComp =
    icon === 'check'
      ? CheckCircle2
      : icon === 'clock'
      ? Clock
      : icon === 'warn'
      ? AlertTriangle
      : icon === 'error'
      ? XCircle
      : null;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap ${styles[tone]}`}
    >
      {IconComp && <IconComp className="w-3 h-3 shrink-0" />}
      {label}
    </span>
  );
};

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}> = ({ open, onClose, title, subtitle, children, maxWidth = 'max-w-xl' }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[1px]">
      <div
        className={`w-full ${maxWidth} bg-[#FDFCF9] border border-[#E5DFD3] rounded-2xl shadow-xl max-h-[90vh] flex flex-col overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[#E5DFD3] bg-[#F5F2EA]">
          <div>
            <h3 className="text-base font-semibold text-[#1D241E]">{title}</h3>
            {subtitle && <p className="text-xs text-[#62695E] mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border border-[#E5DFD3] bg-white text-[#4E554B] hover:bg-[#F5F2EA]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts } = useApp();
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-20 md:bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm">
      {toasts.map((toast) => {
        const bg =
          toast.tone === 'error'
            ? 'bg-[#A63022] text-white'
            : toast.tone === 'warning'
            ? 'bg-[#C98A2B] text-white'
            : toast.tone === 'info'
            ? 'bg-[#314B3A] text-white'
            : 'bg-[#253A2C] text-white';
        return (
          <div
            key={toast.id}
            className={`${bg} px-4 py-2.5 rounded-xl shadow-lg text-xs font-medium flex items-center gap-2 border border-white/10`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast.title}</span>
          </div>
        );
      })}
    </div>
  );
};

export const TelemetryAreaChart: React.FC<{
  points: { time: string; value: number }[];
  unit?: string;
}> = ({ points, unit = 'kW' }) => {
  const w = 520;
  const h = 190;
  const padX = 26;
  const padY = 20;
  const maxVal = Math.max(...points.map((p) => p.value), 10) * 1.12;

  const coords = points.map((pt, idx) => {
    const x = padX + (idx / Math.max(points.length - 1, 1)) * (w - padX * 2);
    const y = h - padY - (pt.value / maxVal) * (h - padY * 2);
    return { x, y, ...pt };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${h - padY} L ${coords[0].x.toFixed(
          1
        )} ${h - padY} Z`
      : '';

  const peak = coords.reduce((best, c) => (c.value > best.value ? c : best), coords[0]);

  return (
    <div className="bg-white border border-[#E5DFD3] rounded-xl p-3">
      <svg viewBox={`0 0 ${w} ${h + 16}`} className="w-full h-48 overflow-visible">
        {[0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = h - padY - ratio * (h - padY * 2);
          return (
            <line
              key={ratio}
              x1={padX}
              x2={w - padX}
              y1={y}
              y2={y}
              stroke="#E5DFD3"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
          );
        })}
        {areaPath && <path d={areaPath} fill="#314B3A" fillOpacity="0.14" />}
        {linePath && <path d={linePath} fill="none" stroke="#314B3A" strokeWidth="2.4" />}
        {peak && (
          <g>
            <circle cx={peak.x} cy={peak.y} r="4.5" fill="#D69B2E" stroke="#FFFFFF" strokeWidth="1.5" />
            <title>
              Peak: {peak.value} {unit} at {peak.time}
            </title>
          </g>
        )}
        {coords
          .filter((_, idx) => idx === 0 || idx === 2 || idx === 4 || idx === 6 || idx === coords.length - 1)
          .map((c) => (
            <text
              key={c.time}
              x={c.x}
              y={h + 6}
              textAnchor="middle"
              className="fill-[#62695E] text-[10px] font-mono"
            >
              {c.time}
            </text>
          ))}
      </svg>
    </div>
  );
};

export const DualTelemetryChart: React.FC<{
  points: { time: string; powerKw: number; voltageV: number }[];
}> = ({ points }) => {
  const w = 500;
  const h = 175;
  const padX = 20;
  const padY = 18;
  const maxPower = Math.max(...points.map((p) => p.powerKw), 5) * 1.15;
  const maxVolt = Math.max(...points.map((p) => p.voltageV), 400) * 1.15;

  const pCoords = points.map((pt, i) => ({
    x: padX + (i / Math.max(points.length - 1, 1)) * (w - padX * 2),
    y: h - padY - (pt.powerKw / maxPower) * (h - padY * 2),
  }));
  const vCoords = points.map((pt, i) => ({
    x: padX + (i / Math.max(points.length - 1, 1)) * (w - padX * 2),
    y: h - padY - (pt.voltageV / maxVolt) * (h - padY * 2),
  }));

  const pPath = pCoords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
  const vPath = vCoords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');

  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-44">
        {[0.25, 0.5, 0.75].map((r) => {
          const y = h - padY - r * (h - padY * 2);
          return (
            <line
              key={r}
              x1={padX}
              x2={w - padX}
              y1={y}
              y2={y}
              stroke="#DDD6C7"
              strokeDasharray="3 3"
            />
          );
        })}
        <line x1={padX} x2={w - padX} y1={h - padY} y2={h - padY} stroke="#D4CCB8" />
        {pPath && <path d={pPath} fill="none" stroke="#314B3A" strokeWidth="2.5" />}
        {vPath && <path d={vPath} fill="none" stroke="#D69B2E" strokeWidth="2" />}
      </svg>
      <div className="flex items-center gap-5 mt-2 text-xs text-[#4E554B]">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#314B3A]" />
          DC Power (W)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#D69B2E]" />
          DC Voltage (V)
        </span>
      </div>
    </div>
  );
};
