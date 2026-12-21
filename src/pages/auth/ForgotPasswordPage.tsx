import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Languages } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { authService } from '../../services/authService';
import { USE_MOCK_API } from '../../services/apiClient';

export const ForgotPasswordPage: React.FC = () => {
  const { language, toggleLanguage, pushToast } = useApp();
  const [view, setView] = useState<'request' | 'reset'>('request');
  const [email, setEmail] = useState('nadia.mansour@example.eg');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [done, setDone] = useState(false);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!USE_MOCK_API) {
      await authService.forgotPassword(email);
    }
    pushToast('Password reset link sent if account exists.', 'info');
    setView('reset');
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8 || newPassword !== confirmPassword) {
      pushToast('Passwords must match and be at least 8 characters.', 'error');
      return;
    }
    if (!USE_MOCK_API) {
      await authService.resetPassword({ email, token: 'reset-token', newPassword });
    }
    setDone(true);
    pushToast('Password successfully reset.');
  };

  return (
    <div className="min-h-screen bg-white px-4 py-6 flex flex-col justify-between">
      <div className="max-w-xl w-full mx-auto flex items-center justify-between">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D241E] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to sign in
        </Link>
        <button
          onClick={toggleLanguage}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#1D241E]/25 bg-white text-xs font-medium"
        >
          <Languages className="w-3.5 h-3.5" />
          {language === 'en' ? 'العربية' : 'English'}
        </button>
      </div>

      <div className="max-w-[420px] w-full mx-auto bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-6 sm:p-7">
        {done ? (
          <div className="text-center space-y-3 py-4">
            <CheckCircle2 className="w-10 h-10 text-[#2E6B40] mx-auto" />
            <h1 className="text-xl font-semibold">Password updated</h1>
            <p className="text-xs text-[#62695E]">
              You can now sign in to SolTwin with your new credentials.
            </p>
            <Link
              to="/login"
              className="inline-block px-5 py-2.5 rounded-xl bg-[#314B3A] text-white text-xs font-semibold"
            >
              Return to sign in
            </Link>
          </div>
        ) : view === 'request' ? (
          <form onSubmit={handleRequest} className="space-y-4">
            <div>
              <h1 className="text-2xl font-semibold text-[#1D241E]">Reset your password</h1>
              <p className="text-xs text-[#62695E] mt-1">
                Enter your email address. If an account matches, we will send a password reset link.
              </p>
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
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white text-xs font-semibold"
            >
              Send reset link
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            <div>
              <h1 className="text-2xl font-semibold text-[#1D241E]">Set new password</h1>
              <p className="text-xs text-[#62695E] mt-1">
                Choose a strong password for <span className="font-mono-num">{email}</span>.
              </p>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">New password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Confirm new password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white text-xs font-semibold"
            >
              Update password
            </button>
          </form>
        )}
      </div>

      <div className="text-center">
        <button
          type="button"
          onClick={() => {
            setDone(false);
            setView((v) => (v === 'request' ? 'reset' : 'request'));
          }}
          className="text-xs text-[#62695E] hover:underline"
        >
          Switch between Request &amp; Reset views
        </button>
      </div>
    </div>
  );
};
