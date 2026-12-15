// FILE: frontend/src/pages/Checkout.jsx
import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Trash2, ShieldCheck, CreditCard, QrCode, CheckCircle2, Truck, AlertCircle } from 'lucide-react';
import ProgressStepper from '../components/ProgressStepper';
import { useTryOn } from '../context/TryOnContext';
import { useAuth } from '../context/AuthContext';
import { processCheckout } from '../api';

export default function Checkout() {
  const navigate = useNavigate();
  const { cart, removeFromCart, clearCart, setActiveStep } = useTryOn();
  const { token, user, signOut } = useAuth();

  const [customer, setCustomer] = useState({
    fullName: user?.name || 'Yash Chaudhari',
    phone: user?.phoneNumber ? `+91 ${user.phoneNumber}` : '+91 98765 43210',
    address: '102 Tech Park View, Koramangala',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560034'
  });

  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [upiId, setUpiId] = useState('yash@okicici');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [orderConfirmation, setOrderConfirmation] = useState(null);
  const confirmButtonRef = useRef(null);

  useEffect(() => {
    setActiveStep(5);
  }, [setActiveStep]);

  useEffect(() => {
    if (!orderConfirmation) return undefined;
    const focusTimer = setTimeout(() => confirmButtonRef.current?.focus(), 50);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOrderConfirmation(null);
        navigate('/orders');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [orderConfirmation, navigate]);

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const gstRate = 0.18;
  const gstAmount = Math.round(subtotal * gstRate);
  const cgst = Math.round(gstAmount / 2);
  const sgst = Math.round(gstAmount / 2);
  const shippingCharge = subtotal >= 1999 || subtotal === 0 ? 0 : 99;
  const grandTotal = subtotal + gstAmount + shippingCharge;

  const handleInputChange = (e) => {
    setCustomer({ ...customer, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setCheckoutError('');
    try {
      setIsSubmitting(true);
      const orderPayload = {
        items: cart,
        customer,
        paymentMethod,
        upiId: paymentMethod === 'UPI' ? upiId : null
      };

      const response = await processCheckout(orderPayload, token);
      if (response.success) {
        setOrderConfirmation(response);
        clearCart();
      } else {
        throw new Error(response.message || 'Checkout failed');
      }
    } catch (err) {
      if (err && err.status === 401) {
        signOut();
        navigate('/login', { replace: true, state: { from: { pathname: '/checkout' } } });
        return;
      }
      setCheckoutError(err.message || 'Failed to place order. Please review your details and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6"
    >
      <ProgressStepper activeStep={5} />

      <div className="mb-8">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1A1817] tracking-tight">
          Checkout &amp; Order Summary
        </h1>
        <p className="text-[#6E675F] text-sm mt-1">
          Review your 3D fitted garments, delivery address, and invoice details.
        </p>
      </div>

      {checkoutError && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-2xl bg-[#FFF8F6] border border-[#F5C2B8] text-xs text-[#B85C38] font-medium flex items-center gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{checkoutError}</span>
        </div>
      )}

      {/* Main Grid: Shipping + Payment Left, Order Summary Right */}
      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Form Controls (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Shipping Address Form */}
          <div className="bg-white rounded-3xl border border-[#E8E2D5] p-6 shadow-[0_10px_40px_rgba(0,0,0,0.03)]">
            <h2 className="font-serif text-xl font-bold text-[#1A1817] mb-4 flex items-center gap-2">
              <Truck className="w-5 h-5 text-[#6E5228]" aria-hidden="true" />
              1. Delivery Address (India)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <label
                  htmlFor="checkout-fullName"
                  className="block text-[11px] font-extrabold text-[#6E5228] uppercase tracking-wider mb-1"
                >
                  Full Name
                </label>
                <input
                  id="checkout-fullName"
                  type="text"
                  name="fullName"
                  value={customer.fullName}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-4 py-2.5 text-[#1A1817] focus:border-[#1A1817] focus:bg-white shadow-inner"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-[11px] font-extrabold text-[#6E5228] uppercase tracking-wider mb-1"
                >
                  Mobile Number (+91)
                </label>
                <input
                  id="checkout-phone"
                  type="text"
                  name="phone"
                  value={customer.phone}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-4 py-2.5 text-[#1A1817] focus:border-[#1A1817] focus:bg-white shadow-inner"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="checkout-address"
                  className="block text-[11px] font-extrabold text-[#6E5228] uppercase tracking-wider mb-1"
                >
                  Street Address / House No.
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  name="address"
                  value={customer.address}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-4 py-2.5 text-[#1A1817] focus:border-[#1A1817] focus:bg-white shadow-inner"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-city"
                  className="block text-[11px] font-extrabold text-[#6E5228] uppercase tracking-wider mb-1"
                >
                  City
                </label>
                <input
                  id="checkout-city"
                  type="text"
                  name="city"
                  value={customer.city}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-4 py-2.5 text-[#1A1817] focus:border-[#1A1817] focus:bg-white shadow-inner"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-pincode"
                  className="block text-[11px] font-extrabold text-[#6E5228] uppercase tracking-wider mb-1"
                >
                  Pincode
                </label>
                <input
                  id="checkout-pincode"
                  type="text"
                  name="pincode"
                  value={customer.pincode}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-4 py-2.5 text-[#1A1817] focus:border-[#1A1817] focus:bg-white shadow-inner"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="bg-white rounded-3xl border border-[#E8E2D5] p-6 shadow-[0_10px_40px_rgba(0,0,0,0.03)]">
            <h2 className="font-serif text-xl font-bold text-[#1A1817] mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#6E5228]" aria-hidden="true" />
              2. Payment Options (INR ₹)
            </h2>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <button
                type="button"
                aria-pressed={paymentMethod === 'UPI'}
                onClick={() => setPaymentMethod('UPI')}
                className={`p-4 rounded-2xl border flex items-center gap-3 transition-all ${
                  paymentMethod === 'UPI'
                    ? 'bg-[#FAF7F2] border-[#8C6D3F] text-[#1A1817] ring-1 ring-[#8C6D3F] shadow-sm'
                    : 'bg-white border-[#E8E2D5] text-[#6E675F] hover:text-[#1A1817]'
                }`}
              >
                <QrCode className="w-6 h-6 text-[#6E5228]" aria-hidden="true" />
                <div className="text-left">
                  <span className="block text-xs font-bold uppercase tracking-wider text-[#1A1817]">UPI / QR</span>
                  <span className="block text-[11px] text-[#6E675F]">GPay, PhonePe, Paytm</span>
                </div>
              </button>

              <button
                type="button"
                aria-pressed={paymentMethod === 'CARD'}
                onClick={() => setPaymentMethod('CARD')}
                className={`p-4 rounded-2xl border flex items-center gap-3 transition-all ${
                  paymentMethod === 'CARD'
                    ? 'bg-[#FAF7F2] border-[#8C6D3F] text-[#1A1817] ring-1 ring-[#8C6D3F] shadow-sm'
                    : 'bg-white border-[#E8E2D5] text-[#6E675F] hover:text-[#1A1817]'
                }`}
              >
                <CreditCard className="w-6 h-6 text-[#6E5228]" aria-hidden="true" />
                <div className="text-left">
                  <span className="block text-xs font-bold uppercase tracking-wider text-[#1A1817]">Card</span>
                  <span className="block text-[11px] text-[#6E675F]">Credit / Debit Card</span>
                </div>
              </button>
            </div>

            {paymentMethod === 'UPI' && (
              <div className="bg-[#FAF8F5] p-4 rounded-2xl border border-[#E8E2D5]">
                <label
                  htmlFor="checkout-upi"
                  className="block text-[11px] font-extrabold text-[#6E5228] uppercase tracking-wider mb-1"
                >
                  Enter UPI VPA ID
                </label>
                <div className="flex gap-2">
                  <input
                    id="checkout-upi"
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="mobileNumber@upi"
                    className="flex-1 bg-white border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#1A1817] focus:border-[#1A1817]"
                  />
                  <span className="flex items-center text-xs text-[#2E6B2E] bg-[#F4F9F4] px-3 py-2 rounded-xl border border-[#C2E0C2] font-bold">
                    Verified
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Order Items & GST Summary (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl border border-[#E8E2D5] p-6 shadow-[0_10px_40px_rgba(0,0,0,0.03)]">
            <h2 className="font-serif text-xl font-bold text-[#1A1817] mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#6E5228]" aria-hidden="true" /> Order Items
              </span>
              <span className="text-xs bg-[#FAF7F2] text-[#1A1817] px-3 py-1 rounded-full font-bold border border-[#E8E2D5]">
                {cart.length} Item(s)
              </span>
            </h2>

            {cart.length === 0 ? (
              <div className="text-center py-8 text-[#6E675F] text-xs">
                Your shopping bag is empty.
              </div>
            ) : (
              <div className="space-y-3 mb-6 max-h-60 overflow-y-auto pr-1">
                {cart.map((item, idx) => (
                  <div
                    key={`${item.id}-${item.selectedSize}-${idx}`}
                    className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D5] shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-12 h-14 object-cover rounded-xl border border-[#E8E2D5] bg-white"
                      />
                      <div>
                        <h3 className="text-xs font-bold text-[#1A1817] line-clamp-1">{item.name}</h3>
                        <span className="text-[11px] text-[#6E5228] font-semibold">Size: {item.selectedSize}</span>
                        <p className="text-xs font-bold text-[#1A1817]">₹{item.price.toLocaleString('en-IN')}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id, item.selectedSize)}
                      aria-label={`Remove ${item.name} from bag`}
                      className="text-[#6E675F] hover:text-[#B85C38] p-2 rounded-full transition-colors"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Tax & Financial Breakdown */}
            <div className="space-y-2.5 pt-4 border-t border-[#E8E2D5] text-xs">
              <div className="flex justify-between text-[#6E675F]">
                <span>Items Subtotal:</span>
                <span className="text-[#1A1817] font-semibold">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-[#6E675F]">
                <span>CGST (9%):</span>
                <span className="text-[#1A1817]">₹{cgst.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-[#6E675F]">
                <span>SGST (9%):</span>
                <span className="text-[#1A1817]">₹{sgst.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-[#6E675F]">
                <span>Total 18% GST:</span>
                <span className="text-[#6E5228] font-semibold">₹{gstAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-[#6E675F]">
                <span>Express Shipping:</span>
                <span className={shippingCharge === 0 ? 'text-[#2E6B2E] font-bold' : 'text-[#1A1817]'}>
                  {shippingCharge === 0 ? 'FREE' : `₹${shippingCharge}`}
                </span>
              </div>

              <div className="flex justify-between text-base font-bold text-[#1A1817] pt-3 border-t border-[#E8E2D5]">
                <span>Grand Total:</span>
                <span className="text-[#6E5228] font-serif font-extrabold text-lg">
                  ₹{grandTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={cart.length === 0 || isSubmitting}
              className={`w-full mt-6 py-4 px-6 rounded-full font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                cart.length > 0 && !isSubmitting
                  ? 'bg-[#1A1817] hover:bg-[#2D2A26] text-white shadow-md active:scale-[0.98]'
                  : 'bg-[#E8E2D5] text-[#6E675F] cursor-not-allowed'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-[#C59B27]" aria-hidden="true" />
              {isSubmitting ? 'Processing Order...' : `Pay ₹${grandTotal.toLocaleString('en-IN')} & Place Order`}
            </button>
          </div>
        </div>
      </form>

      {/* Order Confirmation Modal Overlay */}
      <AnimatePresence>
        {orderConfirmation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#1A1817]/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="order-confirmed-heading"
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white p-8 rounded-3xl border border-[#E8E2D5] max-w-md w-full text-center relative overflow-hidden shadow-2xl space-y-4"
            >
              <div
                aria-hidden="true"
                className="w-14 h-14 rounded-2xl bg-[#F4F9F4] text-[#2E6B2E] flex items-center justify-center mx-auto border border-[#C2E0C2]"
              >
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <span className="inline-block text-[10px] font-extrabold uppercase tracking-widest text-[#2E6B2E] bg-[#F4F9F4] px-3 py-1 rounded-full border border-[#C2E0C2]">
                Payment Successful
              </span>

              <h2 id="order-confirmed-heading" className="font-serif text-3xl font-bold text-[#1A1817]">
                Order Confirmed!
              </h2>
              <p className="text-xs text-[#6E675F]">
                Order ID:{' '}
                <span className="text-[#6E5228] font-mono font-bold">{orderConfirmation.orderId}</span>
              </p>

              <div className="bg-[#FAF8F5] p-4 rounded-2xl border border-[#E8E2D5] text-xs space-y-2 text-left shadow-inner">
                <div className="flex justify-between text-[#6E675F]">
                  <span>Paid Amount:</span>
                  <span className="text-[#1A1817] font-bold">
                    ₹{Number(orderConfirmation.invoice?.grandTotal ?? grandTotal).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-[#6E675F]">
                  <span>Payment Gateway:</span>
                  <span className="text-[#1A1817]">
                    {orderConfirmation.paymentDetails?.method || 'UPI'} / Express Checkout
                  </span>
                </div>
                <div className="flex justify-between text-[#6E675F]">
                  <span>Est. Delivery:</span>
                  <span className="text-[#2E6B2E] font-bold">{orderConfirmation.deliveryEstimate}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  ref={confirmButtonRef}
                  type="button"
                  onClick={() => {
                    setOrderConfirmation(null);
                    navigate('/orders');
                  }}
                  className="w-full py-3.5 px-6 rounded-full bg-[#1A1817] hover:bg-[#2D2A26] text-white font-bold text-xs uppercase tracking-wider shadow-md"
                >
                  View My Orders
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOrderConfirmation(null);
                    navigate('/');
                  }}
                  className="w-full py-3 px-6 rounded-full bg-[#FAF7F2] hover:bg-[#F4EFE6] text-[#1A1817] border border-[#E8E2D5] font-bold text-xs uppercase tracking-wider"
                >
                  Return to Garment Catalog
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
