import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ShoppingBag, AlertCircle, Calendar } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getMyOrders } from '../api';

export default function Orders() {
  const { token, user, signOut } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    getMyOrders(token)
      .then((list) => {
        if (active) setOrders(list);
      })
      .catch((err) => {
        if (!active) return;
        if (err && err.status === 401) {
          signOut();
          return;
        }
        setError(err.message || 'Unable to load your orders.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, signOut]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1A1817]">Your Orders</h1>
          <p className="text-xs text-[#6E675F] mt-1">
            Signed in as <span className="font-semibold text-[#1A1817]">{user?.name || user?.phoneNumber}</span>
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A1817] hover:bg-[#2D2A26] text-white text-xs font-bold shadow-sm self-start sm:self-auto"
        >
          <ShoppingBag className="w-3.5 h-3.5 text-[#C59B27]" aria-hidden="true" />
          Continue Shopping
        </Link>
      </div>

      {loading ? (
        <div role="status" aria-live="polite" className="bg-white rounded-3xl border border-[#E8E2D5] p-10 text-center text-sm text-[#6E675F]">
          Loading your order history...
        </div>
      ) : error ? (
        <div role="alert" className="bg-[#FFF8F6] border border-[#F5C2B8] rounded-2xl p-5 text-xs text-[#B85C38] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E8E2D5] p-12 text-center">
          <Package className="w-10 h-10 text-[#6E675F] mx-auto mb-3" aria-hidden="true" />
          <h2 className="font-serif text-xl font-bold text-[#1A1817]">No orders yet</h2>
          <p className="text-xs text-[#6E675F] mt-1 mb-5">Try on a garment and complete checkout to see your orders here.</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A1817] text-white text-xs font-bold"
          >
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article key={order.orderId} className="bg-white rounded-3xl border border-[#E8E2D5] p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E8E2D5]">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E5228]">Order ID</span>
                  <h2 className="font-mono text-base font-bold text-[#1A1817]">{order.orderId}</h2>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#6E675F]">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    Est. {order.deliveryEstimate}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#F4F9F4] text-[#2E6B2E] border border-[#C2E0C2] font-bold">
                    {order.status}
                  </span>
                </div>
              </div>

              <div className="py-4 space-y-2">
                {(order.items || []).map((item, idx) => (
                  <div key={`${order.orderId}-${idx}`} className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1A1817]">
                      {item.name} (Size {item.size}) × {item.quantity}
                    </span>
                    <span className="font-bold text-[#1A1817]">₹{Number(item.price * item.quantity).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#E8E2D5] flex items-center justify-between text-xs">
                <span className="text-[#6E675F]">
                  Paid via {order.paymentDetails?.method || 'UPI'} (incl. 18% GST)
                </span>
                <span className="font-serif text-lg font-bold text-[#6E5228]">
                  ₹{Number(order.invoice?.grandTotal || 0).toLocaleString('en-IN')}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
