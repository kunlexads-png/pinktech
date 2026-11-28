import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { Lock, CreditCard, Building2, CheckCircle2, ShieldCheck, X, Loader2, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Order } from '../../types.js';

interface PaystackPaymentModalProps {
  order: Order;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (verifiedOrder: Order) => void;
}

export const PaystackPaymentModal: React.FC<PaystackPaymentModalProps> = ({
  order,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { token } = useAuth();
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'bank' | 'ussd'>('card');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [cardNumber, setCardNumber] = useState('4084 0840 0840 0840');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('084');

  if (!isOpen) return null;

  const handleProcessPayment = async () => {
    setLoading(true);
    setError(null);

    try {
      // Step 1: Initialize transaction with backend
      const initRes = await fetch('/api/payments/initialize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ orderId: order.id }),
      });
      const initData = await initRes.json();
      if (!initRes.ok || !initData.success) {
        throw new Error(initData.message || 'Payment initialization failed');
      }

      const reference = initData.data.reference;

      // Small delay to simulate secure gateway authorization handshake
      await new Promise((resolve) => setTimeout(resolve, 1400));

      // Step 2: Verify payment with backend
      const verifyRes = await fetch(`/api/payments/verify/${reference}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const verifyData = await verifyRes.json();

      if (!verifyRes.ok || !verifyData.success) {
        throw new Error(verifyData.message || 'Payment verification failed at server.');
      }

      // Success!
      setIsSuccess(true);
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#E91E63', '#F8BBD0', '#FCE4EC', '#29252A'],
      });

      setTimeout(() => {
        onSuccess(verifyData.order || order);
      }, 1800);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div 
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-200 overflow-hidden animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Paystack Top Branding Bar */}
        <div className="bg-[#0BA4DB] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center font-black tracking-tight text-white text-base">
              P
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold tracking-tight text-lg">Paystack</span>
                <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                  Secured
                </span>
              </div>
              <p className="text-xs text-white/80">Paying PinkTech Electronics (KTech)</p>
            </div>
          </div>
          {!isSuccess && !loading && (
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-6">
          {isSuccess ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-black text-[#29252A] font-heading">
                Payment Successful!
              </h3>
              <p className="text-sm text-gray-600 max-w-xs mx-auto">
                Thank you! Your transaction has been verified. Order <strong>{order.orderNumber}</strong> is confirmed.
              </p>
              <div className="text-xs text-gray-400">Redirecting to order confirmation...</div>
            </div>
          ) : (
            <>
              {/* Order total header */}
              <div className="flex items-center justify-between p-4 bg-[#FFF8FA] rounded-2xl border border-[#F8BBD0] mb-5">
                <div>
                  <span className="text-xs text-gray-500 font-medium block">Total Payable</span>
                  <span className="text-2xl font-black text-[#29252A]">
                    ${order.totalAmount.toFixed(2)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-gray-500 font-medium block">Order Number</span>
                  <span className="text-xs font-mono font-bold text-[#E91E63]">
                    {order.orderNumber}
                  </span>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="flex rounded-xl bg-gray-100 p-1 mb-5">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                    paymentMethod === 'card'
                      ? 'bg-white text-[#29252A] shadow-xs'
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Card</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('bank')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                    paymentMethod === 'bank'
                      ? 'bg-white text-[#29252A] shadow-xs'
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Bank Transfer</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('ussd')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                    paymentMethod === 'ussd'
                      ? 'bg-white text-[#29252A] shadow-xs'
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  <span>USSD</span>
                </button>
              </div>

              {/* Error Alert */}
              {error && (
                <div className="p-3 mb-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Method Detail View */}
              {paymentMethod === 'card' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Card Number</label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full text-sm font-mono py-2.5 px-3 bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#0BA4DB]"
                      placeholder="0000 0000 0000 0000"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Valid Thru</label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full text-sm font-mono py-2.5 px-3 bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#0BA4DB]"
                        placeholder="MM/YY"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">CVV</label>
                      <input
                        type="password"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="w-full text-sm font-mono py-2.5 px-3 bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#0BA4DB]"
                        placeholder="123"
                      />
                    </div>
                  </div>
                  <div className="text-[11px] text-gray-500 bg-blue-50 p-2.5 rounded-xl border border-blue-100 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#0BA4DB] shrink-0" />
                    <span>Paystack sandbox test card provided. Click Pay to simulate full backend verification.</span>
                  </div>
                </div>
              )}

              {paymentMethod === 'bank' && (
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 text-xs space-y-2">
                  <p className="font-semibold text-gray-700">Transfer directly to Paystack Dedicated Virtual Account:</p>
                  <div className="p-3 bg-white rounded-xl border border-gray-200 font-mono space-y-1">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Bank:</span>
                      <span className="font-bold">Titan Trust / Wema Bank</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Account No:</span>
                      <span className="font-bold text-[#0BA4DB]">9928374821</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Beneficiary:</span>
                      <span className="font-bold">PinkTech Electronics / Paystack</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-gray-400">Account expires in 30 minutes. Automated instant settlement.</p>
                </div>
              )}

              {paymentMethod === 'ussd' && (
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 text-xs text-center space-y-3">
                  <p className="font-semibold text-gray-700">Dial the USSD shortcode on your registered mobile:</p>
                  <div className="text-lg font-mono font-bold text-[#0BA4DB] bg-white p-3 rounded-xl border border-gray-200">
                    *737*50*{Math.round(order.totalAmount)}*029#
                  </div>
                  <p className="text-[11px] text-gray-400">GTBank, Zenith (*966#), UBA (*919#), Access (*901#)</p>
                </div>
              )}

              {/* Action Button */}
              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleProcessPayment}
                  className="w-full py-3.5 px-4 rounded-xl font-bold text-white bg-[#0BA4DB] hover:bg-[#098bb9] active:scale-[0.98] transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Verifying with Paystack...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Pay ${order.totalAmount.toFixed(2)}</span>
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-400">
                  <Lock className="w-3 h-3" />
                  <span>256-Bit SSL End-to-End Encrypted via Paystack</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
