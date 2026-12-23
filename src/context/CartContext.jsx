import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const LOCAL_CART_KEY = 'greenroots_guest_cart';

const CartContext = createContext(undefined);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCAL_CART_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [coupon, setCoupon] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [settings, setSettings] = useState(null);
  const [compareList, setCompareList] = useState([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  useEffect(() => {
    api
      .get('/settings')
      .then((res) => setSettings(res.data.settings))
      .catch(() => {});
  }, []);

  // Sync guest cart to server when user logs in, or load server cart
  useEffect(() => {
    let active = true;
    async function sync() {
      if (user) {
        try {
          const guestRaw = localStorage.getItem(LOCAL_CART_KEY);
          const guestItems = guestRaw ? JSON.parse(guestRaw) : [];
          if (guestItems.length > 0) {
            const { data } = await api.get('/cart');
            const serverItems = data.items || [];
            const mergedMap = new Map();
            for (const s of serverItems) mergedMap.set(s.productId, s.quantity);
            for (const g of guestItems) {
              mergedMap.set(g.productId, (mergedMap.get(g.productId) || 0) + g.quantity);
            }
            const mergedPayload = Array.from(mergedMap.entries()).map(([productId, quantity]) => ({
              productId,
              quantity,
            }));
            const synced = await api.put('/cart/sync', { items: mergedPayload });
            if (active) {
              setItems(synced.data.items || []);
              localStorage.removeItem(LOCAL_CART_KEY);
            }
          } else {
            const { data } = await api.get('/cart');
            if (active) setItems(data.items || []);
          }
        } catch {
          // keep current items on transient error
        }
      }
    }
    sync();
    return () => {
      active = false;
    };
  }, [user?._id]);

  // Persist guest cart in localStorage when not logged in
  useEffect(() => {
    if (!user) {
      localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(items));
    }
  }, [items, user]);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const freeShippingThreshold = settings?.freeShippingThreshold ?? 999;
  const baseShipping = settings?.shippingFee ?? 99;

  const actualDiscount = coupon ? Math.min(subtotal, coupon.discountAmount) : 0;
  const shippingFee = items.length === 0 ? 0 : subtotal - actualDiscount >= freeShippingThreshold ? 0 : baseShipping;
  const total = Math.max(0, subtotal - actualDiscount + shippingFee);

  const addToCart = useCallback(
    async (product, quantity = 1, openDrawerOnAdd = true) => {
      if (product.stock <= 0) {
        showToast('This item is currently out of stock.', 'error');
        return;
      }
      if (user) {
        const { data } = await api.post('/cart', { productId: product._id, quantity });
        setItems(data.items || []);
      } else {
        setItems((prev) => {
          const existing = prev.find((i) => i.productId === product._id);
          if (existing) {
            return prev.map((i) =>
              i.productId === product._id
                ? { ...i, quantity: Math.min(product.stock, i.quantity + quantity) }
                : i
            );
          }
          return [
            ...prev,
            {
              productId: product._id,
              slug: product.slug,
              name: product.name,
              categoryName: product.categoryName,
              price: product.price,
              originalPrice: product.originalPrice,
              image: product.images?.[0] || '',
              stock: product.stock,
              quantity: Math.min(product.stock, quantity),
            },
          ];
        });
      }
      showToast(`Added ${product.name} to your cart.`, 'success');
      if (openDrawerOnAdd) setIsDrawerOpen(true);
    },
    [user, showToast]
  );

  const updateQuantity = useCallback(
    async (productId, quantity) => {
      if (user) {
        const { data } = await api.put(`/cart/${productId}`, { quantity });
        setItems(data.items || []);
      } else {
        setItems((prev) =>
          quantity <= 0
            ? prev.filter((i) => i.productId !== productId)
            : prev.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(i.stock || 99, quantity) } : i))
        );
      }
    },
    [user]
  );

  const removeFromCart = useCallback(
    async (productId) => {
      if (user) {
        const { data } = await api.delete(`/cart/${productId}`);
        setItems(data.items || []);
      } else {
        setItems((prev) => prev.filter((i) => i.productId !== productId));
      }
      showToast('Item removed from cart.', 'info');
    },
    [user, showToast]
  );

  const clearCart = useCallback(async () => {
    if (user) {
      await api.delete('/cart');
    } else {
      localStorage.removeItem(LOCAL_CART_KEY);
    }
    setItems([]);
    setCoupon(null);
  }, [user]);

  const applyCoupon = async (code) => {
    const { data } = await api.post('/coupons/validate', { code, subtotal });
    setCoupon({
      ...data.coupon,
      discountAmount: data.discount,
    });
    showToast(`Coupon ${data.coupon.code} applied! Saved ₹${data.discount}.`, 'success');
  };

  const removeCoupon = () => {
    setCoupon(null);
    showToast('Coupon removed.', 'info');
  };

  const toggleCompare = (product) => {
    setCompareList((prev) => {
      const exists = prev.some((p) => p._id === product._id);
      if (exists) return prev.filter((p) => p._id !== product._id);
      if (prev.length >= 3) {
        showToast('You can compare up to 3 products at once.', 'info');
        return prev;
      }
      showToast(`${product.name} added to comparison.`, 'success');
      return [...prev, product];
    });
  };

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        discount: actualDiscount,
        shippingFee,
        total,
        freeShippingThreshold,
        coupon,
        isDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
        compareList,
        toggleCompare,
        isCompareOpen,
        setIsCompareOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
