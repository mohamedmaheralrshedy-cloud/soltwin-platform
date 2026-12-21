import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Building2, Eye, EyeOff, Languages, Shield, User } from 'lucide-react';
import { SolTwinLogo } from '../../components/Logo';
import { useApp } from '../../context/AppContext';
import { ENABLE_DEMO_MODE } from '../../services/apiClient';
import { UserAccount } from '../../types/domain';

type LoginAccountType = 'Customer' | 'Partner' | 'Admin';

const ROLE_DEFAULT_EMAILS: Record<LoginAccountType, string> = {
  Customer: 'nadia.mansour@example.eg',
  Partner: 'tarek@nilesun.eg',
  Admin: 'admin@soltwin.eg',
};

export const LoginPage: React.FC = () => {
  const { loginByCredentials, language, toggleLanguage, pushToast } = useApp();
  const navigate = useNavigate();

  const [accountType, setAccountType] = useState<LoginAccountType>('Customer');
  const [email, setEmail] = useState(ENABLE_DEMO_MODE ? ROLE_DEFAULT_EMAILS.Customer : '');
  const [password, setPassword] = useState(ENABLE_DEMO_MODE ? 'SolarGrid2026!' : '');
  const [showPwd, setShowPwd] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSelectAccountType = (type: LoginAccountType) => {
    setAccountType(type);
    setErrorMsg('');
    const currentEmail = email.trim().toLowerCase();
    const isDefaultEmail = Object.values(ROLE_DEFAULT_EMAILS).some(
      (def) => def.toLowerCase() === currentEmail
    );
    if (!currentEmail || isDefaultEmail) {
      setEmail(ENABLE_DEMO_MODE ? ROLE_DEFAULT_EMAILS[type] : '');
    }
  };

  const routeByUser = (user: UserAccount) => {
    if (user.userType === 'Customer') navigate('/customer');
    else if (user.userType === 'CompanyUser') {
      navigate(user.companyUserRole === 'Technician' ? '/technician' : '/partner');
    } else {
      navigate(user.adminRole === 'SupportAdmin' ? '/admin/devices' : '/admin');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter both email address and password.');
      return;
    }
    setSubmitting(true);
    const res = await loginByCredentials(email, password);
    setSubmitting(false);
    if (!res.ok || !res.user) {
      setErrorMsg(res.error || 'Authentication failed.');
      return;
    }

    const matchesSelectedType =
      (accountType === 'Customer' && res.user.userType === 'Customer') ||
      (accountType === 'Partner' && res.user.userType === 'CompanyUser') ||
      (accountType === 'Admin' && res.user.userType === 'PlatformAdmin');

    if (!matchesSelectedType) {
      setErrorMsg(`This email does not belong to a ${accountType} account.`);
      return;
    }

    routeByUser(res.user);
  };

  const handleGoogleAuth = async () => {
    if (accountType === 'Admin') return;
    setErrorMsg('');
    if (!ENABLE_DEMO_MODE) {
      pushToast('Google OAuth requires backend configuration (/api/auth/google).', 'info');
      return;
    }
    const targetEmail = ROLE_DEFAULT_EMAILS[accountType];
    const res = await loginByCredentials(targetEmail, 'GoogleOAuthDemo!');
    if (res.ok && res.user) {
      pushToast(`Signed in with Google as ${accountType}.`);
      routeByUser(res.user);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col justify-between px-4 py-6">
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <SolTwinLogo />
        <div className="flex items-center gap-2">
          <Link
            to="/account-status"
            className="text-xs px-3 py-2 rounded-xl border border-[#E5DFD3] text-[#4E554B] hover:bg-[#F5F2EA]"
          >
            Account Status
          </Link>
          <button
            onClick={toggleLanguage}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#1D241E]/25 bg-white text-xs font-medium hover:bg-[#F5F2EA]"
          >
            <Languages className="w-3.5 h-3.5" />
            {language === 'en' ? 'العربية' : 'English'}
          </button>
        </div>
      </div>

      <div className="w-full max-w-[430px] mx-auto my-8">
        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-6 sm:p-7 shadow-xs">
          <h1 className="text-2xl font-semibold tracking-tight text-[#1D241E]">
            {language === 'ar' ? 'تسجيل الدخول إلى SolTwin' : 'Sign in to SolTwin'}
          </h1>
          <p className="text-xs text-[#62695E] mt-1.5 leading-relaxed">
            {language === 'ar'
              ? 'اختر نوع الحساب أولاً ثم أدخل البريد الإلكتروني وكلمة المرور.'
              : 'Select your account type, then sign in with your email and password.'}
          </p>

          {errorMsg && (
            <div className="mt-4 p-3 rounded-xl bg-[#FDF2F0] border border-[#E6B8B2] text-[#A63022] text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1D241E] mb-1.5">
                {language === 'ar' ? 'نوع الحساب' : 'Account type'}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'Customer', label: 'Customer', icon: User },
                    { id: 'Partner', label: 'Partner', icon: Building2 },
                    { id: 'Admin', label: 'Admin', icon: Shield },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = accountType === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectAccountType(item.id)}
                      className={`py-2.5 px-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                        active
                          ? 'bg-[#314B3A] text-white border-[#314B3A]'
                          : 'bg-white text-[#1D241E] border-[#DED7C8] hover:bg-[#FAF8F3]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1D241E] mb-1.5">
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm focus:outline-none focus:border-[#314B3A]"
                placeholder={ROLE_DEFAULT_EMAILS[accountType]}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-[#1D241E]">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-[#314B3A] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 pe-10 rounded-xl border border-[#DED7C8] bg-white text-sm focus:outline-none focus:border-[#314B3A]"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute inset-y-0 end-3 flex items-center text-[#62695E]"
                  aria-label="Toggle password visibility"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] disabled:opacity-60 text-white text-sm font-medium transition-colors"
            >
              {submitting ? 'Signing in...' : 'Sign in to platform'}
            </button>

            {accountType !== 'Admin' && (
              <button
                type="button"
                onClick={handleGoogleAuth}
                className="w-full py-2.5 px-3 rounded-xl border border-[#DED7C8] bg-white hover:bg-[#FAF8F3] text-xs font-semibold text-[#1D241E] flex items-center justify-center gap-2 transition-colors"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M12 10.2v3.9h5.5c-.2 1.2-1.4 3.6-5.5 3.6-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3 14.7 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-1.8H12z"
                  />
                  <path
                    fill="#34A853"
                    d="M3.2 7.3l3.2 2.3C7.3 7.4 9.5 6 12 6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3 14.7 2 12 2 8.2 2 4.9 4.2 3.2 7.3z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M12 22c2.6 0 4.9-.9 6.5-2.4l-3-2.5c-.8.6-1.9 1-3.5 1-2.7 0-4.9-1.8-5.7-4.3l-3.3 2.5C4.7 19.7 8.1 22 12 22z"
                  />
                  <path
                    fill="#4285F4"
                    d="M21.6 12.2c0-.7-.1-1.2-.2-1.8H12v3.9h5.5c-.3 1.3-1.1 2.4-2 3.1l3 2.5c1.8-1.6 3.1-4.1 3.1-7.7z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>
            )}
          </form>

          {accountType !== 'Admin' ? (
            <>
              <div className="my-5 border-t border-[#E5DFD3]" />

              <div className="text-center text-xs text-[#62695E] mb-3">
                Don&apos;t have an account?
              </div>
              {accountType === 'Customer' ? (
                <Link
                  to="/register/customer"
                  className="block w-full py-2.5 px-3 rounded-xl border border-[#DED7C8] bg-white hover:bg-[#FAF8F3] text-xs font-semibold text-center text-[#314B3A]"
                >
                  Sign up as Customer
                </Link>
              ) : (
                <Link
                  to="/register/partner"
                  className="block w-full py-2.5 px-3 rounded-xl border border-[#DED7C8] bg-white hover:bg-[#FAF8F3] text-xs font-semibold text-center text-[#314B3A]"
                >
                  Sign up as Partner
                </Link>
              )}
            </>
          ) : (
            <div className="mt-5 pt-4 border-t border-[#E5DFD3] text-center text-[11px] text-[#62695E]">
              Platform Admin accounts are provisioned directly by the backend.
            </div>
          )}
        </div>
      </div>

      <div className="text-center text-[11px] text-[#62695E] font-mono-num">
        HTTPS · ASP.NET Core Identity JWT · RBAC
      </div>
    </div>
  );
};
