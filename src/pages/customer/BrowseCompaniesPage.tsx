import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  GitCompare,
  MessageCircle,
  Plus,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { CustomerPortalShell } from './CustomerPortalShell';
import { Modal, StatusBadge } from '../../components/ui';
import { ProductThumbnail } from '../../components/ProductThumbnail';
import { useApp } from '../../context/AppContext';
import { EGYPT_GOVERNORATES } from '../../data/egyptGovernorates';
import { PartnerCompany, SolarProduct } from '../../types/domain';
import { buildWhatsAppUrl, WHATSAPP_DEFAULT_MESSAGES } from '../../utils/whatsapp';

export const BrowseCompaniesPage: React.FC = () => {
  const {
    companies,
    products,
    cart,
    notifications,
    addToCart,
    removeFromCart,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState<
    'ALL' | 'SolarEnergy' | 'MonitoringHardware'
  >('ALL');
  const [regionFilter, setRegionFilter] = useState('ALL');

  const [selectedCompany, setSelectedCompany] = useState<PartnerCompany | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  const [notifMenuOpen, setNotifMenuOpen] = useState(false);
  const [cartMenuOpen, setCartMenuOpen] = useState(false);
  const headerMenusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (headerMenusRef.current && !headerMenusRef.current.contains(e.target as Node)) {
        setNotifMenuOpen(false);
        setCartMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, []);

  const activeCompanies = useMemo(
    () => companies.filter((c) => c.status === 'Active'),
    [companies]
  );

  const filtered = useMemo(() => {
    return activeCompanies.filter((c) => {
      if (specialtyFilter !== 'ALL' && c.companyType !== specialtyFilter) return false;
      if (
        regionFilter !== 'ALL' &&
        !`${c.governorate} ${c.serviceGovernorates}`.toLowerCase().includes(regionFilter.toLowerCase())
      ) {
        return false;
      }
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.governorate.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [activeCompanies, specialtyFilter, regionFilter, query]);

  const companyProducts = useMemo(() => {
    if (!selectedCompany) return [];
    return products.filter((p) => p.companyId === selectedCompany.id && p.status === 'Active');
  }, [products, selectedCompany]);

  const compareList: SolarProduct[] = useMemo(
    () => products.filter((p) => compareIds.includes(p.id)),
    [products, compareIds]
  );

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  return (
    <CustomerPortalShell
      breadcrumb="SolTwin Customer / Marketplace"
      pageTitle="Browse Verified Solar & IoT Companies"
      headerActions={
        <div ref={headerMenusRef} className="flex items-center gap-2 relative">
          {compareIds.length > 0 && (
            <button
              onClick={() => setCompareModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#314B3A] bg-[#F5F2EA] text-xs font-semibold text-[#314B3A]"
            >
              <GitCompare className="w-3.5 h-3.5" />
              Compare ({compareIds.length})
            </button>
          )}
          {/* Notifications Dropdown Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setCartMenuOpen(false);
                setNotifMenuOpen((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DED7C8] bg-[#FDFCF9] hover:bg-[#F5F2EA] text-xs font-medium text-[#1D241E]"
            >
              <Bell className="w-3.5 h-3.5 text-[#4E554B]" />
              <span>Notifications</span>
              {unreadNotifs > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#E2A83B] text-white text-[10px] font-bold flex items-center justify-center font-mono-num">
                  {unreadNotifs}
                </span>
              )}
              <ChevronDown className="w-3.5 h-3.5 text-[#62695E]" />
            </button>

            {notifMenuOpen && (
              <div className="absolute end-0 mt-2 w-80 sm:w-96 bg-[#F7F5EE] border border-[#DED7C8] rounded-2xl shadow-xl overflow-hidden z-40">
                <div className="px-4 py-3 border-b border-[#E5DFD3] flex items-center justify-between bg-white">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#1D241E]">Notifications</span>
                    {unreadNotifs > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#E2A83B]/20 text-[#8E5B12] text-[10px] font-mono-num font-bold">
                        {unreadNotifs} unread
                      </span>
                    )}
                  </div>
                  {unreadNotifs > 0 && (
                    <button
                      type="button"
                      onClick={() => markAllNotificationsRead()}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#314B3A] hover:underline"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-[#E5DFD3]">
                  {notifications.length === 0 ? (
                    <div className="p-5 text-center text-xs text-[#62695E]">
                      No notifications yet.
                    </div>
                  ) : (
                    notifications.slice(0, 5).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          if (!n.read) markNotificationRead(n.id);
                          setNotifMenuOpen(false);
                          navigate(n.actionRoute || '/customer/notifications');
                        }}
                        className={`w-full p-3.5 text-start hover:bg-[#ECE7DA] transition-colors flex items-start gap-2.5 ${
                          n.read ? 'bg-[#F7F5EE]' : 'bg-white'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                            n.read ? 'bg-transparent' : 'bg-[#E2A83B]'
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#1D241E] truncate">
                              {n.title}
                            </span>
                            <span className="text-[10px] text-[#62695E] font-mono-num shrink-0">
                              {n.timestamp}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#4E554B] mt-0.5 line-clamp-2">
                            {n.message}
                          </p>
                        </div>
                      </button>
                    ))
                  )}
                </div>

                <div className="p-2.5 border-t border-[#E5DFD3] bg-white">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifMenuOpen(false);
                      navigate('/customer/notifications');
                    }}
                    className="w-full py-2 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <span>View All Notifications</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Cart Dropdown Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifMenuOpen(false);
                setCartMenuOpen((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DED7C8] bg-[#FDFCF9] hover:bg-[#F5F2EA] text-xs font-medium text-[#1D241E]"
            >
              <ShoppingCart className="w-3.5 h-3.5 text-[#4E554B]" />
              <span>Cart</span>
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#E2A83B] text-white text-[10px] font-bold flex items-center justify-center font-mono-num">
                {cartCount}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#62695E]" />
            </button>

            {cartMenuOpen && (
              <div className="absolute end-0 mt-2 w-80 sm:w-96 bg-[#F7F5EE] border border-[#DED7C8] rounded-2xl shadow-xl overflow-hidden z-40">
                <div className="px-4 py-3 border-b border-[#E5DFD3] flex items-center justify-between bg-white">
                  <span className="text-xs font-semibold text-[#1D241E]">
                    Shopping Cart ({cartCount})
                  </span>
                  <span className="text-xs font-mono-num font-bold text-[#314B3A]">
                    EGP{' '}
                    {cart
                      .reduce((sum, item) => sum + item.unitPriceEgp * item.quantity, 0)
                      .toLocaleString()}
                  </span>
                </div>

                <div className="max-h-64 overflow-y-auto divide-y divide-[#E5DFD3]">
                  {cart.length === 0 ? (
                    <div className="p-5 text-center text-xs text-[#62695E]">
                      Your shopping cart is empty.
                    </div>
                  ) : (
                    cart.map((item) => (
                      <div
                        key={item.productId}
                        className="p-3 bg-white flex items-center justify-between gap-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <ProductThumbnail imageUrl={item.imageUrl} name={item.name} size="sm" />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#1D241E] truncate">
                              {item.name}
                            </div>
                            <div className="text-[11px] font-mono-num text-[#62695E]">
                              {item.quantity} × EGP {item.unitPriceEgp.toLocaleString()}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId)}
                          className="p-1.5 text-[#62695E] hover:text-[#A63022] shrink-0"
                          title="Remove"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <div className="p-2.5 border-t border-[#E5DFD3] bg-white flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCartMenuOpen(false);
                      navigate('/customer/cart');
                    }}
                    className="flex-1 py-2 rounded-xl border border-[#DED7C8] hover:bg-[#F5F2EA] text-xs font-semibold text-[#1D241E]"
                  >
                    View Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCartMenuOpen(false);
                      navigate('/customer/cart');
                    }}
                    className="flex-1 py-2 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white text-xs font-semibold"
                  >
                    Checkout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      }
    >
      {/* Search & Filter Panel (matches C01) */}
      <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4 sm:p-5 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-6">
            <label className="block text-xs font-semibold text-[#1D241E] mb-1.5">
              Search partner companies
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#62695E] absolute start-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by company name, city, or service..."
                className="w-full ps-9 pe-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm focus:outline-none focus:border-[#314B3A]"
              />
            </div>
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-[#1D241E] mb-1.5">
              Company specialty
            </label>
            <select
              value={specialtyFilter}
              onChange={(e) =>
                setSpecialtyFilter(e.target.value as 'ALL' | 'SolarEnergy' | 'MonitoringHardware')
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
            >
              <option value="ALL">All Specialties</option>
              <option value="SolarEnergy">Solar energy</option>
              <option value="MonitoringHardware">Sensors &amp; IoT</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-[#1D241E] mb-1.5">Governorate</label>
            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-sm"
            >
              <option value="ALL">All Governorates</option>
              {EGYPT_GOVERNORATES.map((gov) => (
                <option key={gov.value} value={gov.value}>
                  {gov.value}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-1">
            <button
              onClick={() => {
                setQuery('');
                setSpecialtyFilter('ALL');
                setRegionFilter('ALL');
              }}
              className="w-full py-2.5 px-3 rounded-xl border border-[#1D241E]/25 bg-white hover:bg-[#FAF8F3] text-xs font-semibold"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-[#E5DFD3] text-xs text-[#62695E]">
          <span>
            Showing <strong className="text-[#1D241E]">{filtered.length}</strong> NREA-accredited
            partner companies
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#2E6B40] font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Verified Commercial Register &amp; Tax Card
          </span>
        </div>
      </div>

      {/* Company Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((company) => (
          <div
            key={company.id}
            className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 flex flex-col justify-between hover:border-[#314B3A]/40 transition-colors"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-[#314B3A] text-white font-semibold text-sm flex items-center justify-center shrink-0 overflow-hidden mt-0.5">
                    {company.logoUrl ? (
                      <img
                        src={company.logoUrl}
                        alt={company.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      company.initials
                    )}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold text-[#1D241E] leading-tight">
                      {company.name}
                    </h2>
                    <p className="text-[11px] text-[#62695E] mt-1">
                      {company.governorate} · Est. {company.establishedYear}
                    </p>
                  </div>
                </div>
                <div className="shrink-0">
                  {company.featured ? (
                    <StatusBadge label="Featured" tone="amber" />
                  ) : (
                    <StatusBadge label="Verified" tone="green" />
                  )}
                </div>
              </div>

              <p className="text-xs text-[#4E554B] leading-relaxed mt-3.5 line-clamp-3">
                {company.description}
              </p>
            </div>

            <div className="mt-4 pt-3.5 border-t border-[#E5DFD3]">
              <div className="grid grid-cols-3 gap-2 text-xs mb-4">
                <div>
                  <div className="text-[11px] text-[#62695E]">Rating</div>
                  <div className="font-mono-num font-semibold mt-0.5">{company.rating} / 5</div>
                </div>
                <div>
                  <div className="text-[11px] text-[#62695E]">
                    {company.companyType === 'MonitoringHardware' ? 'Deployments' : 'Projects'}
                  </div>
                  <div className="font-mono-num font-semibold mt-0.5">{company.projectsCount}</div>
                </div>
                <div>
                  <div className="text-[11px] text-[#62695E]">Specialty</div>
                  <div className="font-semibold mt-0.5 truncate">
                    {company.companyType === 'SolarEnergy' ? 'Solar energy' : 'IoT Sensors'}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => setSelectedCompany(company)}
                  className="py-2.5 px-3 rounded-xl border border-[#1D241E]/25 bg-white hover:bg-[#FAF8F3] text-xs font-semibold text-[#1D241E]"
                >
                  Browse products
                </button>
                <button
                  onClick={() => navigate(`/customer/request-system?company=${company.id}`)}
                  className="py-2.5 px-3 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white text-xs font-semibold"
                >
                  Request System
                </button>
              </div>
              {(() => {
                const waHref = buildWhatsAppUrl(
                  company,
                  WHATSAPP_DEFAULT_MESSAGES.companyInquiry(company.name)
                );
                if (!waHref) return null;
                return (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 w-full py-2 px-3 rounded-xl border border-[#25D366]/40 bg-[#EFFAF2] hover:bg-[#E1F5E7] text-[#1C6B3A] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Contact via WhatsApp</span>
                  </a>
                );
              })()}
            </div>
          </div>
        ))}
      </div>

      {/* Browse Company Products Modal */}
      <Modal
        open={!!selectedCompany}
        onClose={() => setSelectedCompany(null)}
        title={selectedCompany ? `${selectedCompany.name} — Product Catalog` : ''}
        subtitle={
          selectedCompany
            ? `${selectedCompany.serviceGovernorates} · Compare specs or order directly without monitoring subscription`
            : ''
        }
        maxWidth="max-w-3xl"
      >
        <div className="space-y-3">
          {selectedCompany &&
            (() => {
              const waHref = buildWhatsAppUrl(
                selectedCompany,
                WHATSAPP_DEFAULT_MESSAGES.companyInquiry(selectedCompany.name)
              );
              if (!waHref) return null;
              return (
                <div className="bg-[#EFFAF2] border border-[#CBEAD4] rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[#1C6B3A]">
                    Need help choosing products from <strong>{selectedCompany.name}</strong>?
                  </span>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] text-white font-semibold"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp Company</span>
                  </a>
                </div>
              );
            })()}
          {companyProducts.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#62695E] bg-[#F5F2EA] rounded-xl">
              No active individual SKUs listed by this partner right now. You can still submit a
              complete-system quotation request.
            </div>
          ) : (
            companyProducts.map((product) => {
              const isCompared = compareIds.includes(product.id);
              return (
                <div
                  key={product.id}
                  className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <ProductThumbnail
                      imageUrl={product.imageUrl}
                      category={product.category}
                      name={product.name}
                      size="md"
                    />
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-mono-num text-[#62695E]">
                          {product.category} · {product.brand} · {product.sku}
                        </span>
                        <StatusBadge
                          label={product.stockStatus}
                          tone={product.stockStatus === 'InStock' ? 'green' : 'amber'}
                        />
                      </div>
                      <h4 className="text-sm font-semibold text-[#1D241E]">{product.name}</h4>
                      <p className="text-xs text-[#4E554B]">{product.description}</p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {Object.entries(product.specs).map(([k, v]) => (
                          <span
                            key={k}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-white border border-[#DED7C8]"
                          >
                            <strong className="text-[#62695E] font-normal">{k}:</strong> {v}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex sm:flex-col items-end justify-between gap-2 shrink-0">
                    <div className="text-base font-bold font-mono-num text-[#1D241E]">
                      EGP {product.priceEgp.toLocaleString()}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleCompare(product.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                          isCompared
                            ? 'bg-[#314B3A] text-white border-[#314B3A]'
                            : 'bg-white border-[#DED7C8] text-[#1D241E]'
                        }`}
                      >
                        {isCompared ? 'Compared ✓' : 'Compare'}
                      </button>
                      <button
                        onClick={() => addToCart(product, 1)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#314B3A] text-white text-xs font-semibold hover:bg-[#253A2C]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add to cart
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
          {compareIds.length > 0 && (
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => {
                  setSelectedCompany(null);
                  setCompareModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D69B2E] text-white text-xs font-semibold"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Compare {compareIds.length} Selected Products
              </button>
            </div>
          )}
        </div>
      </Modal>

      {/* Side-by-Side Product Comparison Modal */}
      <Modal
        open={compareModalOpen}
        onClose={() => setCompareModalOpen(false)}
        title="Side-by-Side Product Comparison"
        subtitle="Compare specifications, warranties, stock status, and company-published prices"
        maxWidth="max-w-4xl"
      >
        {compareList.length === 0 ? (
          <p className="text-xs text-[#62695E]">Select up to 3 products to compare.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E5DFD3] bg-[#F5F2EA]">
                  <th className="p-3 text-start font-semibold text-[#62695E]">Attribute</th>
                  {compareList.map((p) => (
                    <th key={p.id} className="p-3 text-start font-semibold text-[#1D241E]">
                      <div>{p.name}</div>
                      <div className="text-[11px] font-normal text-[#62695E]">{p.companyName}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DFD3]">
                <tr>
                  <td className="p-3 font-medium text-[#62695E]">Price (EGP)</td>
                  {compareList.map((p) => (
                    <td key={p.id} className="p-3 font-mono-num font-bold text-sm">
                      EGP {p.priceEgp.toLocaleString()}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-medium text-[#62695E]">Category / Capacity</td>
                  {compareList.map((p) => (
                    <td key={p.id} className="p-3">
                      {p.category} · {p.capacityOrSpec}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-medium text-[#62695E]">Availability</td>
                  {compareList.map((p) => (
                    <td key={p.id} className="p-3">
                      <StatusBadge label={p.stockStatus} tone="green" />
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-medium text-[#62695E]">Warranty</td>
                  {compareList.map((p) => (
                    <td key={p.id} className="p-3">
                      {p.warrantyYears ? `${p.warrantyYears} Years` : 'Standard'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-medium text-[#62695E]">Action</td>
                  {compareList.map((p) => (
                    <td key={p.id} className="p-3">
                      <button
                        onClick={() => addToCart(p, 1)}
                        className="px-3 py-1.5 rounded-lg bg-[#314B3A] text-white font-semibold"
                      >
                        Add to cart
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </CustomerPortalShell>
  );
};
