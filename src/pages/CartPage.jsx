import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, Tag, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR } from '../services/api';
import { BotanicalImage } from '../components/BotanicalImage';
import { useToast } from '../context/ToastContext';

export function CartPage() {
  const {
    items,
    subtotal,
    discount,
    shippingFee,
    total,
    freeShippingThreshold,
    coupon,
    updateQuantity,
    removeFromCart,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [applying, setApplying] = useState(false);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplying(true);
    try {
      await applyCoupon(couponInput);
      setCouponInput('');
    } catch (err) {
      showToast(err.response?.data?.message || 'Invalid coupon code.', 'error');
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="bg-[#F8F6EF] min-h-[75vh] py-10 lg:py-14">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between border-b border-[#D8CEB9] pb-4 mb-8">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#10291F]">Shopping Cart</h1>
            <p className="text-sm text-[#292D29]/70 mt-1">
              {items.length} {items.length === 1 ? 'item' : 'items'} in your botanical sanctuary bag
            </p>
          </div>
          <Link to="/shop" className="text-sm font-medium text-[#173D2C] hover:underline">
            Continue Shopping
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#D8CEB9] rounded-xl p-14 text-center max-w-xl mx-auto">
            <div className="w-16 h-16 rounded-full bg-[#EEECE1] flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-7 h-7 text-[#173D2C]" />
            </div>
            <h2 className="font-serif text-2xl font-semibold text-[#10291F]">Your shopping cart is empty</h2>
            <p className="mt-2 text-sm text-[#292D29]/75">
              Discover thriving houseplants, organic seeds, and handcrafted planters ready to ship from our nursery.
            </p>
            <Link
              to="/shop"
              className="mt-6 inline-block px-6 py-3 bg-[#173D2C] text-[#F8F6EF] text-sm font-medium rounded-md hover:bg-[#10291F]"
            >
              Browse Catalog
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Cart Items Table */}
            <div className="lg:col-span-8 bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl overflow-hidden">
              <div className="hidden sm:grid grid-cols-12 px-6 py-3.5 bg-[#EEECE1]/70 border-b border-[#D8CEB9] text-xs font-semibold uppercase tracking-wider text-[#292D29]/70">
                <div className="col-span-6">Product</div>
                <div className="col-span-2 text-right">Price</div>
                <div className="col-span-2 text-center">Quantity</div>
                <div className="col-span-2 text-right">Total</div>
              </div>

              <div className="divide-y divide-[#D8CEB9]/60">
                {items.map((item) => (
                  <div key={item.productId} className="p-4 sm:px-6 sm:py-5 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                    <div className="sm:col-span-6 flex items-center gap-4">
                      <Link
                        to={`/product/${item.slug}`}
                        className="w-20 h-20 rounded-md overflow-hidden bg-[#EEECE1] shrink-0"
                      >
                        <BotanicalImage src={item.image} alt={item.name} />
                      </Link>
                      <div>
                        <Link
                          to={`/product/${item.slug}`}
                          className="font-semibold text-[#10291F] hover:underline line-clamp-1"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-[#292D29]/60 mt-0.5">{item.categoryName}</p>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId)}
                          className="mt-2 inline-flex items-center gap-1 text-xs text-[#B91C1C] hover:underline"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>

                    <div className="sm:col-span-2 sm:text-right text-sm font-medium text-[#292D29] tabular-nums">
                      <span className="sm:hidden text-xs text-[#292D29]/60 mr-2">Unit Price:</span>
                      {formatINR(item.price)}
                    </div>

                    <div className="sm:col-span-2 flex sm:justify-center">
                      <div className="inline-flex items-center border border-[#D8CEB9] rounded-md bg-[#F8F6EF]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className="px-2.5 py-1.5 hover:bg-[#EEECE1]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-sm font-semibold tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          className="px-2.5 py-1.5 hover:bg-[#EEECE1]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="sm:col-span-2 sm:text-right font-semibold text-[#10291F] tabular-nums">
                      <span className="sm:hidden text-xs text-[#292D29]/60 mr-2">Total:</span>
                      {formatINR(item.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary Card */}
            <aside className="lg:col-span-4 bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-6 space-y-5 lg:sticky lg:top-20">
              <h2 className="font-serif text-xl font-semibold text-[#10291F]">Order Summary</h2>

              {/* Coupon Form */}
              {coupon ? (
                <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#EEECE1] border border-[#D8CEB9] rounded-md text-xs">
                  <div className="flex items-center gap-2 text-[#173D2C] font-medium">
                    <Tag className="w-3.5 h-3.5" />
                    <span>
                      Code <strong className="font-mono">{coupon.code}</strong> applied
                    </span>
                  </div>
                  <button type="button" onClick={removeCoupon} className="text-[#B91C1C] hover:underline">
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Coupon code (try SEED20 or GREEN10)"
                      className="flex-1 px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md focus:outline-none focus:border-[#173D2C]"
                    />
                    <button
                      type="submit"
                      disabled={applying}
                      className="px-4 py-2 bg-[#173D2C] text-[#F8F6EF] text-sm font-medium rounded-md hover:bg-[#10291F]"
                    >
                      Apply
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-2.5 text-sm pt-2 border-t border-[#D8CEB9]/70">
                <div className="flex justify-between text-[#292D29]/80">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#292D29] tabular-nums">{formatINR(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#173D2C]">
                    <span>Discount</span>
                    <span className="font-medium tabular-nums">-{formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#292D29]/80">
                  <span>Shipping</span>
                  <span className="font-medium text-[#173D2C] tabular-nums">
                    {shippingFee === 0 ? 'Free' : formatINR(shippingFee)}
                  </span>
                </div>
                {subtotal < freeShippingThreshold && (
                  <p className="text-xs text-[#292D29]/60">
                    Free shipping on orders above {formatINR(freeShippingThreshold)}.
                  </p>
                )}
                <div className="flex justify-between pt-3 border-t border-[#D8CEB9] text-base font-semibold text-[#10291F] tabular-nums">
                  <span>Total</span>
                  <span>{formatINR(total)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full py-3 px-6 bg-[#173D2C] hover:bg-[#10291F] text-[#F8F6EF] text-sm font-medium rounded-md transition-colors flex items-center justify-center gap-2"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
