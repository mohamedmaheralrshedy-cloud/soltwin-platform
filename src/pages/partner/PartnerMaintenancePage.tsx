import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Plus, UserCheck, Wrench } from 'lucide-react';
import { PartnerPortalShell } from './PartnerPortalShell';
import { Modal, StatusBadge } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { PortalLayout } from '../../components/PortalLayout';
import { TechnicianSpecialization } from '../../types/domain';

export const PartnerMaintenancePage: React.FC = () => {
  const {
    maintenanceRequests,
    sendMaintenanceQuote,
    createDataAccessRequest,
  } = useApp();
  const navigate = useNavigate();

  const [quoteTicketId, setQuoteTicketId] = useState<string | null>(null);
  const [quoteAmount, setQuoteAmount] = useState(2500);

  return (
    <PartnerPortalShell
      breadcrumb="SolTwin Partner / Maintenance Requests"
      pageTitle="Maintenance Requests & Quotations"
      headerActions={
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono-num text-[#62695E] hidden sm:inline">11 Dec 2026</span>
          <button
            onClick={() => navigate('/partner/technicians')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DED7C8] bg-white hover:bg-[#F5F2EA] text-xs font-semibold"
          >
            <UserCheck className="w-3.5 h-3.5" />
            Technicians &amp; Scheduling
          </button>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl overflow-hidden">
          <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DFD3]">
            <h2 className="text-base font-semibold">Incoming &amp; Active Maintenance Tickets</h2>
            <span className="text-xs text-[#62695E]">
              Send quotation or request diagnostic telemetry access before dispatch
            </span>
          </div>
          <div className="overflow-x-auto bg-white">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[#F5F2EA] border-b border-[#E5DFD3] text-[#62695E]">
                  <th className="p-3.5 text-start font-semibold">Ticket</th>
                  <th className="p-3.5 text-start font-semibold">Customer &amp; System</th>
                  <th className="p-3.5 text-start font-semibold">Category / Priority</th>
                  <th className="p-3.5 text-start font-semibold">Quotation (EGP)</th>
                  <th className="p-3.5 text-start font-semibold">Status</th>
                  <th className="p-3.5 text-end font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DFD3]">
                {maintenanceRequests.map((mr) => (
                  <tr key={mr.id} className="hover:bg-[#FAF8F3]">
                    <td className="p-3.5 font-mono-num font-medium">{mr.id}</td>
                    <td className="p-3.5">
                      {mr.customerName} · <span className="font-mono-num">{mr.systemId}</span>
                    </td>
                    <td className="p-3.5">
                      {mr.category} · {mr.priority}
                    </td>
                    <td className="p-3.5 font-mono-num">
                      {mr.quotationEgp !== undefined
                        ? `EGP ${mr.quotationEgp.toLocaleString()} (${mr.quotationStatus || 'Sent'})`
                        : 'Not quoted'}
                    </td>
                    <td className="p-3.5">
                      <StatusBadge
                        label={mr.status}
                        tone={
                          mr.status === 'Scheduled' || mr.status === 'Completed'
                            ? 'green'
                            : mr.status === 'QuotationSent'
                            ? 'amber'
                            : 'rust'
                        }
                      />
                    </td>
                    <td className="p-3.5 text-end space-x-2">
                      {mr.status === 'Scheduled' || mr.quotationStatus === 'Approved' ? (
                        <button
                          onClick={() => navigate('/partner/technicians')}
                          className="font-semibold text-[#314B3A] hover:underline"
                        >
                          Schedule / Visit
                        </button>
                      ) : mr.status === 'UnderReview' || mr.status === 'New' ? (
                        <>
                          <button
                            onClick={async () => {
                              await createDataAccessRequest({
                                systemId: mr.systemId,
                                maintenanceRef: mr.id,
                                scopes: ['SensorReadings', 'PanelImages'],
                                durationLabel: '7 days',
                              });
                              navigate('/partner/monitoring-access');
                            }}
                            className="font-semibold text-[#314B3A] hover:underline"
                          >
                            Request Access
                          </button>
                          <button
                            onClick={() => setQuoteTicketId(mr.id)}
                            className="font-semibold text-[#8E5B12] hover:underline"
                          >
                            Send Quote
                          </button>
                        </>
                      ) : (
                        <span className="text-[#62695E]">Awaiting approval</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal
        open={!!quoteTicketId}
        onClose={() => setQuoteTicketId(null)}
        title={`Submit Maintenance Quotation (${quoteTicketId})`}
        subtitle="Customer must approve quotation before technician visit is confirmed"
      >
        <div className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold mb-1">Estimated Service Cost (EGP)</label>
            <input
              type="number"
              value={quoteAmount}
              onChange={(e) => setQuoteAmount(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white font-mono-num text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setQuoteTicketId(null)}
              className="px-4 py-2 rounded-xl border border-[#DED7C8]"
            >
              Cancel
            </button>
            <button
              onClick={async () => {
                if (quoteTicketId) {
                  await sendMaintenanceQuote(quoteTicketId, quoteAmount);
                  setQuoteTicketId(null);
                }
              }}
              className="px-4 py-2 rounded-xl bg-[#314B3A] text-white font-semibold"
            >
              Send Quotation
            </button>
          </div>
        </div>
      </Modal>
    </PartnerPortalShell>
  );
};

export const PartnerTechniciansPage: React.FC = () => {
  const {
    maintenanceRequests,
    technicians,
    addTechnician,
    scheduleMaintenanceVisit,
    partnerCompany,
  } = useApp();

  const approvedTickets = maintenanceRequests.filter(
    (m) => m.quotationStatus === 'Approved' || m.status === 'Scheduled' || m.status === 'Approved'
  );
  const scheduledVisits = maintenanceRequests.filter(
    (m) => m.status === 'Scheduled' || m.status === 'InProgress' || m.status === 'Completed'
  );

  const [selectedTicketId, setSelectedTicketId] = useState(approvedTickets[0]?.id || 'MR-902');
  const [selectedTechId, setSelectedTechId] = useState(technicians[0]?.id || 'TECH-1');
  const [scheduledDate, setScheduledDate] = useState('12/11/2026');
  const [timeWindow, setTimeWindow] = useState('10:00 - 12:00');

  const [techModalOpen, setTechModalOpen] = useState(false);
  const [techName, setTechName] = useState('');
  const [techPhone, setTechPhone] = useState('+20 10');
  const [techSpec, setTechSpec] = useState<TechnicianSpecialization>('Maintenance');
  const [techAreas, setTechAreas] = useState('Cairo, Giza');

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicketId || !selectedTechId) return;
    await scheduleMaintenanceVisit(selectedTicketId, selectedTechId, scheduledDate, timeWindow);
  };

  const handleAddTechnician = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!techName.trim()) return;
    await addTechnician({
      companyId: partnerCompany.id,
      name: techName.trim(),
      phone: techPhone.trim(),
      specialization: techSpec,
      serviceAreas: techAreas.trim(),
    });
    setTechName('');
    setTechModalOpen(false);
  };

  return (
    <PartnerPortalShell
      breadcrumb="SolTwin Partner / Technicians & Scheduling"
      pageTitle="Field Technicians & Visit Scheduling"
      headerActions={
        <button
          onClick={() => setTechModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white text-xs font-semibold"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Technician
        </button>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-3">
            <h3 className="text-base font-semibold">Company Technicians ({technicians.length})</h3>
            <p className="text-xs text-[#62695E]">
              Internal field engineers managed by {partnerCompany.name} with active dispatch capacity.
            </p>
            <div className="divide-y divide-[#E5DFD3]">
              {technicians.map((tc) => (
                <div key={tc.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold">{tc.name}</div>
                    <div className="text-xs text-[#62695E] font-mono-num">
                      {tc.specialization} · {tc.serviceAreas} · {tc.phone}
                    </div>
                  </div>
                  <StatusBadge
                    label={
                      tc.assignedJobsCount === 0
                        ? 'Available'
                        : `${tc.assignedJobsCount} Assigned Jobs`
                    }
                    tone={tc.assignedJobsCount === 0 ? 'green' : 'amber'}
                  />
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleSchedule}
            className="lg:col-span-6 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-4"
          >
            <h3 className="text-base font-semibold">Schedule Approved Maintenance Visit</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Approved Ticket</label>
                <select
                  value={selectedTicketId}
                  onChange={(e) => setSelectedTicketId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#DED7C8] bg-white"
                >
                  {approvedTickets.map((tkt) => (
                    <option key={tkt.id} value={tkt.id}>
                      {tkt.id} · {tkt.customerName} ({tkt.quotationStatus || tkt.status})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Assign Technician</label>
                <select
                  value={selectedTechId}
                  onChange={(e) => setSelectedTechId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#DED7C8] bg-white"
                >
                  {technicians.map((tc) => (
                    <option key={tc.id} value={tc.id}>
                      {tc.name} ({tc.specialization})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Scheduled Date</label>
                <input
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#DED7C8] bg-white font-mono-num"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Time Window</label>
                <input
                  value={timeWindow}
                  onChange={(e) => setTimeWindow(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#DED7C8] bg-white font-mono-num"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white text-xs font-semibold"
              >
                Confirm Visit Schedule
              </button>
            </div>
          </form>
        </div>

        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E5DFD3] flex items-center justify-between">
            <h3 className="text-base font-semibold">Upcoming &amp; Completed Field Visits</h3>
            <span className="text-xs font-mono-num text-[#62695E]">
              {scheduledVisits.length} visit records
            </span>
          </div>
          <div className="divide-y divide-[#E5DFD3] bg-white">
            {scheduledVisits.map((v) => (
              <div
                key={v.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div>
                  <div className="font-semibold text-[#1D241E]">
                    {v.id} · {v.title}
                  </div>
                  <div className="text-[#62695E] mt-0.5">
                    Customer: {v.customerName} · System: {v.systemId} · Date: {v.scheduledDate || 'TBD'}{' '}
                    ({v.timeWindow || 'TBD'})
                  </div>
                </div>
                <StatusBadge
                  label={v.visitStatus || v.status}
                  tone={v.status === 'Completed' ? 'green' : 'amber'}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <Modal
        open={techModalOpen}
        onClose={() => setTechModalOpen(false)}
        title="Add Field Technician"
        subtitle={`Register a technician to ${partnerCompany.name}'s dispatch roster`}
      >
        <form onSubmit={handleAddTechnician} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold mb-1">Full Name</label>
            <input
              required
              value={techName}
              onChange={(e) => setTechName(e.target.value)}
              placeholder="e.g., Eng. Omar Abdelrahman"
              className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Phone Number</label>
            <input
              required
              value={techPhone}
              onChange={(e) => setTechPhone(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white font-mono-num"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Specialization</label>
            <select
              value={techSpec}
              onChange={(e) => setTechSpec(e.target.value as TechnicianSpecialization)}
              className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white"
            >
              <option value="Maintenance">Maintenance</option>
              <option value="Installation">Installation</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Service Areas</label>
            <input
              value={techAreas}
              onChange={(e) => setTechAreas(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setTechModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#DED7C8]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#314B3A] text-white font-semibold"
            >
              Save Technician
            </button>
          </div>
        </form>
      </Modal>
    </PartnerPortalShell>
  );
};

export const TechnicianWorkspacePage: React.FC = () => {
  const { maintenanceRequests, completeMaintenanceVisit, currentUser, t } = useApp();
  const assigned = maintenanceRequests.filter(
    (m) => m.status === 'Scheduled' || m.status === 'InProgress' || m.status === 'Completed'
  );

  return (
    <PortalLayout
      portalSubtitle={t('technicianPortal')}
      breadcrumb="SolTwin Technician / Assigned Tasks"
      pageTitle="Field Installation & Maintenance Tasks"
      navItems={[{ to: '/technician', label: 'Assigned Tasks', icon: Wrench }]}
      profileRoute="/technician"
      userRoleLabel="Technician"
      sidebarFooter={
        <div>
          <div className="font-semibold">{currentUser?.name || 'Mahmoud Ragab'}</div>
          <div className="text-[11px] text-[#62695E]">Specialization: Maintenance</div>
        </div>
      }
    >
      <div className="space-y-4">
        {assigned.map((task) => (
          <div
            key={task.id}
            className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono-num text-xs font-semibold text-[#314B3A]">
                  {task.id} · {task.systemId}
                </span>
                <StatusBadge
                  label={task.visitStatus || task.status}
                  tone={task.status === 'Completed' ? 'green' : 'amber'}
                />
              </div>
              <h3 className="text-base font-semibold mt-1">{task.title}</h3>
              <p className="text-xs text-[#4E554B] mt-0.5">
                Customer: {task.customerName} · Scheduled: {task.scheduledDate} ({task.timeWindow})
              </p>
            </div>
            <div>
              {task.status !== 'Completed' ? (
                <button
                  onClick={() => completeMaintenanceVisit(task.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#314B3A] text-white text-xs font-semibold"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Mark Visit Completed
                </button>
              ) : (
                <span className="text-xs font-semibold text-[#2E6B40]">Service Record Saved</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </PortalLayout>
  );
};
