import React, { useState } from 'react';
import { useCart } from '../context/CartContext.js';
import { useAuth } from '../context/AuthContext.js';
import {
  Trash2,
  ArrowRight,
  ShoppingBag,
  Tag,
  CheckCircle,
  Truck,
  ShieldCheck,
  ArrowLeft,
  X,
} from 'lucide-react';

interface CartPageProps {
  onNavigate: (page: string) => void;
}

export const CartPage: React.FC<CartPageProps> = ({ onNavigate }) => {
  const {
    items,
    totalItems,
    subtotal,
    deliveryCharge,
    discount,
    discountAmount,
    totalAmount,
    discountCodeInput,
    setDiscountCodeInput,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyDiscount,
    removeDiscount,
  } = useCart();

  const [couponMsg, setCouponMsg] = useState<{ success: boolean; message: string } | null>(null);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await applyDiscount(discountCodeInput);
    setCouponMsg(res);
  };

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-20 h-20 rounded-full bg-[#FCE4EC] text-[#E91E63] flex items-center justify-center mx-auto">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-black text-[#29252A] font-heading">
          Your Shopping Cart is Empty
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 max-w-sm mx-auto">
          Looks like you haven't added any electronic devices yet. Explore our LED TVs, vintage radios, and surround sound systems!
        </p>
        <button
          onClick={() => onNavigate('shop')}
          className="mt-4 py-3 px-6 rounded-xl font-bold text-xs sm:text-sm text-white bg-[#E91E63] hover:bg-[#d81557] active:scale-95 transition-all shadow-md inline-flex items-center gap-2"
        >
          <span>Explore Electronics Shop</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center justify-between pb-4 border-b border-gray-100">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#29252A] font-heading">
            Shopping Cart ({totalItems} {totalItems === 1 ? 'item' : 'items'})
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Review your electronic devices before proceeding to Paystack secure checkout
          </p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs text-red-600 hover:underline flex items-center gap-1 font-semibold"
        >
          <Trash2 className="w-3.5 h-3.5" /> Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Cart Items List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white rounded-3xl border border-[#F8BBD0]/60 p-4 sm:p-6 shadow-xs divide-y divide-gray-100">
            {items.map((item) => (
              <div key={item.productId} className="py-4 first:pt-0 last:pb-0 flex gap-4 items-center">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 rounded-2xl object-cover bg-gray-50 shrink-0 border border-gray-100"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <h3 className="font-bold text-sm text-[#29252A] truncate">{item.name}</h3>
                  <div className="text-xs text-gray-500">Unit Price: ${item.price.toFixed(2)}</div>
                  <div className="flex items-center gap-3 pt-1">
                    {/* Stepper */}
                    <div className="flex items-center border border-gray-200 rounded-lg bg-gray-50 text-xs">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="px-2.5 py-1 text-gray-600 hover:bg-[#FCE4EC] rounded-l-lg"
                      >
                        -
                      </button>
                      <span className="px-3 py-1 font-bold text-[#29252A]">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="px-2.5 py-1 text-gray-600 hover:bg-[#FCE4EC] rounded-r-lg"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId)}
                      className="text-xs text-red-500 hover:text-red-700 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-base font-black text-[#29252A] block">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => onNavigate('shop')}
            className="text-xs font-bold text-[#E91E63] hover:underline flex items-center gap-1.5 pt-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Continue Shopping
          </button>
        </div>

        {/* Right: Order Summary & Coupon */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-3xl border border-[#F8BBD0] p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-base text-[#29252A] pb-3 border-b border-gray-100 font-heading">
              Order Summary
            </h3>

            {/* Calculations */}
            <div className="space-y-2.5 text-xs text-gray-600">
              <div className="flex justify-between">
                <span>Subtotal ({totalItems} items):</span>
                <span className="font-semibold text-gray-900">${subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between">
                <span>Nationwide Shipping:</span>
                <span className="font-semibold text-gray-900">
                  {deliveryCharge === 0 ? (
                    <span className="text-green-600 font-bold">FREE (Over $300)</span>
                  ) : (
                    `$${deliveryCharge.toFixed(2)}`
                  )}
                </span>
              </div>

              {discount && (
                <div className="flex justify-between text-green-700 bg-green-50 p-2 rounded-xl border border-green-200">
                  <span className="flex items-center gap-1 font-bold">
                    <Tag className="w-3 h-3" /> Coupon ({discount.code}):
                  </span>
                  <span className="font-bold">-${discountAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="pt-3 border-t border-gray-100 flex justify-between text-base font-black text-[#29252A]">
                <span>Total Amount:</span>
                <span className="text-xl text-[#E91E63]">${totalAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* Coupon Code Input */}
            <div className="pt-2">
              {discount ? (
                <div className="flex items-center justify-between text-xs bg-[#FFF8FA] p-2.5 rounded-xl border border-[#F8BBD0]">
                  <span className="font-bold text-[#E91E63]">Applied: {discount.code}</span>
                  <button
                    onClick={removeDiscount}
                    className="text-gray-400 hover:text-red-500"
                    title="Remove coupon"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Coupon: WELCOME10"
                      value={discountCodeInput}
                      onChange={(e) => setDiscountCodeInput(e.target.value)}
                      className="flex-1 text-xs py-2 px-3 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-1 focus:ring-[#E91E63] uppercase font-mono font-semibold"
                    />
                    <button
                      type="submit"
                      className="py-2 px-3.5 bg-[#29252A] text-white rounded-xl text-xs font-bold hover:bg-black transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                  {couponMsg && (
                    <p className={`text-[11px] ${couponMsg.success ? 'text-green-600 font-bold' : 'text-red-500'}`}>
                      {couponMsg.message}
                    </p>
                  )}
                </form>
              )}
            </div>

            {/* Checkout Action Button */}
            <button
              onClick={() => onNavigate('checkout')}
              className="w-full py-3.5 px-4 rounded-xl font-bold text-sm text-white bg-[#E91E63] hover:bg-[#d81557] active:scale-[0.98] transition-all shadow-md shadow-[#E91E63]/25 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="pt-3 border-t border-gray-100 space-y-1.5 text-[11px] text-gray-500">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#E91E63]" />
                <span>Paystack 256-Bit SSL Encrypted</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-3.5 h-3.5 text-[#E91E63]" />
                <span>Insured Doorstep Electronics Delivery</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
