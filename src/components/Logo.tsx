import React from 'react';

export const SolTwinLogo: React.FC<{ subtitle?: string; size?: 'sm' | 'md' | 'lg' }> = ({
  subtitle,
  size = 'md',
}) => {
  const iconBox =
    size === 'lg' ? 'w-11 h-11 rounded-xl' : size === 'sm' ? 'w-8 h-8 rounded-lg' : 'w-9 h-9 rounded-lg';

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${iconBox} bg-[#314B3A] text-white flex items-center justify-center shrink-0 shadow-xs`}
      >
        <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth="1.8">
          <path d="M12 3v2M6.5 5.5l1.4 1.4M17.5 5.5l-1.4 1.4" strokeLinecap="round" />
          <path d="M8.5 9.5a3.5 3.5 0 0 1 7 0" strokeLinecap="round" />
          <path d="M5 13h14l1.5 6.5h-17L5 13Z" strokeLinejoin="round" />
          <path d="M4.3 16.2h15.4M9.2 13l-.7 6.5M14.8 13l.7 6.5" strokeLinecap="round" />
        </svg>
      </div>
      <div className="leading-tight">
        <div
          className={`font-semibold tracking-tight text-[#1D241E] ${
            size === 'lg' ? 'text-xl' : 'text-[15px]'
          }`}
        >
          SolTwin
        </div>
        {subtitle && <div className="text-[11px] text-[#62695E] font-medium">{subtitle}</div>}
      </div>
    </div>
  );
};
