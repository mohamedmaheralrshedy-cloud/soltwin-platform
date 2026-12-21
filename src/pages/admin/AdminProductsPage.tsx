import React from 'react';
import { AdminPortalShell } from './AdminPortalShell';
import { StatusBadge } from '../../components/ui';
import { useApp } from '../../context/AppContext';

export const AdminProductsPage: React.FC = () => {
  const { products, moderateProduct } = useApp();

  const publishedCount = products.filter((p) => p.status === 'Active').length;
  const pendingCount = products.filter((p) => p.status === 'PendingReview').length;
  const flaggedCount = products.filter((p) => p.status === 'HiddenByAdmin').length;

  return (
    <AdminPortalShell
      breadcrumb="SolTwin Admin / Catalog Moderation"
      pageTitle="Monitoring Partner Products"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="text-xs text-[#62695E]">Published Catalog SKUs</div>
            <div className="text-3xl font-bold font-mono-num mt-1">{publishedCount + 180}</div>
            <div className="text-[11px] font-medium text-[#2E6B40] mt-1">
              Panels, Inverters, Batteries &amp; IoT
            </div>
          </div>
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="text-xs text-[#62695E]">Pending Spec Review</div>
            <div className="text-3xl font-bold font-mono-num mt-1">{pendingCount + 4}</div>
            <div className="text-[11px] text-[#62695E] mt-1">
              Awaiting datasheet &amp; warranty check
            </div>
          </div>
          <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4">
            <div className="text-xs text-[#62695E]">Flagged Listings</div>
            <div className="text-3xl font-bold font-mono-num mt-1">{flaggedCount + 1}</div>
            <div className="text-[11px] font-medium text-[#A63022] mt-1">
              Missing warranty or pricing mismatch
            </div>
          </div>
        </div>

        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl overflow-hidden">
          <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DFD3]">
            <h2 className="text-base font-semibold">Product Moderation Queue</h2>
            <span className="text-xs text-[#62695E]">
              Approve, flag, or remove partner catalog listings
            </span>
          </div>
          <div className="overflow-x-auto bg-white">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[#F5F2EA] border-b border-[#E5DFD3] text-[#62695E]">
                  <th className="p-3.5 text-start font-semibold">Product &amp; SKU</th>
                  <th className="p-3.5 text-start font-semibold">Partner Company</th>
                  <th className="p-3.5 text-start font-semibold">Category</th>
                  <th className="p-3.5 text-start font-semibold">Unit Price (EGP)</th>
                  <th className="p-3.5 text-start font-semibold">Status</th>
                  <th className="p-3.5 text-end font-semibold">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DFD3]">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAF8F3]">
                    <td className="p-3.5">
                      <div className="font-semibold text-[#1D241E]">{p.name}</div>
                      <div className="text-[11px] font-mono-num text-[#62695E]">SKU: {p.sku}</div>
                    </td>
                    <td className="p-3.5">{p.companyName}</td>
                    <td className="p-3.5">{p.category}</td>
                    <td className="p-3.5 font-mono-num">{p.priceEgp.toLocaleString()} EGP</td>
                    <td className="p-3.5">
                      <StatusBadge
                        label={p.status === 'HiddenByAdmin' ? 'Flagged' : p.status}
                        tone={
                          p.status === 'Active'
                            ? 'green'
                            : p.status === 'PendingReview'
                            ? 'amber'
                            : 'rust'
                        }
                      />
                    </td>
                    <td className="p-3.5 text-end space-x-2">
                      {p.status === 'PendingReview' && (
                        <>
                          <button
                            onClick={() => moderateProduct(p.id, 'Active')}
                            className="px-3 py-1.5 rounded-xl bg-[#314B3A] text-white font-semibold"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() =>
                              moderateProduct(p.id, 'HiddenByAdmin', 'Spec check failed')
                            }
                            className="px-3 py-1.5 rounded-xl border border-[#DED7C8] bg-white font-semibold"
                          >
                            Flag
                          </button>
                        </>
                      )}
                      {p.status === 'Active' && (
                        <button
                          onClick={() =>
                            moderateProduct(p.id, 'HiddenByAdmin', 'Flagged for warranty audit')
                          }
                          className="px-3 py-1.5 rounded-xl border border-[#DED7C8] bg-white font-semibold"
                        >
                          Flag
                        </button>
                      )}
                      {(p.status === 'HiddenByAdmin' || p.status === 'Deactivated') && (
                        <button
                          onClick={() => moderateProduct(p.id, 'Active')}
                          className="px-3 py-1.5 rounded-xl bg-[#314B3A] text-white font-semibold"
                        >
                          Re-approve
                        </button>
                      )}
                    </td>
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
