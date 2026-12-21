import React, { useMemo, useState } from 'react';
import { ImagePlus, Plus } from 'lucide-react';
import { PartnerPortalShell } from './PartnerPortalShell';
import { Modal, StatusBadge } from '../../components/ui';
import { ProductThumbnail } from '../../components/ProductThumbnail';
import { useApp } from '../../context/AppContext';
import { ProductCategory, SolarProduct, StockStatus } from '../../types/domain';

export const PartnerProductsPage: React.FC = () => {
  const { products, partnerCompany, addProduct, updateProduct } = useApp();

  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<'ALL' | ProductCategory>('ALL');
  const [stockFilter, setStockFilter] = useState<'ALL' | StockStatus>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SolarProduct | null>(null);

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState<ProductCategory>('SolarPanel');
  const [capacityOrSpec, setCapacityOrSpec] = useState('550 W');
  const [priceEgp, setPriceEgp] = useState(6850);
  const [stockStatus, setStockStatus] = useState<StockStatus>('InStock');
  const [warrantyYears, setWarrantyYears] = useState(10);
  const [imageUrl, setImageUrl] = useState('');

  const companyProducts = useMemo(() => {
    return products.filter((p) => {
      if (p.companyId !== partnerCompany.id) return false;
      if (catFilter !== 'ALL' && p.category !== catFilter) return false;
      if (stockFilter !== 'ALL' && p.stockStatus !== stockFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, partnerCompany, catFilter, stockFilter, query]);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setBrand('');
    setSku('');
    setCategory(partnerCompany.companyType === 'MonitoringHardware' ? 'ESP' : 'SolarPanel');
    setCapacityOrSpec(partnerCompany.companyType === 'MonitoringHardware' ? '15-min log' : '580 W');
    setPriceEgp(4500);
    setStockStatus('InStock');
    setWarrantyYears(5);
    setImageUrl('');
    setModalOpen(true);
  };

  const openEdit = (p: SolarProduct) => {
    setEditing(p);
    setName(p.name);
    setBrand(p.brand);
    setSku(p.sku);
    setCategory(p.category);
    setCapacityOrSpec(p.capacityOrSpec);
    setPriceEgp(p.priceEgp);
    setStockStatus(p.stockStatus);
    setWarrantyYears(p.warrantyYears || 2);
    setImageUrl(p.imageUrl || '');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editing) {
      await updateProduct(editing.id, {
        name,
        brand,
        sku,
        category,
        capacityOrSpec,
        priceEgp,
        stockStatus,
        warrantyYears,
        imageUrl: imageUrl.trim() || undefined,
      });
    } else {
      await addProduct({
        sku: sku || `SKU-${Math.floor(1000 + Math.random() * 8999)}`,
        companyId: partnerCompany.id,
        companyName: partnerCompany.name,
        name,
        brand: brand || 'SolTwin Partner',
        category,
        capacityOrSpec,
        warrantyYears,
        priceEgp,
        stockStatus,
        stockQty: stockStatus === 'InStock' ? 25 : 0,
        status: 'PendingReview',
        description: `${brand} ${name} (${capacityOrSpec})`,
        specs: { Spec: capacityOrSpec, Warranty: `${warrantyYears} Years` },
        imageUrl: imageUrl.trim() || undefined,
      });
    }
    setModalOpen(false);
  };

  return (
    <PartnerPortalShell
      breadcrumb="SolTwin Partner / Products & Catalog"
      pageTitle="Products & Catalog Management"
      headerActions={
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-mono-num text-[#62695E] hidden sm:inline">11 Dec 2026</span>
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Product
          </button>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="bg-[#FAF8F3] border border-[#E5DFD3] rounded-2xl px-4 py-3 text-xs text-[#4E554B]">
          Listed availability represents {partnerCompany.name}&apos;s own stock. SolTwin does not
          own or manage physical product inventory.
        </div>

        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search product name, model, or brand..."
              className="px-3.5 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs min-w-[220px] flex-1 max-w-xs"
            />
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value as 'ALL' | ProductCategory)}
              className="px-3 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs"
            >
              <option value="ALL">All Categories</option>
              <option value="SolarPanel">SolarPanel</option>
              <option value="Inverter">Inverter</option>
              <option value="Battery">Battery</option>
              <option value="ESP">ESP</option>
              <option value="Camera">Camera</option>
              <option value="Sensor">Sensor</option>
            </select>
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value as 'ALL' | StockStatus)}
              className="px-3 py-2 rounded-xl border border-[#DED7C8] bg-white text-xs"
            >
              <option value="ALL">All Stock States</option>
              <option value="InStock">InStock</option>
              <option value="OnRequest">OnRequest</option>
              <option value="OutOfStock">OutOfStock</option>
            </select>
          </div>
          <span className="text-xs font-mono-num text-[#62695E]">
            Showing {companyProducts.length} listed products
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {companyProducts.slice(0, 2).map((p) => (
            <div
              key={p.id}
              className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4 flex items-center gap-4"
            >
              <ProductThumbnail
                imageUrl={p.imageUrl}
                category={p.category}
                name={p.name}
                size="lg"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono-num text-[#62695E] truncate">
                    {p.category} · {p.brand} · {p.sku}
                  </span>
                  <StatusBadge label={p.status} tone={p.status === 'Active' ? 'green' : 'amber'} />
                </div>
                <h3 className="text-base font-semibold mt-0.5 truncate">{p.name}</h3>
                <div className="text-xs font-mono-num text-[#4E554B] mt-1">
                  EGP {p.priceEgp.toLocaleString()} · {p.capacityOrSpec} · {p.warrantyYears || 2} yr
                  warranty
                </div>
                <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-[#E5DFD3]">
                  <span className="text-xs font-mono-num">
                    Stock: {p.stockStatus}
                    {p.stockQty ? ` (${p.stockQty} units)` : ''}
                  </span>
                  <button
                    onClick={() => openEdit(p)}
                    className="px-3 py-1.5 rounded-lg border border-[#DED7C8] bg-white text-xs font-semibold"
                  >
                    Edit / Price
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto bg-white">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[#F5F2EA] border-b border-[#E5DFD3] text-[#62695E]">
                  <th className="p-3.5 text-start font-semibold">Product &amp; Model</th>
                  <th className="p-3.5 text-start font-semibold">Category</th>
                  <th className="p-3.5 text-start font-semibold">Capacity</th>
                  <th className="p-3.5 text-start font-semibold">Price (EGP)</th>
                  <th className="p-3.5 text-start font-semibold">Availability</th>
                  <th className="p-3.5 text-start font-semibold">Status</th>
                  <th className="p-3.5 text-end font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DFD3]">
                {companyProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAF8F3]">
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <ProductThumbnail
                          imageUrl={p.imageUrl}
                          category={p.category}
                          name={p.name}
                          size="sm"
                        />
                        <div>
                          <div className="font-semibold text-[#1D241E]">{p.name}</div>
                          <div className="text-[11px] font-mono-num text-[#62695E]">
                            {p.brand} · {p.sku}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5">{p.category}</td>
                    <td className="p-3.5 font-mono-num">{p.capacityOrSpec}</td>
                    <td className="p-3.5 font-mono-num font-semibold">
                      EGP {p.priceEgp.toLocaleString()}
                    </td>
                    <td className="p-3.5">{p.stockStatus}</td>
                    <td className="p-3.5">
                      <StatusBadge
                        label={p.status}
                        tone={
                          p.status === 'Active'
                            ? 'green'
                            : p.status === 'PendingReview'
                            ? 'amber'
                            : 'neutral'
                        }
                      />
                    </td>
                    <td className="p-3.5 text-end space-x-3">
                      <button
                        onClick={() => openEdit(p)}
                        className="font-semibold text-[#314B3A] hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() =>
                          updateProduct(p.id, {
                            status: p.status === 'Active' ? 'Deactivated' : 'Active',
                          })
                        }
                        className="font-semibold text-[#62695E] hover:underline"
                      >
                        {p.status === 'Active' ? 'Deactivate' : 'Activate'}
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
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Add New Marketplace Product'}
        subtitle="Published products are reviewed by Platform Admin before public visibility"
      >
        <form onSubmit={handleSave} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Product Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Brand</label>
              <input
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">SKU</label>
              <input
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white font-mono-num"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white"
              >
                <option value="SolarPanel">SolarPanel</option>
                <option value="Inverter">Inverter</option>
                <option value="Battery">Battery</option>
                <option value="String">String</option>
                <option value="Sensor">Sensor</option>
                <option value="ESP">ESP</option>
                <option value="Camera">Camera</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Capacity / Spec</label>
              <input
                value={capacityOrSpec}
                onChange={(e) => setCapacityOrSpec(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white font-mono-num"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Unit Price (EGP)</label>
              <input
                type="number"
                value={priceEgp}
                onChange={(e) => setPriceEgp(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white font-mono-num"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Availability</label>
              <select
                value={stockStatus}
                onChange={(e) => setStockStatus(e.target.value as StockStatus)}
                className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white"
              >
                <option value="InStock">InStock</option>
                <option value="OnRequest">OnRequest</option>
                <option value="OutOfStock">OutOfStock</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Warranty (Years)</label>
              <input
                type="number"
                value={warrantyYears}
                onChange={(e) => setWarrantyYears(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[#DED7C8] bg-white font-mono-num"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1">Product Image</label>
            <div className="flex items-center gap-3 p-3 rounded-xl border border-[#DED7C8] bg-[#FAF8F3]">
              <ProductThumbnail
                imageUrl={imageUrl || undefined}
                category={category}
                name={name || 'Product'}
                size="md"
              />
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DED7C8] bg-white hover:bg-[#F5F2EA] text-xs font-semibold cursor-pointer">
                    <ImagePlus className="w-3.5 h-3.5 text-[#314B3A]" />
                    Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') {
                            setImageUrl(reader.result);
                          }
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                  {imageUrl && (
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className="text-[11px] text-[#A63022] hover:underline font-medium"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <input
                  value={imageUrl.startsWith('data:') ? '' : imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Or paste product image URL (https://...)"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#DED7C8] bg-white text-[11px]"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#DED7C8]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#314B3A] text-white font-semibold"
            >
              {editing ? 'Save Changes' : 'Publish Product'}
            </button>
          </div>
        </form>
      </Modal>
    </PartnerPortalShell>
  );
};
