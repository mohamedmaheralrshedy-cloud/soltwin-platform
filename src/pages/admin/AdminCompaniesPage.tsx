import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardCheck } from 'lucide-react';
import { AdminPortalShell } from './AdminPortalShell';
import { Modal, StatusBadge, BadgeTone } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { PartnerCompany, PartnerCompanyStatus } from '../../types/domain';

export const AdminCompaniesPage: React.FC = () => {
  const { companies, updateCompanyGovernanceStatus } = useApp();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | PartnerCompanyStatus>('ALL');
  const [activeCompany, setActiveCompany] = useState<PartnerCompany | null>(null);
  const [actionNote, setActionNote] = useState('');

  const registered = useMemo(() => companies.filter((c) => c.status !== 'Pending'), [companies]);
  const pendingCount = companies.filter((c) => c.status === 'Pending').length;
  const activeCount = companies.filter((c) => c.status === 'Active').length;
  const warnedCount = companies.filter((c) => c.status === 'Warned').length;
  const suspendedCount = companies.filter((c) => c.status === 'Suspended').length;

  const filtered = useMemo(() => {
    return registered.filter((c) => {
      if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q);
      }
      return true;
    });
  }, [registered, statusFilter, query]);

  const statusTone = (st: PartnerCompanyStatus): BadgeTone => {
    if (st === 'Active') return 'green';
    if (st === 'Warned') return 'amber';
    if (st === 'Suspended' || st === 'Banned' || st === 'Rejected') return 'rust';
    return 'neutral';
  };

  return (
    <AdminPortalShell
      breadcrumb="SolTwin Admin / Partner Oversight"
      pageTitle="Monitoring Partner Companies"
      headerActions={
        <button
          onClick={() => navigate('/admin/review-companies')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white text-xs font-semibold"
        >
          <ClipboardCheck className="w-3.5 h-3.5" />
          Review Pending ({pendingCount})
        </button>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="text-xs text-[#62695E]">Active Companies</div>
            <div className="text-3xl font-bold font-mono-num mt-1">{activeCount + 18}</div>
            <div className="text-[11px] font-medium text-[#2E6B40] mt-1">
              18 SolarEnergy · 6 IoT
            </div>
          </div>
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="text-xs text-[#62695E]">Pending Review</div>
            <div className="text-3xl font-bold font-mono-num mt-1">{pendingCount}</div>
            <div className="text-[11px] text-[#62695E] mt-1">Awaiting document verification</div>
          </div>
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="text-xs text-[#62695E]">Warned / SLA Watch</div>
            <div className="text-3xl font-bold font-mono-num mt-1">{warnedCount + 1}</div>
            <div className="text-[11px] font-medium text-[#A65319] mt-1">
              Response time &gt; 48h
            </div>
          </div>
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="text-xs text-[#62695E]">Suspended</div>
            <div className="text-3xl font-bold font-mono-num mt-1">{suspendedCount}</div>
            <div className="text-[11px] font-medium text-[#A63022] mt-1">
              Expired NREA accreditation
            </div>
          </div>
        </div>

        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-8">
              <label className="block text-xs font-semibold mb-1.5">
                Search registered companies
              </label>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by company name or ID..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-xs"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold mb-1.5">Account Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'ALL' | PartnerCompanyStatus)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-xs"
              >
                <option value="ALL">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Warned">Warned</option>
                <option value="Suspended">Suspended</option>
                <option value="Banned">Banned</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto bg-white border border-[#E5DFD3] rounded-xl">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[#F5F2EA] border-b border-[#E5DFD3] text-[#62695E]">
                  <th className="p-3.5 text-start font-semibold">Company</th>
                  <th className="p-3.5 text-start font-semibold">Type</th>
                  <th className="p-3.5 text-start font-semibold">Active Orders</th>
                  <th className="p-3.5 text-start font-semibold">SLA Score</th>
                  <th className="p-3.5 text-start font-semibold">Status</th>
                  <th className="p-3.5 text-end font-semibold">Governance Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DFD3]">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FAF8F3]">
                    <td className="p-3.5">
                      <div className="font-semibold text-[#1D241E]">{c.name}</div>
                      <div className="text-[11px] font-mono-num text-[#62695E]">{c.id}</div>
                    </td>
                    <td className="p-3.5">{c.companyType}</td>
                    <td className="p-3.5 font-mono-num">{c.activeOrdersCount}</td>
                    <td
                      className={`p-3.5 font-mono-num font-semibold ${
                        c.slaScore >= 90
                          ? 'text-[#2E6B40]'
                          : c.slaScore >= 70
                          ? 'text-[#A65319]'
                          : 'text-[#A63022]'
                      }`}
                    >
                      {c.slaScore}%
                    </td>
                    <td className="p-3.5">
                      <StatusBadge label={c.status} tone={statusTone(c.status)} />
                    </td>
                    <td className="p-3.5 text-end">
                      <button
                        onClick={() => {
                          setActiveCompany(c);
                          setActionNote(c.statusNote || '');
                        }}
                        className="px-3.5 py-1.5 rounded-xl border border-[#1D241E]/25 bg-white hover:bg-[#F5F2EA] font-semibold"
                      >
                        {c.status === 'Warned'
                          ? 'Send Warning'
                          : c.status === 'Suspended'
                          ? 'Review Appeal'
                          : 'Inspect'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal
        open={!!activeCompany}
        onClose={() => setActiveCompany(null)}
        title={`Governance Action — ${activeCompany?.name || ''}`}
        subtitle={`${activeCompany?.id} · SLA Score: ${activeCompany?.slaScore}%`}
      >
        {activeCompany && (
          <div className="space-y-4 text-xs">
            <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-xl p-3 space-y-1">
              <div>
                <strong>Company Type:</strong> {activeCompany.companyType}
              </div>
              <div>
                <strong>Service Areas:</strong> {activeCompany.serviceGovernorates}
              </div>
              <div>
                <strong>Current Status:</strong> {activeCompany.status}
              </div>
            </div>
            <div>
              <label className="block font-semibold mb-1">Governance Reason / Audit Note</label>
              <textarea
                rows={3}
                value={actionNote}
                onChange={(e) => setActionNote(e.target.value)}
                placeholder="Enter SLA warning, suspension reason, or appeal approval note..."
                className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white"
              />
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <button
                onClick={async () => {
                  await updateCompanyGovernanceStatus(
                    activeCompany.id,
                    'Warned',
                    actionNote || 'SLA Warning issued.'
                  );
                  setActiveCompany(null);
                }}
                className="px-3.5 py-2 rounded-xl bg-[#D69B2E] text-white font-semibold"
              >
                Issue Warning
              </button>
              <button
                onClick={async () => {
                  await updateCompanyGovernanceStatus(
                    activeCompany.id,
                    'Suspended',
                    actionNote || 'Account suspended pending review.'
                  );
                  setActiveCompany(null);
                }}
                className="px-3.5 py-2 rounded-xl bg-[#A63022] text-white font-semibold"
              >
                Suspend
              </button>
              <button
                onClick={async () => {
                  await updateCompanyGovernanceStatus(
                    activeCompany.id,
                    'Active',
                    actionNote || 'Restored to Active status.'
                  );
                  setActiveCompany(null);
                }}
                className="px-3.5 py-2 rounded-xl bg-[#314B3A] text-white font-semibold"
              >
                Restore Active
              </button>
            </div>
          </div>
        )}
      </Modal>
    </AdminPortalShell>
  );
};
