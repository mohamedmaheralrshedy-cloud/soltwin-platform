import React, { useState } from 'react';
import { AdminPortalShell } from './AdminPortalShell';
import { StatusBadge } from '../../components/ui';
import { useApp } from '../../context/AppContext';

export const AdminReviewCompaniesPage: React.FC = () => {
  const { companies, updateCompanyGovernanceStatus, pushToast } = useApp();

  const pendingApps = companies.filter((c) => c.status === 'Pending');
  const [selectedId, setSelectedId] = useState(pendingApps[0]?.id || '');
  const [checks, setChecks] = useState({
    crMatch: true,
    nreaValid: true,
    ibanVerified: false,
  });
  const [notes, setNotes] = useState('');

  const selected = pendingApps.find((c) => c.id === selectedId) || pendingApps[0];

  const handleDecision = async (status: 'Active' | 'Rejected') => {
    if (!selected) return;
    if (status === 'Rejected' && !notes.trim()) {
      pushToast('Rejection reason is required when rejecting an application.', 'warning');
      return;
    }
    await updateCompanyGovernanceStatus(
      selected.id,
      status,
      notes.trim() || (status === 'Active' ? 'Approved & Activated after verification.' : '')
    );
    setNotes('');
  };

  return (
    <AdminPortalShell
      breadcrumb="SolTwin Admin / Onboarding Queue"
      pageTitle="Review Company Applications"
    >
      {pendingApps.length === 0 ? (
        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-10 text-center space-y-2">
          <h2 className="text-lg font-semibold">All pending applications reviewed</h2>
          <p className="text-xs text-[#62695E]">
            There are currently no partner company applications awaiting onboarding verification.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4 space-y-3">
            <h2 className="text-base font-semibold">Pending Applications ({pendingApps.length})</h2>
            <div className="space-y-2.5">
              {pendingApps.map((app) => {
                const isSel = app.id === selected?.id;
                return (
                  <button
                    key={app.id}
                    onClick={() => setSelectedId(app.id)}
                    className={`w-full text-start p-4 rounded-xl border bg-white transition-all flex items-center justify-between gap-3 ${
                      isSel ? 'border-[#314B3A] ring-1 ring-[#314B3A]' : 'border-[#DED7C8]'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#1D241E]">{app.name}</div>
                      <div className="text-[11px] text-[#62695E] mt-0.5">
                        {app.companyType} · Submitted {app.submittedAt || '09 Dec 2026'}
                      </div>
                    </div>
                    <StatusBadge label="Pending" tone="amber" />
                  </button>
                );
              })}
            </div>
          </div>

          {selected && (
            <div className="lg:col-span-7 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-mono-num text-[#62695E]">
                    APPLICATION ID: {selected.id}
                  </div>
                  <h2 className="text-xl font-semibold mt-0.5">{selected.name}</h2>
                </div>
                <StatusBadge label="Pending Review" tone="amber" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selected.documents.slice(0, 2).map((doc) => (
                  <div
                    key={doc.id}
                    className="bg-white border border-[#DED7C8] rounded-xl p-3.5"
                  >
                    <div className="text-[11px] text-[#62695E]">
                      {doc.type === 'CommercialRegister'
                        ? 'Commercial Register'
                        : 'Tax Card Number'}
                    </div>
                    <div className="text-sm font-mono-num font-semibold mt-1">
                      {doc.documentNumber}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold">Verification Checklist</div>
                <label className="flex items-center gap-2.5 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checks.crMatch}
                    onChange={(e) => setChecks({ ...checks, crMatch: e.target.checked })}
                    className="accent-[#314B3A]"
                  />
                  <span>Commercial Register matches company legal name</span>
                </label>
                <label className="flex items-center gap-2.5 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checks.nreaValid}
                    onChange={(e) => setChecks({ ...checks, nreaValid: e.target.checked })}
                    className="accent-[#314B3A]"
                  />
                  <span>Valid NREA / NTRA accreditation certificate attached</span>
                </label>
                <label className="flex items-center gap-2.5 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checks.ibanVerified}
                    onChange={(e) => setChecks({ ...checks, ibanVerified: e.target.checked })}
                    className="accent-[#314B3A]"
                  />
                  <span>Owner identity &amp; bank IBAN verified</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Admin Decision Reason / Notes
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Record approval remarks or rejection reason (required if rejecting)..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-xs"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2 border-t border-[#E5DFD3]">
                <button
                  onClick={() => handleDecision('Rejected')}
                  className="px-4 py-2.5 rounded-xl border border-[#1D241E]/25 bg-white text-xs font-semibold"
                >
                  Reject Application
                </button>
                <button
                  onClick={() => handleDecision('Active')}
                  className="px-5 py-2.5 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white text-xs font-semibold"
                >
                  Approve &amp; Activate
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </AdminPortalShell>
  );
};
