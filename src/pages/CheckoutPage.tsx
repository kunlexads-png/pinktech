import React, { useState } from 'react';
import { useCart } from '../context/CartContext.js';
import { useAuth } from '../context/AuthContext.js';
import { PaystackPaymentModal } from '../components/common/PaystackPaymentModal.js';
import { Order } from '../types.js';
import {
  Lock,
  Truck,
  ShieldCheck,
  CreditCard,
  ArrowLeft,
  Building,
  MapPin,
  Phone,
  Mail,
  User as UserIcon,
  AlertCircle,
  Loader2,
} from 'lucide-react';

interface CheckoutPageProps {
  onNavigate: (page: string, params?: any) => void;
  onOrderCompleted: (order: Order) => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  onNavigate,
  onOrderCompleted,
}) => {
  const { items, subtotal, deliveryCharge, discount, discountAmount, totalAmount } = useCart();
  const { user, token } = useAuth();

  // Form states
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [city, setCity] = useState('Lagos');
  const [state, setState] = useState('Lagos State');
  const [postalCode, setPostalCode] = useState('');
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [showPaystackModal, setShowPaystackModal] = useState(false);

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-[#29252A]">No items in cart</h2>
        <p className="text-xs text-gray-500">Please add items to cart before proceeding to checkout.</p>
        <button
          onClick={() => onNavigate('shop')}
          className="py-2.5 px-5 bg-[#E91E63] text-white rounded-xl text-xs font-bold"
        >
          Browse Shop
        </button>
      </div>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!deliveryAddress.trim() || !city.trim() || !state.trim()) {
      setError('Please provide a complete delivery address.');
      return;
    }

    setLoading(true);

    try {
      // Create order on backend (in 'pending' state awaiting Paystack payment verification)
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          deliveryAddress,
          city,
          state,
          postalCode,
          items,
          discountCode: discount?.code,
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to place order.');
      }

      setCreatedOrder(data.order);
      setShowPaystackModal(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="pb-4 border-b border-gray-100 flex items-center justify-between">
        <div>
          <button
            onClick={() => onNavigate('cart')}
            className="text-xs font-bold text-[#E91E63] hover:underline flex items-center gap-1.5 mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Cart
          </button>
          <h1 className="text-2xl sm:text-3xl font-black text-[#29252A] font-heading">
            Secure Checkout
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Lock className="w-4 h-4 text-green-600" />
          <span className="font-semibold text-gray-700">Paystack Protected</span>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Customer and Delivery Address Information */}
        <div className="lg:col-span-7 space-y-6">
          {/* Customer Contact */}
          <div className="bg-white rounded-3xl border border-[#F8BBD0]/60 p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-base text-[#29252A] font-heading flex items-center gap-2">
              <UserIcon className="w-4 h-4 text-[#E91E63]" /> Customer Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-gray-300 focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-gray-300 focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-gray-700 mb-1">Phone Number (For Delivery Driver Call)</label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-gray-300 focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                  placeholder="+234 800 000 0000"
                />
              </div>
            </div>
          </div>

          {/* Delivery Address */}
          <div className="bg-white rounded-3xl border border-[#F8BBD0]/60 p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-base text-[#29252A] font-heading flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#E91E63]" /> Shipping Address
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Street Address</label>
                <input
                  type="text"
                  required
                  placeholder="Apartment, suite, house number and street name"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-gray-300 focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full text-xs p-3 rounded-xl border border-gray-300 focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">State / Province</label>
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full text-xs p-3 rounded-xl border border-gray-300 focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Postal Code (Optional)</label>
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="w-full text-xs p-3 rounded-xl border border-gray-300 focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Delivery Notes (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="Special instructions for the delivery team (e.g. call before arriving, 3rd floor)..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-gray-300 focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary & Paystack Action */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl border border-[#F8BBD0] p-6 shadow-xs space-y-5 sticky top-24">
            <h3 className="font-bold text-base text-[#29252A] font-heading pb-3 border-b border-gray-100">
              Order Review ({items.length} items)
            </h3>

            {/* Items mini list */}
            <div className="space-y-3 max-h-56 overflow-y-auto pr-1 divide-y divide-gray-50">
              {items.map((i) => (
                <div key={i.productId} className="flex items-center gap-3 pt-2 first:pt-0">
                  <img
                    src={i.image}
                    alt={i.name}
                    className="w-12 h-12 rounded-xl object-cover bg-gray-50 border shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[#29252A] truncate">{i.name}</p>
                    <span className="text-[11px] text-gray-500">
                      Qty: {i.quantity} × ${i.price.toFixed(2)}
                    </span>
                  </div>
                  <span className="text-xs font-black text-[#29252A]">
                    ${(i.price * i.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Calculations */}
            <div className="pt-3 border-t border-gray-100 space-y-2 text-xs text-gray-600">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-semibold text-gray-900">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Courier Delivery:</span>
                <span className="font-semibold text-gray-900">
                  {deliveryCharge === 0 ? 'FREE' : `$${deliveryCharge.toFixed(2)}`}
                </span>
              </div>
              {discount && (
                <div className="flex justify-between text-green-700 font-bold">
                  <span>Discount ({discount.code}):</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="pt-3 border-t border-gray-100 flex justify-between text-base font-black text-[#29252A]">
                <span>Total Payable:</span>
                <span className="text-2xl text-[#E91E63]">${totalAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* Payment Method Badge */}
            <div className="p-3.5 rounded-2xl bg-[#FFF8FA] border border-[#F8BBD0] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#0BA4DB] text-white flex items-center justify-center font-black text-sm">
                  P
                </div>
                <div>
                  <span className="text-xs font-bold text-[#29252A] block">Paystack Payment</span>
                  <span className="text-[10px] text-gray-500">Debit / Credit Card & Bank Transfer</span>
                </div>
              </div>
              <span className="text-[10px] font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                Verified
              </span>
            </div>

            {/* Trigger Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 px-6 rounded-2xl font-bold text-sm text-white bg-[#E91E63] hover:bg-[#d81557] active:scale-[0.98] transition-all shadow-lg shadow-[#E91E63]/25 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Preparing Order...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Pay Now with Paystack (${totalAmount.toFixed(2)})</span>
                </>
              )}
            </button>

            <div className="text-center text-[10px] text-gray-400">
              Orders are confirmed and inventory reserved upon successful Paystack verification.
            </div>
          </div>
        </div>
      </form>

      {/* Paystack Payment Modal */}
      {createdOrder && (
        <PaystackPaymentModal
          order={createdOrder}
          isOpen={showPaystackModal}
          onClose={() => setShowPaystackModal(false)}
          onSuccess={(verifiedOrder) => {
            setShowPaystackModal(false);
            onOrderCompleted(verifiedOrder);
          }}
        />
      )}
    </div>
  );
};
