import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Languages, User } from 'lucide-react';
import { SolTwinLogo } from '../../components/Logo';
import { useApp } from '../../context/AppContext';
import { CustomerRegisterPage } from './CustomerRegisterPage';
import { PartnerRegisterPage } from './PartnerRegisterPage';

export const SignUpPage: React.FC<{ initialAccountType?: 'Customer' | 'Partner' }> = ({
  initialAccountType = 'Customer',
}) => {
  const { language, toggleLanguage } = useApp();
  const [accountType, setAccountType] = useState<'Customer' | 'Partner'>(initialAccountType);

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

      <div className="w-full max-w-3xl mx-auto mt-8 mb-4">
        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4 sm:p-5">
          <div className="text-xs font-semibold text-[#1D241E] mb-2">
            {language === 'ar' ? 'اختر نوع الحساب للتسجيل' : 'Choose your account type'}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setAccountType('Customer')}
              className={`p-3.5 rounded-xl border text-start flex items-center gap-3 transition-colors ${
                accountType === 'Customer'
                  ? 'bg-[#314B3A] text-white border-[#314B3A]'
                  : 'bg-white text-[#1D241E] border-[#DED7C8] hover:bg-[#FAF8F3]'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  accountType === 'Customer' ? 'bg-white/15' : 'bg-[#F5F2EA] text-[#314B3A]'
                }`}
              >
                <User className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-semibold">Customer</div>
                <div className="text-[11px] opacity-80">
                  Request solar systems, purchase equipment, monitor telemetry
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setAccountType('Partner')}
              className={`p-3.5 rounded-xl border text-start flex items-center gap-3 transition-colors ${
                accountType === 'Partner'
                  ? 'bg-[#314B3A] text-white border-[#314B3A]'
                  : 'bg-white text-[#1D241E] border-[#DED7C8] hover:bg-[#FAF8F3]'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  accountType === 'Partner' ? 'bg-white/15' : 'bg-[#F5F2EA] text-[#314B3A]'
                }`}
              >
                <Building2 className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-semibold">Partner</div>
                <div className="text-[11px] opacity-80">
                  Solar/IoT Company Owner or Partner Technician with scoped permissions
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      <div className="w-full mb-8">
        {accountType === 'Customer' ? (
          <CustomerRegisterPage embedded />
        ) : (
          <PartnerRegisterPage embedded />
        )}
      </div>
    </div>
  );
};
