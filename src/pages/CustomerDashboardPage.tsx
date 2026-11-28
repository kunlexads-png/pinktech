import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { Order } from '../types.js';
import {
  Package,
  User as UserIcon,
  Clock,
  CheckCircle,
  Truck,
  RotateCcw,
  LogOut,
  ChevronRight,
  ExternalLink,
  ShoppingBag,
  MapPin,
  Calendar,
} from 'lucide-react';

interface CustomerDashboardPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const CustomerDashboardPage: React.FC<CustomerDashboardPageProps> = ({ onNavigate }) => {
  const { user, token, logout } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch('/api/orders', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.success && data.orders) {
          setOrders(data.orders);
        }
      } catch (err) {
        console.warn('Orders fetch notice:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [token]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header Profile Banner */}
      <div className="bg-gradient-to-r from-[#FCE4EC] via-[#FFF8FA] to-[#F8BBD0] p-6 sm:p-8 rounded-3xl border border-[#F8BBD0] flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white border-2 border-[#F8BBD0] flex items-center justify-center text-[#E91E63] font-black text-2xl shadow-md">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'C'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-[#29252A] font-heading">{user?.name}</h1>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-[#E91E63] text-white">
                Customer
              </span>
            </div>
            <p className="text-xs text-gray-600 mt-0.5">{user?.email} • {user?.phone}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('shop')}
            className="py-2.5 px-4 rounded-xl font-bold text-xs bg-white text-[#29252A] border border-[#F8BBD0] hover:bg-gray-50 transition-colors flex items-center gap-1.5"
          >
            <ShoppingBag className="w-4 h-4 text-[#E91E63]" /> Browse Catalog
          </button>
          <button
            onClick={() => {
              logout();
              onNavigate('home');
            }}
            className="py-2.5 px-4 rounded-xl font-bold text-xs bg-red-50 text-red-600 hover:bg-red-100 transition-colors flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      {/* Main Content: Orders History & Live Tracking */}
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-black text-[#29252A] font-heading flex items-center gap-2">
              <Package className="w-5 h-5 text-[#E91E63]" /> My Orders & Tracking
            </h2>
            <p className="text-xs text-gray-500">Live order status and transaction records</p>
          </div>
          <span className="text-xs font-bold text-gray-500">{orders.length} total orders</span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-gray-400">Loading your orders...</div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-xs space-y-3">
            <Package className="w-12 h-12 text-gray-300 mx-auto" />
            <h3 className="font-bold text-base text-[#29252A]">No orders placed yet</h3>
            <p className="text-xs text-gray-500 max-w-sm mx-auto">
              You haven't purchased any electronic devices yet. Explore our LED TVs and soundbars to get started!
            </p>
            <button
              onClick={() => onNavigate('shop')}
              className="mt-2 py-2.5 px-5 bg-[#E91E63] text-white rounded-xl text-xs font-bold hover:bg-[#d81557]"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((ord) => {
              const statusStep =
                ord.orderStatus === 'delivered'
                  ? 4
                  : ord.orderStatus === 'shipped'
                  ? 3
                  : ord.orderStatus === 'processing'
                  ? 2
                  : 1;

              return (
                <div
                  key={ord.id}
                  className="bg-white rounded-3xl border border-[#F8BBD0]/60 p-6 shadow-xs space-y-4 hover:border-[#E91E63] transition-colors"
                >
                  {/* Top order summary row */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-sm text-[#E91E63]">
                          {ord.orderNumber}
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                            ord.orderStatus === 'delivered'
                              ? 'bg-green-100 text-green-700'
                              : ord.orderStatus === 'shipped'
                              ? 'bg-purple-100 text-purple-700'
                              : ord.orderStatus === 'processing'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {ord.orderStatus}
                        </span>
                        <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                          Paystack: {ord.paymentStatus}
                        </span>
                      </div>
                      <span className="text-xs text-gray-400 mt-0.5 block">
                        Placed on {new Date(ord.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="text-left sm:text-right">
                      <span className="text-lg font-black text-[#29252A] block">
                        ${ord.totalAmount.toFixed(2)}
                      </span>
                      <span className="text-xs text-gray-500">
                        {ord.items.length} {ord.items.length === 1 ? 'item' : 'items'}
                      </span>
                    </div>
                  </div>

                  {/* Visual Tracking Stepper */}
                  <div className="py-2">
                    <span className="text-[11px] font-bold text-gray-700 uppercase mb-2 block">
                      Live Delivery Progress:
                    </span>
                    <div className="grid grid-cols-4 gap-2 text-center text-xs">
                      <div className="space-y-1">
                        <div
                          className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center font-bold text-xs ${
                            statusStep >= 1 ? 'bg-[#E91E63] text-white shadow-xs' : 'bg-gray-100 text-gray-400'
                          }`}
                        >
                          1
                        </div>
                        <span className="text-[10px] font-semibold text-gray-700 block">Pending</span>
                      </div>

                      <div className="space-y-1">
                        <div
                          className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center font-bold text-xs ${
                            statusStep >= 2 ? 'bg-[#E91E63] text-white shadow-xs' : 'bg-gray-100 text-gray-400'
                          }`}
                        >
                          2
                        </div>
                        <span className="text-[10px] font-semibold text-gray-700 block">Processing</span>
                      </div>

                      <div className="space-y-1">
                        <div
                          className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center font-bold text-xs ${
                            statusStep >= 3 ? 'bg-[#E91E63] text-white shadow-xs' : 'bg-gray-100 text-gray-400'
                          }`}
                        >
                          3
                        </div>
                        <span className="text-[10px] font-semibold text-gray-700 block">Dispatched</span>
                      </div>

                      <div className="space-y-1">
                        <div
                          className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center font-bold text-xs ${
                            statusStep >= 4 ? 'bg-green-600 text-white shadow-xs' : 'bg-gray-100 text-gray-400'
                          }`}
                        >
                          4
                        </div>
                        <span className="text-[10px] font-semibold text-gray-700 block">Delivered</span>
                      </div>
                    </div>
                  </div>

                  {/* Items mini thumbnails preview */}
                  <div className="pt-2 flex items-center justify-between">
                    <div className="flex gap-2 overflow-x-auto">
                      {ord.items.map((i, idx) => (
                        <img
                          key={idx}
                          src={i.image}
                          alt={i.name}
                          title={i.name}
                          className="w-10 h-10 rounded-lg object-cover bg-gray-50 border shrink-0"
                        />
                      ))}
                    </div>

                    <button
                      onClick={() => setSelectedOrder(ord)}
                      className="text-xs font-bold text-[#E91E63] hover:underline flex items-center gap-1"
                    >
                      <span>View Invoice</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div>
                <h3 className="font-bold text-base text-[#29252A]">Invoice & Details</h3>
                <span className="text-xs font-mono text-[#E91E63]">{selectedOrder.orderNumber}</span>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-gray-400 hover:text-gray-600 text-xs font-bold"
              >
                Close ✕
              </button>
            </div>

            <div className="space-y-2 text-xs divide-y divide-gray-100">
              {selectedOrder.items.map((i, idx) => (
                <div key={idx} className="pt-2 flex justify-between items-center">
                  <div>
                    <span className="font-bold text-gray-800">{i.name}</span>
                    <span className="text-gray-500 block">Qty: {i.quantity} × ${i.price.toFixed(2)}</span>
                  </div>
                  <span className="font-bold">${(i.quantity * i.price).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-gray-100 space-y-1.5 text-xs text-gray-600">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>${selectedOrder.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Courier Shipping:</span>
                <span>${selectedOrder.deliveryCharge.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm text-[#29252A] pt-1 border-t">
                <span>Total Paid:</span>
                <span className="text-[#E91E63]">${selectedOrder.totalAmount.toFixed(2)}</span>
              </div>
            </div>

            <div className="p-3 bg-[#FFF8FA] rounded-xl text-xs space-y-1 text-gray-600">
              <span className="font-bold block text-gray-800">Delivering To:</span>
              <p>{selectedOrder.deliveryAddress}, {selectedOrder.city}, {selectedOrder.state}</p>
              <p>Recipient: {selectedOrder.customerName} ({selectedOrder.customerPhone})</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
