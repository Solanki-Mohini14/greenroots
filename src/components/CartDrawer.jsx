import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR } from '../services/api';
import { BotanicalImage } from './BotanicalImage';

export function CartDrawer() {
  const {
    items,
    subtotal,
    freeShippingThreshold,
    shippingFee,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeFromCart,
  } = useCart();
  const navigate = useNavigate();

  if (!isDrawerOpen) return null;

  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#10291F]/50 backdrop-blur-xs">
      <div className="w-full max-w-md bg-[#F8F6EF] h-full flex flex-col shadow-2xl border-l border-[#D8CEB9]">
        <div className="px-6 py-4 bg-[#FFFFFF] border-b border-[#D8CEB9] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#173D2C]" />
            <h2 className="font-serif text-lg font-semibold text-[#10291F]">Your Cart ({items.length})</h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="p-2 rounded-md text-[#292D29]/70 hover:bg-[#EEECE1]"
            aria-label="Close cart drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {items.length > 0 && (
          <div className="px-6 py-2.5 bg-[#EEECE1] border-b border-[#D8CEB9]/60 text-xs text-[#173D2C]">
            {remainingForFreeShipping === 0
              ? 'Your order qualifies for complimentary protective botanical shipping.'
              : `Add ${formatINR(remainingForFreeShipping)} more to unlock free shipping.`}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-full bg-[#EEECE1] flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6 text-[#173D2C]/70" />
              </div>
              <p className="font-serif text-lg text-[#10291F] mb-1">Your botanical bag is empty</p>
              <p className="text-sm text-[#292D29]/70 mb-6 max-w-xs">
                Explore indoor foliage, heirloom seeds, and handmade planters crafted for your home.
              </p>
              <button
                type="button"
                onClick={() => {
                  closeDrawer();
                  navigate('/shop');
                }}
                className="px-5 py-2.5 bg-[#173D2C] text-[#F8F6EF] text-sm font-medium rounded-md hover:bg-[#10291F]"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.productId}
                className="flex gap-3.5 p-3 bg-[#FFFFFF] border border-[#D8CEB9]/60 rounded-lg"
              >
                <Link
                  to={`/product/${item.slug}`}
                  onClick={closeDrawer}
                  className="w-20 h-20 rounded-md overflow-hidden bg-[#EEECE1] shrink-0"
                >
                  <BotanicalImage src={item.image} alt={item.name} />
                </Link>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={closeDrawer}
                        className="text-sm font-semibold text-[#292D29] hover:text-[#173D2C] line-clamp-1"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-[#292D29]/60">{item.categoryName}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId)}
                      className="p-1 text-[#292D29]/50 hover:text-[#B91C1C]"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    <div className="inline-flex items-center border border-[#D8CEB9] rounded-md bg-[#F8F6EF]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="px-2 py-1 text-[#292D29] hover:bg-[#EEECE1]"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-medium tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="px-2 py-1 text-[#292D29] hover:bg-[#EEECE1]"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-[#10291F] tabular-nums">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 bg-[#FFFFFF] border-t border-[#D8CEB9] space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#292D29]/75">
                <span>Subtotal</span>
                <span className="font-medium text-[#292D29] tabular-nums">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#292D29]/75">
                <span>Estimated Shipping</span>
                <span className="font-medium text-[#173D2C] tabular-nums">
                  {shippingFee === 0 ? 'Free' : formatINR(shippingFee)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  closeDrawer();
                  navigate('/cart');
                }}
                className="py-2.5 px-4 border border-[#173D2C] text-[#173D2C] text-sm font-medium rounded-md hover:bg-[#EEECE1] transition-colors"
              >
                View Cart
              </button>
              <button
                type="button"
                onClick={() => {
                  closeDrawer();
                  navigate('/checkout');
                }}
                className="py-2.5 px-4 bg-[#173D2C] text-[#F8F6EF] text-sm font-medium rounded-md hover:bg-[#10291F] transition-colors flex items-center justify-center gap-1.5"
              >
                <span>Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
