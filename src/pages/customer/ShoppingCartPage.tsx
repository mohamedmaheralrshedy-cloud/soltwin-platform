import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { CustomerPortalShell } from './CustomerPortalShell';
import { ProductThumbnail } from '../../components/ProductThumbnail';
import { useApp } from '../../context/AppContext';

export const ShoppingCartPage: React.FC = () => {
  const { cart, updateCartQty, removeFromCart, placeCartOrder, currentUser, pushToast } = useApp();
  const navigate = useNavigate();

  const [address, setAddress] = useState(
    currentUser?.siteAddress || 'El-Shawaria, Nag Hammadi, Qena, Egypt'
  );
  const [editingAddress, setEditingAddress] = useState(false);
  const [notes, setNotes] = useState('');

  const subtotal = cart.reduce((sum, item) => sum + item.unitPriceEgp * item.quantity, 0);
  const deliveryFee = cart.length > 0 ? 450 : 0;
  const total = subtotal + deliveryFee;

  const handleCheckout = async () => {
    if (cart.length === 0) {
      pushToast('Your cart is empty.', 'warning');
      return;
    }
    await placeCartOrder(address, notes);
    navigate('/customer/payments/checkout');
  };

  return (
    <CustomerPortalShell
      breadcrumb="SolTwin Customer / Marketplace"
      pageTitle="Shopping Cart"
    >
      {cart.length === 0 ? (
        <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-12 text-center space-y-3">
          <ShoppingCart className="w-10 h-10 text-[#62695E] mx-auto" />
          <h2 className="text-lg font-semibold">Your shopping cart is empty</h2>
          <p className="text-xs text-[#62695E]">
            Browse verified partner companies to add solar panels, inverters, or ESP32 monitoring
            kits without requiring a monitoring subscription.
          </p>
          <button
            onClick={() => navigate('/customer')}
            className="px-5 py-2.5 rounded-xl bg-[#314B3A] text-white text-xs font-semibold"
          >
            Browse Companies
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => (
              <div
                key={item.productId}
                className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <ProductThumbnail imageUrl={item.imageUrl} name={item.name} size="md" />
                  <div>
                    <div className="text-[11px] font-medium text-[#62695E]">{item.companyName}</div>
                    <h3 className="text-base font-semibold text-[#1D241E]">{item.name}</h3>
                    <div className="text-xs font-mono-num text-[#62695E] mt-0.5">{item.subtitle}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-5">
                  <div className="inline-flex items-center rounded-xl border border-[#DED7C8] bg-white">
                    <button
                      onClick={() => updateCartQty(item.productId, -1)}
                      className="p-2 hover:bg-[#F5F2EA] rounded-s-xl"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-sm font-mono-num font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateCartQty(item.productId, 1)}
                      className="p-2 hover:bg-[#F5F2EA] rounded-e-xl"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-end min-w-[105px]">
                    <div className="text-sm font-bold font-mono-num">
                      {(item.unitPriceEgp * item.quantity).toLocaleString()} EGP
                    </div>
                    <div className="text-[11px] font-mono-num text-[#62695E]">
                      {item.unitPriceEgp.toLocaleString()} EGP ea
                    </div>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.productId)}
                    className="p-1.5 text-[#62695E] hover:text-[#A63022]"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            <div className="bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold">Delivery &amp; Installation Site</h3>
                <button
                  onClick={() => setEditingAddress((v) => !v)}
                  className="text-xs font-semibold text-[#314B3A] hover:underline"
                >
                  {editingAddress ? 'Done' : 'Edit address'}
                </button>
              </div>
              {editingAddress ? (
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-xs"
                />
              ) : (
                <p className="text-xs text-[#4E554B] font-mono-num">
                  {address} · Contact: {currentUser?.phone || '01002172114'}
                </p>
              )}

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Order notes for partner companies (optional)
                </label>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Prefer morning delivery before 12:00 PM"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED7C8] bg-white text-xs"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 bg-[#F5F2EA] border border-[#E5DFD3] rounded-2xl p-5 space-y-4">
            <h3 className="text-lg font-semibold">Order Summary</h3>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#62695E]">Items Subtotal</span>
                <span className="font-mono-num font-semibold">{subtotal.toLocaleString()} EGP</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#62695E]">Partner Delivery &amp; Handling</span>
                <span className="font-mono-num font-semibold">{deliveryFee} EGP</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#62695E]">VAT (14% Included)</span>
                <span className="font-mono-num text-[#62695E]">Included</span>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E5DFD3] flex items-baseline justify-between">
              <span className="text-base font-semibold">Total</span>
              <span className="text-xl font-bold font-mono-num">{total.toLocaleString()} EGP</span>
            </div>

            <button
              onClick={handleCheckout}
              className="w-full py-3 rounded-xl bg-[#314B3A] hover:bg-[#253A2C] text-white text-xs font-semibold"
            >
              Place Order with Partners
            </button>
            <button
              type="button"
              onClick={() => navigate('/customer')}
              className="w-full py-2.5 rounded-xl border border-[#DED7C8] bg-white hover:bg-[#FAF8F3] text-xs font-semibold text-[#1D241E] inline-flex items-center justify-center gap-1.5"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              Continue Browsing (Add More)
            </button>
            <p className="text-[11px] text-center text-[#62695E]">
              SolTwin coordinates multi-vendor orders directly with verified partner companies.
            </p>
          </div>
        </div>
      )}
    </CustomerPortalShell>
  );
};
