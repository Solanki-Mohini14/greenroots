import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { User, MapPin, Heart, Package, LogOut, Trash2, Plus, Search, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api, formatINR, formatDate } from '../services/api';
import { ProductCard } from '../components/ProductCard';
import { BotanicalImage } from '../components/BotanicalImage';

export function AccountPage() {
  const { user, loading, logout, refreshUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = searchParams.get('tab') || 'orders';

  const [orders, setOrders] = useState([]);
  const [wishlistProducts, setWishlistProducts] = useState([]);
  const [profileForm, setProfileForm] = useState({ name: '', phone: '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [showAddrForm, setShowAddrForm] = useState(false);

  // Order Tracker Lookup
  const [trackCode, setTrackCode] = useState('');
  const [trackedOrder, setTrackedOrder] = useState(null);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    }
  }, [loading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    setProfileForm({ name: user.name || '', phone: user.phone || '' });
    setAddrForm((prev) => ({
      ...prev,
      fullName: user.name || '',
      phone: user.phone || '',
      email: user.email || '',
    }));

    api
      .get('/orders/my')
      .then((res) => setOrders(res.data.orders || []))
      .catch(() => {});

    api
      .get('/products?limit=50')
      .then((res) => {
        const all = res.data.products || [];
        setWishlistProducts(all.filter((p) => user.wishlist?.includes(p._id)));
      })
      .catch(() => {});
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.put('/auth/profile', profileForm);
      await refreshUser();
      showToast('Profile details updated.', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/addresses', addrForm);
      await refreshUser();
      setShowAddrForm(false);
      showToast('Address saved.', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to save address.', 'error');
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await api.delete(`/auth/addresses/${id}`);
      await refreshUser();
      showToast('Address removed.', 'info');
    } catch {
      showToast('Unable to delete address.', 'error');
    }
  };

  const handleTrackLookup = async (e) => {
    e.preventDefault();
    if (!trackCode.trim()) return;
    try {
      const { data } = await api.get(`/orders/track/${encodeURIComponent(trackCode.trim())}`);
      setTrackedOrder(data.order);
    } catch {
      setTrackedOrder(null);
      showToast('Order number not found.', 'error');
    }
  };

  if (loading || !user) return null;

  return (
    <div className="bg-[#F8F6EF] min-h-[80vh] py-10">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#D8CEB9] mb-8">
          <div>
            <h1 className="font-serif text-3xl font-semibold text-[#10291F]">Hello, {user.name}</h1>
            <p className="text-sm text-[#292D29]/70 mt-1">{user.email}</p>
          </div>
          <div className="flex items-center gap-3">
            {user.role === 'admin' && (
              <Link
                to="/admin"
                className="px-4 py-2 bg-[#10291F] text-[#F8F6EF] text-sm font-medium rounded-md inline-flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 text-[#A0B49A]" />
                <span>Admin Console</span>
              </Link>
            )}
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/');
              }}
              className="px-4 py-2 border border-[#D8CEB9] bg-[#FFFFFF] text-[#292D29] text-sm font-medium rounded-md hover:bg-[#EEECE1] inline-flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Account Nav */}
          <aside className="lg:col-span-3 bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-3 flex lg:flex-col gap-1 overflow-x-auto">
            {[
              ['orders', 'Orders & Tracking', Package],
              ['wishlist', `Wishlist (${wishlistProducts.length})`, Heart],
              ['addresses', 'Saved Addresses', MapPin],
              ['profile', 'Profile Settings', User],
            ].map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSearchParams({ tab: key })}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  activeTab === key
                    ? 'bg-[#173D2C] text-[#F8F6EF]'
                    : 'text-[#292D29]/80 hover:bg-[#EEECE1]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </aside>

          {/* Main Tab Content */}
          <div className="lg:col-span-9 space-y-6">
            {activeTab === 'orders' && (
              <div className="space-y-6">
                {/* Order Tracker Box */}
                <form
                  onSubmit={handleTrackLookup}
                  className="bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-5 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center"
                >
                  <div className="flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#173D2C] mb-1">
                      Quick Order Tracking
                    </p>
                    <input
                      type="text"
                      value={trackCode}
                      onChange={(e) => setTrackCode(e.target.value)}
                      placeholder="Enter Order Number (e.g. GR-2026-1046)"
                      className="w-full px-3.5 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md font-mono"
                    />
                  </div>
                  <button
                    type="submit"
                    className="sm:mt-5 px-5 py-2.5 bg-[#173D2C] text-[#F8F6EF] text-sm font-medium rounded-md inline-flex items-center justify-center gap-2"
                  >
                    <Search className="w-4 h-4" />
                    <span>Track</span>
                  </button>
                </form>

                {trackedOrder && (
                  <div className="bg-[#FFFFFF] border-2 border-[#173D2C] rounded-xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-lg font-semibold text-[#10291F]">
                        Tracking {trackedOrder.orderNumber}
                      </h3>
                      <span className="text-xs font-semibold px-2.5 py-1 bg-[#EEECE1] text-[#173D2C] rounded">
                        {trackedOrder.orderStatus}
                      </span>
                    </div>
                    <div className="space-y-2.5 border-t border-[#D8CEB9]/60 pt-3">
                      {trackedOrder.trackingHistory?.map((h, i) => (
                        <div key={i} className="flex items-start justify-between gap-4 text-xs">
                          <div>
                            <span className="font-semibold text-[#10291F]">{h.status}</span> —{' '}
                            <span className="text-[#292D29]/75">{h.note}</span>
                          </div>
                          <span className="text-[#292D29]/55 shrink-0">{formatDate(h.timestamp)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {orders.length === 0 ? (
                  <div className="bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-10 text-center">
                    <p className="font-serif text-xl text-[#10291F]">No orders yet</p>
                    <p className="text-sm text-[#292D29]/70 mt-1">Your plant &amp; seed orders will appear here.</p>
                    <Link
                      to="/shop"
                      className="mt-5 inline-block px-5 py-2.5 bg-[#173D2C] text-[#F8F6EF] text-sm font-medium rounded-md"
                    >
                      Start Shopping
                    </Link>
                  </div>
                ) : (
                  orders.map((ord) => (
                    <div
                      key={ord._id}
                      className="bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#D8CEB9]/60">
                        <div>
                          <span className="font-mono font-semibold text-sm text-[#10291F]">{ord.orderNumber}</span>
                          <span className="mx-2 text-[#D8CEB9]">·</span>
                          <span className="text-xs text-[#292D29]/65">{formatDate(ord.createdAt)}</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs">
                          <span className="px-2.5 py-1 rounded bg-[#EEECE1] text-[#173D2C] font-semibold">
                            {ord.orderStatus}
                          </span>
                          <span className="font-semibold text-sm text-[#10291F] tabular-nums">
                            {formatINR(ord.total)}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {ord.items.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between gap-3 text-sm">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded bg-[#EEECE1] overflow-hidden shrink-0">
                                <BotanicalImage src={item.image} alt={item.name} />
                              </div>
                              <div>
                                <Link to={`/product/${item.slug}`} className="font-medium text-[#10291F] hover:underline">
                                  {item.name}
                                </Link>
                                <p className="text-xs text-[#292D29]/60">Qty: {item.quantity}</p>
                              </div>
                            </div>
                            <span className="tabular-nums font-medium">{formatINR(item.price * item.quantity)}</span>
                          </div>
                        ))}
                      </div>

                      {ord.trackingHistory?.length > 0 && (
                        <div className="pt-3 border-t border-[#D8CEB9]/50 text-xs text-[#292D29]/75">
                          Latest update: <strong>{ord.trackingHistory[ord.trackingHistory.length - 1].status}</strong> —{' '}
                          {ord.trackingHistory[ord.trackingHistory.length - 1].note}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'wishlist' && (
              <div>
                {wishlistProducts.length === 0 ? (
                  <div className="bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-10 text-center">
                    <p className="font-serif text-xl text-[#10291F]">Your wishlist is empty</p>
                    <p className="text-sm text-[#292D29]/70 mt-1">
                      Tap the heart icon on any plant or seed packet to save it for later.
                    </p>
                    <Link
                      to="/shop"
                      className="mt-5 inline-block px-5 py-2.5 bg-[#173D2C] text-[#F8F6EF] text-sm font-medium rounded-md"
                    >
                      Explore Plants
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {wishlistProducts.map((p) => (
                      <ProductCard key={p._id} product={p} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'addresses' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl font-semibold text-[#10291F]">Saved Delivery Addresses</h2>
                  <button
                    type="button"
                    onClick={() => setShowAddrForm((v) => !v)}
                    className="px-4 py-2 bg-[#173D2C] text-[#F8F6EF] text-xs font-medium rounded-md inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Address</span>
                  </button>
                </div>

                {showAddrForm && (
                  <form
                    onSubmit={handleAddAddress}
                    className="bg-[#FFFFFF] border border-[#D8CEB9] rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
                  >
                    <input
                      type="text"
                      required
                      placeholder="Label (e.g. Home, Studio)"
                      value={addrForm.label}
                      onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                      className="px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Full Name"
                      value={addrForm.fullName}
                      onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                      className="px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Phone"
                      value={addrForm.phone}
                      onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                      className="px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                    />
                    <input
                      type="text"
                      required
                      placeholder="PIN Code"
                      value={addrForm.pincode}
                      onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
                      className="px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Street Address"
                      value={addrForm.address}
                      onChange={(e) => setAddrForm({ ...addrForm, address: e.target.value })}
                      className="sm:col-span-2 px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                    />
                    <input
                      type="text"
                      required
                      placeholder="City"
                      value={addrForm.city}
                      onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                      className="px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                    />
                    <input
                      type="text"
                      required
                      placeholder="State"
                      value={addrForm.state}
                      onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                      className="px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                    />
                    <button
                      type="submit"
                      className="sm:col-span-2 py-2.5 bg-[#173D2C] text-[#F8F6EF] text-sm font-medium rounded-md"
                    >
                      Save Address
                    </button>
                  </form>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(user.addresses || []).map((a) => (
                    <div key={a._id} className="bg-[#FFFFFF] border border-[#D8CEB9] rounded-xl p-5 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#173D2C]">
                          {a.label}
                        </span>
                        {a._id && (
                          <button
                            type="button"
                            onClick={() => handleDeleteAddress(a._id)}
                            className="p-1 text-[#292D29]/50 hover:text-[#B91C1C]"
                            aria-label="Delete address"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <p className="font-semibold text-sm text-[#10291F]">{a.fullName}</p>
                      <p className="text-xs text-[#292D29]/80">{a.address}</p>
                      <p className="text-xs text-[#292D29]/80">
                        {a.city}, {a.state} — {a.pincode}
                      </p>
                      <p className="text-xs text-[#292D29]/65 pt-1">{a.phone}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'profile' && (
              <form
                onSubmit={handleSaveProfile}
                className="bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-6 max-w-lg space-y-4"
              >
                <h2 className="font-serif text-xl font-semibold text-[#10291F]">Profile Details</h2>
                <div>
                  <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Email</label>
                  <input
                    type="email"
                    disabled
                    value={user.email}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#EEECE1] border border-[#D8CEB9] rounded-md text-[#292D29]/60"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-6 py-2.5 bg-[#173D2C] text-[#F8F6EF] text-sm font-medium rounded-md hover:bg-[#10291F]"
                >
                  {savingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
