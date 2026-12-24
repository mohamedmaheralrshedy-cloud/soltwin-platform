import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Headphones, Languages } from 'lucide-react';
import { SolTwinLogo } from '../../components/Logo';
import { useApp } from '../../context/AppContext';
import { EGYPT_GOVERNORATES } from '../../data/egyptGovernorates';
import { SiteType } from '../../types/domain';

export const CustomerRegisterPage: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { registerCustomer, language, toggleLanguage, pushToast } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState('Mohamed Maher');
  const [phone, setPhone] = useState('01002172114');
  const [usePhoneAsWhatsApp, setUsePhoneAsWhatsApp] = useState(true);
  const [email, setEmail] = useState('MohamedMaher@example.eg');
  const [siteType, setSiteType] = useState<SiteType>('ResidentialHome');
  const [governorate, setGovernorate] = useState('Qena');
  const [password, setPassword] = useState('SolTwin2026!');
  const [confirmPwd, setConfirmPwd] = useState('SolTwin2026!');
  const [showPwd, setShowPwd] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [formError, setFormError] = useState('');

  const [emailOtp, setEmailOtp] = useState(['1', '2', '3', '4', '5', '6']);
  const [phoneOtp, setPhoneOtp] = useState(['1', '2', '3', '4', '5', '6']);
  const [otpPreviewError, setOtpPreviewError] = useState('');

  const handleStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!name.trim() || !phone.trim() || !email.trim() || !governorate.trim()) {
      setFormError('Please fill in all required fields.');
      return;
    }
    if (password.length < 8 || password !== confirmPwd) {
      setFormError('Passwords must match and be at least 8 characters.');
      return;
    }
    if (!agreed) {
      setFormError('You must agree to the platform terms.');
      return;
    }
    setStep(2);
  };

  const handleOtpChange = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    values: string[],
    idx: number,
    val: string
  ) => {
    const char = val.replace(/\D/g, '').slice(-1);
    const next = [...values];
    next[idx] = char;
    setter(next);
  };

  const otpComplete =
    emailOtp.every((d) => d.length === 1) && phoneOtp.every((d) => d.length === 1);

  const handleVerify = async () => {
    if (!otpComplete) {
      setOtpPreviewError('Enter all 6 digits for both email and phone codes.');
      return;
    }
    await registerCustomer({
      name,
      email,
      phone,
      whatsAppNumber: usePhoneAsWhatsApp ? phone.trim() : null,
      governorate,
      siteType,
      password,
    });
    navigate('/customer');
  };

  const content = (
    <div className="max-w-2xl w-full mx-auto space-y-4">
        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-[#62695E] mb-2">
            <span>
              {step === 1 ? 'Step 1 of 2 · Account & Site' : 'Step 2 of 2 · Verify email & phone'}
            </span>
            <span className="font-mono-num">{step === 1 ? '50%' : '100%'}</span>
          </div>
          <div className="h-1.5 bg-[#E0DACB] rounded-full overflow-hidden mb-3">
            <div
              className="h-full bg-[#314B3A] transition-all"
              style={{ width: step === 1 ? '50%' : '100%' }}
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div
              className={`px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2 border ${
                step === 1
                  ? 'bg-[#314B3A] text-white border-[#314B3A]'
                  : 'bg-white text-[#1D241E] border-[#DED7C8]'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-semibold ${
                  step === 1 ? 'bg-white text-[#314B3A]' : 'bg-[#8DA08E] text-white'
                }`}
              >
                {step === 1 ? '1' : <Check className="w-3 h-3" />}
              </span>
              Account &amp; Site
            </div>
            <div
              className={`px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2 border ${
                step === 2
                  ? 'bg-[#314B3A] text-white border-[#314B3A]'
                  : 'bg-white text-[#4E554B] border-[#DED7C8]'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-semibold ${
                  step === 2 ? 'bg-white text-[#314B3A]' : 'bg-[#EFECE3] text-[#62695E]'
                }`}
              >
                2
              </span>
              Verify Email &amp; Phone
            </div>
          </div>
        </div>

        {step === 1 ? (
          <form
            onSubmit={handleStep1}
            className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-6 sm:p-7 space-y-4"
          >
            <div>
              <h1 className="text-2xl font-semibold text-[#1D241E]">Create your customer account</h1>
              <p className="text-xs text-[#62695E] mt-1">
                Register to compare solar partners, request complete system quotations, and monitor
                your installation.
              </p>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-[#FDF2F0] border border-[#E6B8B2] text-xs text-[#A63022]">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Full name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Mobile phone</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm font-mono-num"
                />
                <label className="flex items-center gap-2 text-[11px] text-[#3A4238] mt-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={usePhoneAsWhatsApp}
                    onChange={(e) => setUsePhoneAsWhatsApp(e.target.checked)}
                    className="rounded accent-[#314B3A]"
                  />
                  <span>Use my mobile number as my WhatsApp number</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Email address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Site type</label>
                <select
                  value={siteType}
                  onChange={(e) => setSiteType(e.target.value as SiteType)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                >
                  <option value="ResidentialHome">Residential Home</option>
                  <option value="CommercialBuilding">Commercial Building</option>
                  <option value="IndustrialFactory">Industrial Factory</option>
                  <option value="AgriculturalFarm">Agricultural Farm</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Governorate / City</label>
                <select
                  value={governorate}
                  onChange={(e) => setGovernorate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                >
                  {EGYPT_GOVERNORATES.map((gov) => (
                    <option key={gov.value} value={gov.value}>
                      {language === 'ar' ? `${gov.ar} (${gov.value})` : gov.value}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPwd ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 pe-10 rounded-xl border border-[#DED7C8] bg-white text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    className="absolute inset-y-0 end-3 flex items-center text-[#62695E]"
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[11px] text-[#62695E] mt-1">
                  Min 8 chars, uppercase, lowercase, and a number.
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Confirm password</label>
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={confirmPwd}
                  onChange={(e) => setConfirmPwd(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
                />
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#3A4238] pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 rounded accent-[#314B3A]"
              />
              <span>
                I agree to the platform terms and understand that partner companies handle all
                equipment sales and installations.
              </span>
            </label>

            <div className="flex items-center justify-between pt-2">
              <Link
                to="/login"
                className="px-4 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-xs font-semibold"
              >
                Back to home
              </Link>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white text-xs font-semibold"
              >
                Continue to verification
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        ) : (
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-6 sm:p-7 space-y-4">
            <div>
              <h1 className="text-2xl font-semibold text-[#1D241E]">Verify your email and phone.</h1>
              <p className="text-xs text-[#62695E] mt-1">
                We sent a 6-digit code to <span className="font-mono-num">{email}</span> and a
                6-digit code to <span className="font-mono-num">{phone}</span>.
              </p>
            </div>

            {otpPreviewError && (
              <div className="p-3 rounded-xl bg-[#FDF2F0] border border-[#E6B8B2] text-xs text-[#A63022]">
                {otpPreviewError}
              </div>
            )}

            <div className="bg-white border border-[#E5DFD3] rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold">Email verification code</div>
                  <div className="text-[11px] text-[#62695E] font-mono-num">{email}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-medium underline text-[#314B3A]"
                >
                  Change email
                </button>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {emailOtp.map((digit, idx) => (
                  <input
                    key={idx}
                    value={digit}
                    maxLength={1}
                    onChange={(e) => handleOtpChange(setEmailOtp, emailOtp, idx, e.target.value)}
                    className="h-11 text-center font-mono-num text-base font-semibold rounded-xl border border-[#DED7C8] bg-[#FDFCF9] focus:border-[#314B3A] focus:outline-none"
                  />
                ))}
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#62695E]">
                <span>Expires in 10 minutes</span>
                <button
                  type="button"
                  onClick={() => pushToast('Email OTP re-sent.', 'info')}
                  className="hover:underline"
                >
                  Resend code in 59s
                </button>
              </div>
            </div>

            <div className="bg-white border border-[#E5DFD3] rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold">Phone verification code</div>
                  <div className="text-[11px] text-[#62695E] font-mono-num">{phone}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-medium underline text-[#314B3A]"
                >
                  Change phone
                </button>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {phoneOtp.map((digit, idx) => (
                  <input
                    key={idx}
                    value={digit}
                    maxLength={1}
                    onChange={(e) => handleOtpChange(setPhoneOtp, phoneOtp, idx, e.target.value)}
                    className="h-11 text-center font-mono-num text-base font-semibold rounded-xl border border-[#DED7C8] bg-[#FDFCF9] focus:border-[#314B3A] focus:outline-none"
                  />
                ))}
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#62695E]">
                <span>Expires in 10 minutes</span>
                <button
                  type="button"
                  onClick={() => pushToast('SMS OTP re-sent.', 'info')}
                  className="hover:underline"
                >
                  Resend code in 59s
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-xs font-semibold"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>
              <button
                type="button"
                onClick={handleVerify}
                disabled={!otpComplete}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#314B3A] disabled:bg-[#A6B2A6] text-white text-xs font-semibold"
              >
                Verify and create account
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="pt-3 border-t border-[#E5DFD3] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#62695E]">
              <span className="inline-flex items-center gap-1.5">
                <Headphones className="w-3.5 h-3.5" />
                Need help? Contact support.
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setOtpPreviewError('Verification code expired. Please request a new code.')}
                  className="px-2 py-1 rounded-lg border border-[#DED7C8] bg-white"
                >
                  Test expired
                </button>
                <button
                  type="button"
                  onClick={() => setOtpPreviewError('Network error while contacting verification service.')}
                  className="px-2 py-1 rounded-lg border border-[#DED7C8] bg-white"
                >
                  Test network error
                </button>
                <button
                  type="button"
                  onClick={() => setOtpPreviewError('This email/phone is already verified.')}
                  className="px-2 py-1 rounded-lg border border-[#DED7C8] bg-white"
                >
                  Test already verified
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
  );

  if (embedded) return content;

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

      <div className="my-8">{content}</div>
    </div>
  );
};
