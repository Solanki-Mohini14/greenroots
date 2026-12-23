import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, CreditCard, Smartphone, Banknote, ShieldCheck, ArrowLeft, Lock } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api, formatINR } from '../services/api';
import { BotanicalImage } from '../components/BotanicalImage';

export function CheckoutPage() {
  const { items, subtotal, discount, shippingFee, total, coupon, clearCart } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [codEnabled, setCodEnabled] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  // Razorpay Test Gateway Modal State
  const [razorpayModal, setRazorpayModal] = useState(null);

  const [shipping, setShipping] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [upiId, setUpiId] = useState('');

  useEffect(() => {
    api
      .get('/settings')
      .then((res) => setCodEnabled(res.data.settings?.codEnabled ?? true))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      const def = user.addresses?.[0];
      setShipping((prev) => ({
        fullName: prev.fullName || def?.fullName || user.name || '',
        phone: prev.phone || def?.phone || user.phone || '',
        email: prev.email || def?.email || user.email || '',
        address: prev.address || def?.address || '',
        city: prev.city || def?.city || '',
        state: prev.state || def?.state || '',
        pincode: prev.pincode || def?.pincode || '',
      }));
    }
  }, [user]);

  const handleShippingSubmit = (e) => {
    e.preventDefault();
    if (!shipping.fullName || !shipping.phone || !shipping.email || !shipping.address || !shipping.city || !shipping.state || !shipping.pincode) {
      showToast('Please complete all shipping fields.', 'error');
      return;
    }
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    if (items.length === 0) return;
    if (paymentMethod === 'upi' && !upiId.includes('@')) {
      showToast('Please enter a valid UPI ID (e.g., name@upi).', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payloadItems = items.map((i) => ({ productId: i.productId, quantity: i.quantity }));

      if (paymentMethod === 'cod') {
        const { data } = await api.post('/orders', {
          items: payloadItems,
          couponCode: coupon?.code || '',
          shippingAddress: shipping,
          paymentMethod: 'cod',
        });
        setConfirmedOrder(data.order);
        await clearCart();
        setStep(3);
        showToast('Order placed successfully!', 'success');
      } else {
        const { data } = await api.post('/payments/razorpay/order', {
          items: payloadItems,
          couponCode: coupon?.code || '',
          shippingAddress: shipping,
          paymentMethod,
        });
        setRazorpayModal({
          orderId: data.razorpayOrderId,
          keyId: data.keyId,
          amount: data.amount,
        });
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not initiate order.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyTestPayment = async (outcome) => {
    if (!razorpayModal) return;
    setSubmitting(true);
    try {
      const sim = await api.post('/payments/razorpay/simulate-gateway', {
        razorpayOrderId: razorpayModal.orderId,
        outcome,
      });

      const verifyRes = await api.post('/payments/razorpay/verify', {
        razorpay_order_id: sim.data.razorpay_order_id,
        razorpay_payment_id: sim.data.razorpay_payment_id,
        razorpay_signature: sim.data.razorpay_signature,
      });

      setRazorpayModal(null);
      setConfirmedOrder(verifyRes.data.order);
      await clearCart();
      setStep(3);
      showToast('Payment verified and order confirmed!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Payment verification failed.', 'error');
      if (outcome === 'fail') setRazorpayModal(null);
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0 && step !== 3) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-semibold text-[#10291F]">Your cart is empty</h1>
        <p className="mt-2 text-sm text-[#292D29]/70">Add plants or seeds to proceed with checkout.</p>
        <Link
          to="/shop"
          className="mt-6 inline-block px-6 py-2.5 bg-[#173D2C] text-[#F8F6EF] text-sm font-medium rounded-md"
        >
          Explore Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#F8F6EF] min-h-[80vh] py-10">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-serif text-3xl font-semibold text-[#10291F] mb-6">Checkout</h1>

        {/* Multi-Step Progress Header */}
        <div className="flex items-center gap-4 sm:gap-8 mb-8 pb-4 border-b border-[#D8CEB9]">
          {[
            { num: 1, label: '1. Shipping' },
            { num: 2, label: '2. Payment' },
            { num: 3, label: '3. Confirmation' },
          ].map((s) => (
            <div
              key={s.num}
              className={`flex items-center gap-2 text-sm font-medium ${
                step === s.num ? 'text-[#10291F] font-semibold' : step > s.num ? 'text-[#173D2C]' : 'text-[#292D29]/45'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full text-xs flex items-center justify-center tabular-nums ${
                  step >= s.num ? 'bg-[#173D2C] text-[#F8F6EF]' : 'bg-[#EEECE1] text-[#292D29]/60'
                }`}
              >
                {step > s.num ? '✓' : s.num}
              </span>
              <span>{s.label}</span>
            </div>
          ))}
        </div>

        {step === 3 && confirmedOrder ? (
          <div className="bg-[#FFFFFF] border border-[#D8CEB9] rounded-xl p-8 max-w-2xl mx-auto space-y-6">
            <div className="flex items-center gap-3 text-[#173D2C]">
              <CheckCircle2 className="w-8 h-8" />
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold">Order Confirmed</p>
                <h2 className="font-serif text-2xl font-semibold text-[#10291F]">
                  Thank you, {confirmedOrder.shippingAddress?.fullName}
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-[#F8F6EF] rounded-lg border border-[#D8CEB9]/60 text-sm">
              <div>
                <p className="text-xs text-[#292D29]/60">Order Number</p>
                <p className="font-mono font-semibold text-[#10291F]">{confirmedOrder.orderNumber}</p>
              </div>
              <div>
                <p className="text-xs text-[#292D29]/60">Payment Status</p>
                <p className="font-semibold text-[#173D2C]">{confirmedOrder.paymentStatus}</p>
              </div>
              <div>
                <p className="text-xs text-[#292D29]/60">Method</p>
                <p className="font-medium uppercase">{confirmedOrder.paymentMethod}</p>
              </div>
              <div>
                <p className="text-xs text-[#292D29]/60">Total Paid</p>
                <p className="font-semibold text-[#10291F] tabular-nums">{formatINR(confirmedOrder.total)}</p>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-[#10291F]">Order Summary</h3>
              <div className="divide-y divide-[#D8CEB9]/60 border-t border-b border-[#D8CEB9]/60">
                {confirmedOrder.items.map((item, idx) => (
                  <div key={idx} className="py-3 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded bg-[#EEECE1] overflow-hidden">
                        <BotanicalImage src={item.image} alt={item.name} />
                      </div>
                      <div>
                        <p className="font-medium text-[#10291F]">{item.name}</p>
                        <p className="text-xs text-[#292D29]/60">Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <span className="font-medium tabular-nums">{formatINR(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/account?tab=orders')}
                className="px-5 py-2.5 bg-[#173D2C] text-[#F8F6EF] text-sm font-medium rounded-md hover:bg-[#10291F]"
              >
                View Order &amp; Tracking
              </button>
              <Link
                to="/shop"
                className="px-5 py-2.5 border border-[#D8CEB9] text-[#10291F] text-sm font-medium rounded-md hover:bg-[#EEECE1]"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-6 sm:p-8">
              {step === 1 && (
                <form onSubmit={handleShippingSubmit} className="space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-xl font-semibold text-[#10291F]">Shipping Address</h2>
                    {user && user.addresses?.length > 0 && (
                      <span className="text-xs text-[#173D2C]">Auto-filled from saved address</span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Full Name</label>
                      <input
                        type="text"
                        required
                        value={shipping.fullName}
                        onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Phone Number</label>
                      <input
                        type="tel"
                        required
                        value={shipping.phone}
                        onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={shipping.email}
                      onChange={(e) => setShipping({ ...shipping, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Complete Address</label>
                    <textarea
                      required
                      rows={2}
                      value={shipping.address}
                      onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#292D29]/75 mb-1">City</label>
                      <input
                        type="text"
                        required
                        value={shipping.city}
                        onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#292D29]/75 mb-1">State</label>
                      <input
                        type="text"
                        required
                        value={shipping.state}
                        onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#292D29]/75 mb-1">PIN Code</label>
                      <input
                        type="text"
                        required
                        value={shipping.pincode}
                        onChange={(e) => setShipping({ ...shipping, pincode: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md tabular-nums"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-[#173D2C] hover:bg-[#10291F] text-[#F8F6EF] text-sm font-medium rounded-md transition-colors"
                  >
                    Continue to Payment
                  </button>
                </form>
              )}

              {step === 2 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-xl font-semibold text-[#10291F]">Select Payment Method</h2>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-xs font-medium text-[#173D2C] inline-flex items-center gap-1 hover:underline"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Edit Shipping</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    <label
                      className={`flex items-start gap-3.5 p-4 rounded-lg border cursor-pointer transition-colors ${
                        paymentMethod === 'razorpay' ? 'border-[#173D2C] bg-[#F8F6EF]' : 'border-[#D8CEB9]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payMethod"
                        checked={paymentMethod === 'razorpay'}
                        onChange={() => setPaymentMethod('razorpay')}
                        className="mt-1 accent-[#173D2C]"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 font-semibold text-sm text-[#10291F]">
                          <CreditCard className="w-4 h-4 text-[#173D2C]" />
                          <span>Razorpay Test Mode (Cards, NetBanking, Wallets)</span>
                        </div>
                        <p className="text-xs text-[#292D29]/70 mt-1">
                          Cryptographic HMAC-SHA256 backend signature verification enabled.
                        </p>
                      </div>
                    </label>

                    <label
                      className={`flex items-start gap-3.5 p-4 rounded-lg border cursor-pointer transition-colors ${
                        paymentMethod === 'upi' ? 'border-[#173D2C] bg-[#F8F6EF]' : 'border-[#D8CEB9]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payMethod"
                        checked={paymentMethod === 'upi'}
                        onChange={() => setPaymentMethod('upi')}
                        className="mt-1 accent-[#173D2C]"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 font-semibold text-sm text-[#10291F]">
                          <Smartphone className="w-4 h-4 text-[#173D2C]" />
                          <span>UPI Instant Payment (GPay / PhonePe / BHIM)</span>
                        </div>
                        {paymentMethod === 'upi' && (
                          <input
                            type="text"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            placeholder="Enter your UPI ID (e.g. name@okaxis)"
                            className="mt-3 w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#D8CEB9] rounded-md"
                          />
                        )}
                      </div>
                    </label>

                    {codEnabled && (
                      <label
                        className={`flex items-start gap-3.5 p-4 rounded-lg border cursor-pointer transition-colors ${
                          paymentMethod === 'cod' ? 'border-[#173D2C] bg-[#F8F6EF]' : 'border-[#D8CEB9]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="payMethod"
                          checked={paymentMethod === 'cod'}
                          onChange={() => setPaymentMethod('cod')}
                          className="mt-1 accent-[#173D2C]"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 font-semibold text-sm text-[#10291F]">
                            <Banknote className="w-4 h-4 text-[#173D2C]" />
                            <span>Cash on Delivery (COD)</span>
                          </div>
                          <p className="text-xs text-[#292D29]/70 mt-1">Pay upon safe delivery of your plants.</p>
                        </div>
                      </label>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handlePlaceOrder}
                    className="w-full py-3.5 bg-[#173D2C] hover:bg-[#10291F] disabled:opacity-60 text-[#F8F6EF] text-sm font-medium rounded-md transition-colors flex items-center justify-center gap-2"
                  >
                    <Lock className="w-4 h-4" />
                    <span>
                      {submitting
                        ? 'Processing...'
                        : paymentMethod === 'cod'
                        ? `Confirm COD Order · ${formatINR(total)}`
                        : `Pay ${formatINR(total)} Securely`}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Order Summary Sidebar */}
            <aside className="lg:col-span-5 bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-6 space-y-4">
              <h3 className="font-serif text-lg font-semibold text-[#10291F]">In Your Sanctuary Bag</h3>
              <div className="divide-y divide-[#D8CEB9]/60 max-h-72 overflow-y-auto">
                {items.map((item) => (
                  <div key={item.productId} className="py-3 flex items-center justify-between gap-3 text-sm">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded bg-[#EEECE1] overflow-hidden shrink-0">
                        <BotanicalImage src={item.image} alt={item.name} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-[#10291F] truncate">{item.name}</p>
                        <p className="text-xs text-[#292D29]/60">Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <span className="font-medium tabular-nums shrink-0">{formatINR(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#D8CEB9] space-y-2 text-sm">
                <div className="flex justify-between text-[#292D29]/75">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatINR(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#173D2C]">
                    <span>Discount ({coupon?.code})</span>
                    <span className="tabular-nums">-{formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#292D29]/75">
                  <span>Shipping</span>
                  <span className="tabular-nums">{shippingFee === 0 ? 'Free' : formatINR(shippingFee)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#D8CEB9] font-semibold text-base text-[#10291F] tabular-nums">
                  <span>Total</span>
                  <span>{formatINR(total)}</span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>

      {/* RAZORPAY TEST MODE CHECKOUT VERIFICATION SHEET */}
      {razorpayModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10291F]/70 backdrop-blur-xs p-4">
          <div className="bg-[#FFFFFF] border border-[#D8CEB9] rounded-xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="bg-[#10291F] text-[#F8F6EF] px-6 py-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#A0B49A]">Razorpay Test Mode</p>
                <h3 className="font-serif text-lg font-semibold">GreenRoots Botanical Store</h3>
              </div>
              <span className="font-mono text-base font-semibold tabular-nums">
                {formatINR(razorpayModal.amount / 100)}
              </span>
            </div>
            <div className="p-6 space-y-4">
              <div className="p-3 bg-[#F8F6EF] rounded-md border border-[#D8CEB9] text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#292D29]/65">Gateway Order ID</span>
                  <span className="font-mono font-medium">{razorpayModal.orderId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#292D29]/65">Method</span>
                  <span className="uppercase font-medium">{paymentMethod}</span>
                </div>
              </div>

              <div className="flex items-start gap-2 text-xs text-[#292D29]/75">
                <ShieldCheck className="w-4 h-4 text-[#173D2C] shrink-0 mt-0.5" />
                <span>
                  Authorizing will generate a test payment ID and verify the HMAC-SHA256 signature on our Express
                  server before confirming your order.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleVerifyTestPayment('fail')}
                  className="py-2.5 px-4 border border-[#D8CEB9] text-[#B91C1C] text-sm font-medium rounded-md hover:bg-[#FEF2F2]"
                >
                  Simulate Decline
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleVerifyTestPayment('success')}
                  className="py-2.5 px-4 bg-[#173D2C] hover:bg-[#10291F] text-[#F8F6EF] text-sm font-medium rounded-md"
                >
                  {submitting ? 'Verifying...' : 'Authorize Payment'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
