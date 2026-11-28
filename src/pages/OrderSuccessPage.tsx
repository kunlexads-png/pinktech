import React from 'react';
import { Order } from '../types.js';
import { CheckCircle2, Package, ArrowRight, Printer, MapPin, Truck, ShieldCheck } from 'lucide-react';

interface OrderSuccessPageProps {
  order: Order;
  onNavigate: (page: string, params?: any) => void;
}

export const OrderSuccessPage: React.FC<OrderSuccessPageProps> = ({ order, onNavigate }) => {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8 animate-fade-in">
      {/* Top Success Card */}
      <div className="bg-white rounded-3xl border border-[#F8BBD0] p-8 text-center shadow-lg relative overflow-hidden">
        <div className="w-20 h-20 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto mb-4 shadow-inner">
          <CheckCircle2 className="w-12 h-12" />
        </div>

        <span className="inline-block text-xs font-bold uppercase tracking-wider text-green-700 bg-green-50 px-3 py-1 rounded-full mb-2">
          Payment Confirmed via Paystack
        </span>

        <h1 className="text-3xl font-black text-[#29252A] font-heading mb-2">
          Thank You For Your Order!
        </h1>

        <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
          Your electronic devices have been reserved. We have dispatched a confirmation email to <strong>{order.customerEmail}</strong>.
        </p>

        <div className="mt-6 p-4 rounded-2xl bg-[#FFF8FA] border border-[#F8BBD0] inline-block text-left">
          <span className="text-[11px] text-gray-500 uppercase font-bold block">Order Reference Number</span>
          <span className="text-xl font-mono font-black text-[#E91E63]">{order.orderNumber}</span>
        </div>
      </div>

      {/* Order Details & Summary Card */}
      <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <h3 className="font-bold text-base text-[#29252A] flex items-center gap-2">
            <Package className="w-5 h-5 text-[#E91E63]" /> Order Details
          </h3>
          <button
            onClick={() => window.print()}
            className="text-xs font-semibold text-gray-600 hover:text-[#E91E63] flex items-center gap-1.5 py-1 px-3 border border-gray-200 rounded-lg hover:border-[#E91E63] transition-colors"
          >
            <Printer className="w-3.5 h-3.5" /> Print Invoice
          </button>
        </div>

        {/* Items List */}
        <div className="divide-y divide-gray-100">
          {order.items.map((item, idx) => (
            <div key={idx} className="py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-12 h-12 rounded-xl object-cover bg-gray-50 border shrink-0"
                />
                <div>
                  <h4 className="font-bold text-xs sm:text-sm text-[#29252A]">{item.name}</h4>
                  <span className="text-[11px] text-gray-500">Qty: {item.quantity} × ${item.price.toFixed(2)}</span>
                </div>
              </div>
              <span className="font-bold text-sm text-[#29252A]">
                ${(item.price * item.quantity).toFixed(2)}
              </span>
            </div>
          ))}
        </div>

        {/* Financial Breakdown */}
        <div className="pt-4 border-t border-gray-100 space-y-2 text-xs text-gray-600">
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span className="font-bold text-gray-800">${order.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Nationwide Courier:</span>
            <span className="font-bold text-gray-800">
              {order.deliveryCharge === 0 ? 'FREE' : `$${order.deliveryCharge.toFixed(2)}`}
            </span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-green-700 font-bold">
              <span>Discount Savings:</span>
              <span>-${order.discountAmount.toFixed(2)}</span>
            </div>
          )}
          <div className="pt-2 border-t border-gray-100 flex justify-between text-base font-black text-[#29252A]">
            <span>Total Paid:</span>
            <span className="text-xl text-[#E91E63]">${order.totalAmount.toFixed(2)}</span>
          </div>
        </div>

        {/* Delivery Address & Tracking info */}
        <div className="pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 bg-[#FFF8FA] rounded-2xl border border-[#FCE4EC]">
            <span className="font-bold text-gray-700 block mb-1 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#E91E63]" /> Delivery Address:
            </span>
            <p className="text-gray-600 leading-relaxed">
              {order.customerName}<br />
              {order.deliveryAddress}<br />
              {order.city}, {order.state} {order.postalCode || ''}<br />
              Tel: {order.customerPhone}
            </p>
          </div>

          <div className="p-4 bg-[#FFF8FA] rounded-2xl border border-[#FCE4EC]">
            <span className="font-bold text-gray-700 block mb-1 flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-[#E91E63]" /> Delivery Status:
            </span>
            <span className="inline-block font-bold text-xs uppercase px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 mb-2">
              Processing & Inspection
            </span>
            <p className="text-[11px] text-gray-500">
              Estimated delivery: 2 - 4 business days. Track progress in your Customer Dashboard anytime.
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <button
          onClick={() => onNavigate('dashboard')}
          className="w-full sm:w-auto py-3.5 px-6 rounded-2xl font-bold text-xs sm:text-sm text-white bg-[#E91E63] hover:bg-[#d81557] active:scale-95 transition-all shadow-md flex items-center justify-center gap-2"
        >
          <span>Track Order in Dashboard</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          onClick={() => onNavigate('shop')}
          className="w-full sm:w-auto py-3.5 px-6 rounded-2xl font-bold text-xs sm:text-sm text-[#29252A] bg-white hover:bg-gray-50 border border-gray-200 transition-all flex items-center justify-center"
        >
          <span>Continue Shopping</span>
        </button>
      </div>
    </div>
  );
};
