import React, { useState } from 'react';
import { AdminPortalShell } from './AdminPortalShell';
import { Modal, StatusBadge } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { CompanyCommissionRow } from '../../types/domain';

export const AdminCommissionsPage: React.FC = () => {
  const { commissions, markCommissionSettled, generateSettlementBatch } = useApp();
  const [baseRate, setBaseRate] = useState(5);
  const [receiptRow, setReceiptRow] = useState<CompanyCommissionRow | null>(null);

  const totalGmv = commissions.reduce((sum, r) => sum + r.grossSalesEgp, 0);
  const totalCommission = commissions.reduce(
    (sum, r) => sum + Math.round((r.grossSalesEgp * baseRate) / 100),
    0
  );
  const settledCommission = commissions
    .filter((r) => r.settlementStatus === 'Settled')
    .reduce((sum, r) => sum + Math.round((r.grossSalesEgp * baseRate) / 100), 0);
  const pendingCommission = totalCommission - settledCommission;
  const pendingPartners = commissions.filter((r) => r.settlementStatus === 'Pending').length;

  return (
    <AdminPortalShell
      breadcrumb="SolTwin Admin / Financial Settlements"
      pageTitle="Company Commissions Calculation (December 2026)"
      headerActions={
        <button
          onClick={generateSettlementBatch}
          className="px-4 py-2 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white text-xs font-semibold"
        >
          Generate Settlement Batch
        </button>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="text-xs text-[#62695E]">Gross Partner GMV</div>
            <div className="text-2xl font-bold font-mono-num mt-1">
              {totalGmv.toLocaleString()} EGP
            </div>
            <div className="text-[11px] text-[#62695E] mt-1">Across 64 completed orders</div>
          </div>
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="text-xs text-[#62695E]">Platform Commission Earned</div>
            <div className="text-2xl font-bold font-mono-num text-[#314B3A] mt-1">
              {totalCommission.toLocaleString()} EGP
            </div>
            <div className="text-[11px] text-[#62695E] mt-1">
              {baseRate.toFixed(1)}% Base Rate · Coordination fees included
            </div>
          </div>
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="text-xs text-[#62695E]">Settled This Cycle</div>
            <div className="text-2xl font-bold font-mono-num text-[#2E6B40] mt-1">
              {settledCommission.toLocaleString()} EGP
            </div>
            <div className="text-[11px] text-[#62695E] mt-1">Transferred via CIB IBAN</div>
          </div>
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="text-xs text-[#62695E]">Pending Collection</div>
            <div className="text-2xl font-bold font-mono-num mt-1">
              {pendingCommission.toLocaleString()} EGP
            </div>
            <div className="text-[11px] font-medium text-[#A65319] mt-1">
              {pendingPartners} partners awaiting settlement
            </div>
          </div>
        </div>

        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl overflow-hidden">
          <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DFD3]">
            <div>
              <h2 className="text-base font-semibold">Partner Commission Breakdown</h2>
              <p className="text-xs text-[#62695E]">
                Automated calculation: Gross Sales × Commission Rate = Platform Fee (EGP)
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#62695E]">Simulate Base Rate (%):</span>
              <input
                type="number"
                min={1}
                max={25}
                value={baseRate}
                onChange={(e) => setBaseRate(Math.max(1, Number(e.target.value)))}
                className="w-16 px-3 py-1.5 rounded-xl border border-[#DED7C8] bg-white font-mono-num text-center"
              />
            </div>
          </div>

          <div className="overflow-x-auto bg-white">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[#F5F2EA] border-b border-[#E5DFD3] text-[#62695E]">
                  <th className="p-3.5 text-start font-semibold">Partner Company</th>
                  <th className="p-3.5 text-start font-semibold">Completed Orders</th>
                  <th className="p-3.5 text-start font-semibold">Gross Sales (EGP)</th>
                  <th className="p-3.5 text-start font-semibold">Rate</th>
                  <th className="p-3.5 text-start font-semibold">Commission Fee (EGP)</th>
                  <th className="p-3.5 text-start font-semibold">Net Payout (EGP)</th>
                  <th className="p-3.5 text-start font-semibold">Status</th>
                  <th className="p-3.5 text-end font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DFD3]">
                {commissions.map((row) => {
                  const fee = Math.round((row.grossSalesEgp * baseRate) / 100);
                  const net = row.grossSalesEgp - fee;
                  return (
                    <tr key={row.companyId} className="hover:bg-[#FAF8F3]">
                      <td className="p-3.5 font-semibold">{row.companyName}</td>
                      <td className="p-3.5 font-mono-num">{row.completedOrders}</td>
                      <td className="p-3.5 font-mono-num">
                        {row.grossSalesEgp.toLocaleString()} EGP
                      </td>
                      <td className="p-3.5 font-mono-num">{baseRate.toFixed(1)}%</td>
                      <td className="p-3.5 font-mono-num font-semibold">
                        {fee.toLocaleString()} EGP
                      </td>
                      <td className="p-3.5 font-mono-num">{net.toLocaleString()} EGP</td>
                      <td className="p-3.5">
                        <StatusBadge
                          label={row.settlementStatus}
                          tone={row.settlementStatus === 'Settled' ? 'green' : 'amber'}
                        />
                      </td>
                      <td className="p-3.5 text-end">
                        {row.settlementStatus === 'Settled' ? (
                          <button
                            onClick={() => setReceiptRow(row)}
                            className="px-3.5 py-1.5 rounded-xl border border-[#1D241E]/25 bg-white font-semibold"
                          >
                            Receipt
                          </button>
                        ) : (
                          <button
                            onClick={() => markCommissionSettled(row.companyId)}
                            className="px-3.5 py-1.5 rounded-xl bg-[#314B3A] text-white font-semibold"
                          >
                            Mark Settled
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal
        open={!!receiptRow}
        onClose={() => setReceiptRow(null)}
        title={`Settlement Receipt — ${receiptRow?.invoiceRef || ''}`}
        subtitle={receiptRow?.companyName}
      >
        {receiptRow && (
          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-2 border-b border-[#E5DFD3]">
              <span className="text-[#62695E]">Gross Sales</span>
              <span className="font-mono-num font-semibold">
                {receiptRow.grossSalesEgp.toLocaleString()} EGP
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#E5DFD3]">
              <span className="text-[#62695E]">Platform Commission ({baseRate}%)</span>
              <span className="font-mono-num font-semibold">
                {Math.round((receiptRow.grossSalesEgp * baseRate) / 100).toLocaleString()} EGP
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-[#62695E]">Invoice Status</span>
              <StatusBadge label={receiptRow.invoiceStatus} tone="green" />
            </div>
          </div>
        )}
      </Modal>
    </AdminPortalShell>
  );
};
