import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Languages } from 'lucide-react';
import { SolTwinLogo } from '../../components/Logo';
import { StatusBadge, BadgeTone } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { PartnerCompanyStatus } from '../../types/domain';

const STATUS_CONTENT: Record<
  Exclude<PartnerCompanyStatus, 'Active'>,
  {
    badge: string;
    tone: BadgeTone;
    title: string;
    subtitle: string;
    note: string;
    updated: string;
  }
> = {
  Pending: {
    badge: 'Pending Admin Review',
    tone: 'amber',
    title: 'Your company application is under review',
    subtitle:
      'Our Platform Admins are verifying your Commercial Register, Tax Card, and Accreditation Certificate. You will receive an email once approved.',
    note: 'Initial onboarding verification queued (24–48 business hours).',
    updated: '10 Dec 2026, 08:30',
  },
  Rejected: {
    badge: 'Application Rejected',
    tone: 'rust',
    title: 'Your partner application requires correction',
    subtitle:
      'Platform Admin could not verify one or more submitted legal documents. Review the note below and re-submit updated documents.',
    note: 'Accreditation certificate scan expired or unreadable. Please upload renewed NREA certificate.',
    updated: '09 Dec 2026, 17:15',
  },
  Warned: {
    badge: 'SLA Warning Active',
    tone: 'amber',
    title: 'Your partner account has an active SLA warning',
    subtitle:
      'Marketplace visibility remains active, however quotation response latency exceeded the 48-hour SLA policy.',
    note: 'Average quotation turnaround reached 54h over the past 14 days. Respond promptly to avoid suspension.',
    updated: '08 Dec 2026, 14:20',
  },
  Suspended: {
    badge: 'Account Suspended',
    tone: 'rust',
    title: 'Your partner account is temporarily suspended',
    subtitle:
      'New quotation requests and product listings are paused until compliance verification is restored.',
    note: 'Expired NREA accreditation certificate — renewal appeal under review by Platform Governance.',
    updated: '04 Dec 2026, 10:15',
  },
  Banned: {
    badge: 'Account Permanently Banned',
    tone: 'rust',
    title: 'Your account has been permanently deactivated',
    subtitle:
      'Access to SolTwin Marketplace and Telemetry APIs has been revoked due to repeated policy violations.',
    note: 'Confirmed violation of platform terms & unauthorized telemetry access attempt.',
    updated: '01 Dec 2026, 11:00',
  },
};

export const AccountStatusPage: React.FC = () => {
  const { language, toggleLanguage } = useApp();
  const [selected, setSelected] = useState<Exclude<PartnerCompanyStatus, 'Active'>>('Pending');
  const info = STATUS_CONTENT[selected];

  return (
    <div className="min-h-screen bg-white px-4 py-6 flex flex-col justify-between">
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <SolTwinLogo />
        <button
          onClick={toggleLanguage}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#1D241E]/25 bg-white text-xs font-medium"
        >
          <Languages className="w-3.5 h-3.5" />
          {language === 'en' ? 'العربية' : 'English'}
        </button>
      </div>

      <div className="max-w-lg w-full mx-auto my-8 space-y-4">
        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-2 flex flex-wrap gap-1.5 justify-center">
          {(['Pending', 'Rejected', 'Warned', 'Suspended', 'Banned'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setSelected(st)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors ${
                selected === st
                  ? 'bg-[#314B3A] text-white'
                  : 'bg-white text-[#1D241E] border border-[#DED7C8]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <StatusBadge label={info.badge} tone={info.tone} icon="clock" />
            <span className="text-[11px] font-mono-num text-[#62695E]">
              Updated: {info.updated}
            </span>
          </div>

          <h1 className="text-2xl font-semibold text-[#1D241E] leading-snug">{info.title}</h1>
          <p className="text-xs text-[#4E554B] leading-relaxed">{info.subtitle}</p>

          <div className="bg-white border border-[#DED7C8] rounded-xl p-3.5">
            <div className="text-[11px] font-semibold text-[#62695E] mb-1">
              Recorded reason / note
            </div>
            <div className="text-xs text-[#1D241E]">{info.note}</div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <Link
              to="/login"
              className="px-4 py-2.5 rounded-xl bg-[#314B3A] text-white text-xs font-semibold"
            >
              Return to sign in
            </Link>
            <Link
              to="/register/partner"
              className="px-4 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-xs font-semibold"
            >
              Back to home
            </Link>
          </div>
        </div>
      </div>

      <div className="text-center text-[11px] text-[#62695E]">
        All account status changes are logged in SystemAuditLog.
      </div>
    </div>
  );
};
