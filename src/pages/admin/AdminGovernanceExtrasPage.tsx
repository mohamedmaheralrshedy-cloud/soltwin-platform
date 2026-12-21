import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { AdminPortalShell } from './AdminPortalShell';
import { StatusBadge } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { ComplaintStatus, UserStatus } from '../../types/domain';

export const AdminComplaintsPage: React.FC = () => {
  const { complaints, updateComplaintStatus } = useApp();
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});

  return (
    <AdminPortalShell
      breadcrumb="SolTwin Admin / Support & Escalations"
      pageTitle="Complaints & Dispute Resolution"
    >
      <div className="space-y-4">
        {complaints.map((c) => (
          <div
            key={c.id}
            className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-3 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono-num font-semibold text-[#314B3A]">{c.id}</span>
                <StatusBadge
                  label={c.status}
                  tone={
                    c.status === 'Resolved' || c.status === 'Closed'
                      ? 'green'
                      : c.status === 'Escalated'
                      ? 'rust'
                      : 'amber'
                  }
                />
                <span className="text-[#62695E]">{c.category}</span>
              </div>
              <span className="font-mono-num text-[#62695E]">{c.createdAt}</span>
            </div>
            <h3 className="text-base font-semibold text-[#1D241E]">{c.subject}</h3>
            <p className="text-[#4E554B]">{c.description}</p>
            <div className="text-[#62695E]">
              Complainant: <strong>{c.complainantName}</strong> ({c.complainantType}) → Target:{' '}
              <strong>{c.targetName}</strong>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E5DFD3]">
              <input
                value={notesMap[c.id] ?? c.resolutionNote ?? ''}
                onChange={(e) => setNotesMap({ ...notesMap, [c.id]: e.target.value })}
                placeholder="Resolution / action note..."
                className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-[#DED7C8] bg-white"
              />
              <select
                value={c.status}
                onChange={(e) =>
                  updateComplaintStatus(c.id, e.target.value as ComplaintStatus, notesMap[c.id])
                }
                className="px-3 py-2 rounded-xl border border-[#DED7C8] bg-white font-semibold"
              >
                <option value="New">New</option>
                <option value="InProgress">InProgress</option>
                <option value="Escalated">Escalated</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </AdminPortalShell>
  );
};

export const AdminUsersPage: React.FC = () => {
  const { users, updateUserStatus } = useApp();
  return (
    <AdminPortalShell
      breadcrumb="SolTwin Admin / Identity & RBAC"
      pageTitle="User Accounts, Roles & Permissions"
    >
      <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto bg-white">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-[#F5F2EA] border-b border-[#E5DFD3] text-[#62695E]">
                <th className="p-3.5 text-start font-semibold">User</th>
                <th className="p-3.5 text-start font-semibold">Email</th>
                <th className="p-3.5 text-start font-semibold">UserType / Role</th>
                <th className="p-3.5 text-start font-semibold">Status</th>
                <th className="p-3.5 text-end font-semibold">RBAC Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DFD3]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="p-3.5 font-semibold">{u.name}</td>
                  <td className="p-3.5 font-mono-num text-[#62695E]">{u.email}</td>
                  <td className="p-3.5">
                    {u.userType}
                    {u.adminRole ? ` (${u.adminRole})` : ''}
                    {u.companyUserRole ? ` (${u.companyUserRole})` : ''}
                  </td>
                  <td className="p-3.5">
                    <StatusBadge
                      label={u.status}
                      tone={u.status === 'Active' ? 'green' : 'rust'}
                    />
                  </td>
                  <td className="p-3.5 text-end">
                    <select
                      value={u.status}
                      onChange={(e) => updateUserStatus(u.id, e.target.value as UserStatus)}
                      className="px-2.5 py-1.5 rounded-lg border border-[#DED7C8] bg-white"
                    >
                      <option value="Active">Active</option>
                      <option value="Suspended">Suspended</option>
                      <option value="Banned">Banned</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminPortalShell>
  );
};

export const AdminReportsAuditPage: React.FC = () => {
  const { auditLogs, orders, esp32Devices, cameraDevices, pushToast } = useApp();

  const exportCsv = () => {
    const header = 'LogId,Kind,Actor,Action,Target,Timestamp\n';
    const rows = auditLogs
      .map((l) => `"${l.id}","${l.kind}","${l.actor}","${l.action}","${l.target}","${l.timestamp}"`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'soltwin-audit-report.csv';
    link.click();
    URL.revokeObjectURL(url);
    pushToast('Exported CSV report (soltwin-audit-report.csv).');
  };

  return (
    <AdminPortalShell
      breadcrumb="SolTwin Admin / Reports & Audit Logs"
      pageTitle="Platform Statistics, Exports & Audit Logs"
      headerActions={
        <div className="flex gap-2">
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            onClick={() => pushToast('Platform PDF report generated (SolTwin_Report_Dec2026.pdf).')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#314B3A] text-white text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" />
            Export PDF
          </button>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="text-xs text-[#62695E]">Total Orders Tracked</div>
            <div className="text-2xl font-bold font-mono-num mt-1">{orders.length}</div>
          </div>
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="text-xs text-[#62695E]">Active ESP32 &amp; CAM Nodes</div>
            <div className="text-2xl font-bold font-mono-num mt-1">
              {esp32Devices.length + cameraDevices.length}
            </div>
          </div>
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="text-xs text-[#62695E]">AI Fault Categories (Top)</div>
            <div className="text-base font-semibold mt-1">Dusty (54%) · BirdDrop (21%)</div>
          </div>
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="text-xs text-[#62695E]">Audit Entries Recorded</div>
            <div className="text-2xl font-bold font-mono-num mt-1">{auditLogs.length}</div>
          </div>
        </div>

        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E5DFD3] flex justify-between items-center">
            <h2 className="text-base font-semibold">
              Dedicated Audit &amp; Logging Store (DataAccessAuditLog &amp; SystemAuditLog)
            </h2>
          </div>
          <div className="overflow-x-auto bg-white">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[#F5F2EA] border-b border-[#E5DFD3] text-[#62695E]">
                  <th className="p-3.5 text-start font-semibold">Log ID</th>
                  <th className="p-3.5 text-start font-semibold">Store</th>
                  <th className="p-3.5 text-start font-semibold">Actor</th>
                  <th className="p-3.5 text-start font-semibold">Action &amp; Target</th>
                  <th className="p-3.5 text-end font-semibold">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DFD3]">
                {auditLogs.map((l) => (
                  <tr key={l.id}>
                    <td className="p-3.5 font-mono-num">{l.id}</td>
                    <td className="p-3.5">
                      <StatusBadge
                        label={l.kind}
                        tone={l.kind === 'DataAccess' ? 'forest' : 'neutral'}
                      />
                    </td>
                    <td className="p-3.5 font-medium">{l.actor}</td>
                    <td className="p-3.5">
                      <div className="font-semibold">
                        {l.action} · {l.target}
                      </div>
                      <div className="text-[11px] text-[#62695E]">{l.details}</div>
                    </td>
                    <td className="p-3.5 text-end font-mono-num text-[#62695E]">{l.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminPortalShell>
  );
};
