import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Sprout,
  FolderTree,
  ShoppingCart,
  Users,
  MessageSquare,
  Tag,
  BarChart3,
  Settings,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Download,
  Upload,
  ArrowLeft,
  Menu,
  X,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api, formatINR, formatDate } from '../services/api';
import { BotanicalImage } from '../components/BotanicalImage';

const CHART_COLORS = ['#173D2C', '#3E6B52', '#A0B49A', '#D97706', '#6B7280', '#B91C1C'];

export function AdminDashboardPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Analytics & Data States
  const [analytics, setAnalytics] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [settings, setSettings] = useState(null);

  // Product Modal State
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '',
    categorySlug: 'indoor-plants',
    productType: 'plant',
    price: 999,
    originalPrice: 1299,
    stock: 25,
    description: '',
    careInstructions: '',
    imageUrl: '',
    isBestSeller: false,
    isNewArrival: true,
  });
  const [uploadingImage, setUploadingImage] = useState(false);

  // Category Form State
  const [catForm, setCatForm] = useState({ name: '', description: '', image: '' });

  // Coupon Form State
  const [couponForm, setCouponForm] = useState({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: 15,
    minOrderAmount: 500,
    maxDiscountAmount: 500,
  });

  const loadAllAdminData = useCallback(async () => {
    try {
      const [anaRes, prodRes, catRes, ordRes, custRes, revRes, cpnRes, setRes] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/products?limit=50'),
        api.get('/admin/categories'),
        api.get('/admin/orders'),
        api.get('/admin/customers'),
        api.get('/admin/reviews'),
        api.get('/admin/coupons'),
        api.get('/admin/settings'),
      ]);
      setAnalytics(anaRes.data);
      setProducts(prodRes.data.products || []);
      setCategories(catRes.data.categories || []);
      setOrders(ordRes.data.orders || []);
      setCustomers(custRes.data.customers || []);
      setReviews(revRes.data.reviews || []);
      setCoupons(cpnRes.data.coupons || []);
      setSettings(setRes.data.settings || null);
    } catch {
      showToast('Failed to load admin data.', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      navigate('/login');
      return;
    }
    if (user?.role === 'admin') {
      loadAllAdminData();
    }
  }, [authLoading, user, navigate, loadAllAdminData]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    setUploadingImage(true);
    try {
      const { data } = await api.post('/admin/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProductForm((prev) => ({ ...prev, imageUrl: data.url }));
      showToast('Image uploaded cleanly.', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Upload failed.', 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  const openNewProductModal = () => {
    setEditingProduct(null);
    setProductForm({
      name: '',
      categorySlug: categories[0]?.slug || 'indoor-plants',
      productType: 'plant',
      price: 799,
      originalPrice: 999,
      stock: 20,
      description: '',
      careInstructions: '',
      imageUrl: categories[0]?.image || '',
      isBestSeller: false,
      isNewArrival: true,
    });
    setProductModalOpen(true);
  };

  const openEditProductModal = (p) => {
    setEditingProduct(p);
    setProductForm({
      name: p.name,
      categorySlug: p.categorySlug,
      productType: p.productType,
      price: p.price,
      originalPrice: p.originalPrice,
      stock: p.stock,
      description: p.description,
      careInstructions: p.careInstructions || '',
      imageUrl: p.images?.[0] || '',
      isBestSeller: p.isBestSeller,
      isNewArrival: p.isNewArrival,
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...productForm,
        images: productForm.imageUrl ? [productForm.imageUrl] : [],
      };
      if (editingProduct) {
        await api.put(`/admin/products/${editingProduct._id}`, payload);
        showToast('Product updated.', 'success');
      } else {
        await api.post('/admin/products', payload);
        showToast('New product published to catalog.', 'success');
      }
      setProductModalOpen(false);
      await loadAllAdminData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to save product.', 'error');
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await api.delete(`/admin/products/${id}`);
      showToast('Product removed from catalog.', 'info');
      await loadAllAdminData();
    } catch {
      showToast('Unable to delete product.', 'error');
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/categories', {
        ...catForm,
        image: catForm.image || '/src/assets/images/cat_indoor_monstera_1794836999905.jpg',
      });
      setCatForm({ name: '', description: '', image: '' });
      showToast('Category added.', 'success');
      await loadAllAdminData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to add category.', 'error');
    }
  };

  const handleDeleteCategory = async (id) => {
    await api.delete(`/admin/categories/${id}`);
    showToast('Category removed.', 'info');
    await loadAllAdminData();
  };

  const handleOrderStatusChange = async (orderId, orderStatus) => {
    try {
      await api.put(`/admin/orders/${orderId}/status`, { orderStatus });
      showToast(`Order marked as ${orderStatus}.`, 'success');
      await loadAllAdminData();
    } catch {
      showToast('Failed to update order status.', 'error');
    }
  };

  const handleDeleteReview = async (id) => {
    await api.delete(`/admin/reviews/${id}`);
    showToast('Review deleted.', 'info');
    await loadAllAdminData();
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/coupons', couponForm);
      setCouponForm({
        code: '',
        description: '',
        discountType: 'percentage',
        discountValue: 15,
        minOrderAmount: 500,
        maxDiscountAmount: 500,
      });
      showToast('Coupon created.', 'success');
      await loadAllAdminData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to create coupon.', 'error');
    }
  };

  const handleToggleCoupon = async (c) => {
    await api.put(`/admin/coupons/${c._id}`, { isActive: !c.isActive });
    await loadAllAdminData();
  };

  const handleDeleteCoupon = async (id) => {
    await api.delete(`/admin/coupons/${id}`);
    await loadAllAdminData();
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    if (!settings) return;
    await api.put('/admin/settings', settings);
    showToast('Store settings saved.', 'success');
  };

  if (authLoading || !user || user.role !== 'admin') return null;

  const SIDEBAR_ITEMS = [
    ['dashboard', 'Dashboard', LayoutDashboard],
    ['products', 'Products', Sprout],
    ['categories', 'Categories', FolderTree],
    ['orders', 'Orders', ShoppingCart],
    ['customers', 'Customers', Users],
    ['reviews', 'Reviews', MessageSquare],
    ['coupons', 'Coupons', Tag],
    ['analytics', 'Analytics', BarChart3],
    ['settings', 'Settings', Settings],
  ];

  const summary = analytics?.summary || {
    totalRevenue: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalProducts: 0,
  };

  return (
    <div className="min-h-screen bg-[#F8F6EF] flex">
      {/* DARK GREEN ADMIN SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#10291F] text-[#F8F6EF] flex flex-col justify-between transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="px-6 py-5 border-b border-[#173D2C] flex items-center justify-between">
            <Link to="/" className="font-serif text-xl font-semibold tracking-tight text-[#F8F6EF]">
              GreenRoots Admin
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 text-[#A0B49A]"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1">
            {SIDEBAR_ITEMS.map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setTab(key);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  tab === key
                    ? 'bg-[#173D2C] text-[#F8F6EF]'
                    : 'text-[#EEECE1]/75 hover:bg-[#173D2C]/50 hover:text-[#F8F6EF]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0 text-[#A0B49A]" />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-[#173D2C] space-y-2">
          <Link
            to="/"
            className="w-full flex items-center gap-2.5 px-4 py-2 rounded-lg text-xs font-medium text-[#A0B49A] hover:text-[#F8F6EF]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Storefront</span>
          </Link>
          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate('/');
            }}
            className="w-full flex items-center gap-2.5 px-4 py-2 rounded-lg text-xs font-medium text-[#EEECE1]/80 hover:bg-[#173D2C]"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN ADMIN CONTENT */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-[#FFFFFF] border-b border-[#D8CEB9] px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-md border border-[#D8CEB9]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-serif text-xl sm:text-2xl font-semibold text-[#10291F] capitalize">{tab}</h1>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/api/admin/reports/sales"
              className="px-3.5 py-2 border border-[#D8CEB9] bg-[#F8F6EF] hover:bg-[#EEECE1] text-xs font-medium text-[#10291F] rounded-md inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sales CSV</span>
            </a>
            <button
              type="button"
              onClick={openNewProductModal}
              className="px-3.5 py-2 bg-[#173D2C] hover:bg-[#10291F] text-[#F8F6EF] text-xs font-medium rounded-md inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Product</span>
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-8 space-y-8 flex-1">
          {/* DASHBOARD & ANALYTICS OVERVIEW */}
          {(tab === 'dashboard' || tab === 'analytics') && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                <div className="bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-5">
                  <p className="text-xs font-medium text-[#292D29]/65">Total Revenue</p>
                  <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#10291F] mt-1 tabular-nums">
                    {formatINR(summary.totalRevenue)}
                  </p>
                </div>
                <div className="bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-5">
                  <p className="text-xs font-medium text-[#292D29]/65">Total Orders</p>
                  <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#10291F] mt-1 tabular-nums">
                    {summary.totalOrders}
                  </p>
                </div>
                <div className="bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-5">
                  <p className="text-xs font-medium text-[#292D29]/65">Total Customers</p>
                  <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#10291F] mt-1 tabular-nums">
                    {summary.totalCustomers}
                  </p>
                </div>
                <div className="bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-5">
                  <p className="text-xs font-medium text-[#292D29]/65">Total Products</p>
                  <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#10291F] mt-1 tabular-nums">
                    {summary.totalProducts}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Monthly Revenue Chart */}
                <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-6">
                  <h2 className="font-serif text-lg font-semibold text-[#10291F] mb-4">Monthly Revenue Overview</h2>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics?.monthlyRevenue || []}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#EEECE1" />
                        <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#292D29' }} />
                        <YAxis tick={{ fontSize: 12, fill: '#292D29' }} />
                        <Tooltip formatter={(v) => formatINR(Number(v))} />
                        <Bar dataKey="revenue" fill="#173D2C" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Order Status Donut */}
                <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-6">
                  <h2 className="font-serif text-lg font-semibold text-[#10291F] mb-4">Order Status Breakdown</h2>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analytics?.orderStatusDistribution || []}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={88}
                          paddingAngle={3}
                          label
                        >
                          {(analytics?.orderStatusDistribution || []).map((_, index) => (
                            <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {tab === 'analytics' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-6">
                    <h2 className="font-serif text-lg font-semibold text-[#10291F] mb-4">Category Sales</h2>
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={analytics?.categorySales || []} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" stroke="#EEECE1" />
                          <XAxis type="number" tick={{ fontSize: 12 }} />
                          <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} />
                          <Tooltip formatter={(v) => formatINR(Number(v))} />
                          <Bar dataKey="sales" fill="#3E6B52" radius={[0, 4, 4, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-6">
                    <h2 className="font-serif text-lg font-semibold text-[#10291F] mb-4">Best Selling Products</h2>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-[#D8CEB9] text-xs text-[#292D29]/65">
                            <th className="text-left py-2">Product</th>
                            <th className="text-right py-2">Sold</th>
                            <th className="text-right py-2">Stock</th>
                            <th className="text-right py-2">Est. Revenue</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#D8CEB9]/50">
                          {(analytics?.bestSellers || []).map((b) => (
                            <tr key={b._id}>
                              <td className="py-2.5 font-medium text-[#10291F]">{b.name}</td>
                              <td className="py-2.5 text-right tabular-nums">{b.soldCount}</td>
                              <td className="py-2.5 text-right tabular-nums">{b.stock}</td>
                              <td className="py-2.5 text-right tabular-nums font-medium">{formatINR(b.revenue)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {tab === 'dashboard' && (
                <div className="bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-serif text-lg font-semibold text-[#10291F]">Recent Orders</h2>
                    <button
                      type="button"
                      onClick={() => setTab('orders')}
                      className="text-xs font-medium text-[#173D2C] hover:underline"
                    >
                      Manage All Orders
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-[#D8CEB9] text-xs text-[#292D29]/65">
                          <th className="text-left py-2.5">Order ID</th>
                          <th className="text-left py-2.5">Customer</th>
                          <th className="text-left py-2.5">Date</th>
                          <th className="text-left py-2.5">Status</th>
                          <th className="text-right py-2.5">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#D8CEB9]/50">
                        {orders.slice(0, 6).map((o) => (
                          <tr key={o._id}>
                            <td className="py-3 font-mono text-xs font-semibold text-[#10291F]">{o.orderNumber}</td>
                            <td className="py-3">{o.shippingAddress?.fullName}</td>
                            <td className="py-3 text-xs text-[#292D29]/65">{formatDate(o.createdAt)}</td>
                            <td className="py-3 text-xs font-medium text-[#173D2C]">{o.orderStatus}</td>
                            <td className="py-3 text-right font-semibold tabular-nums">{formatINR(o.total)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}

          {/* PRODUCTS MANAGEMENT */}
          {tab === 'products' && (
            <div className="bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-serif text-lg font-semibold text-[#10291F]">Catalog Inventory ({products.length})</h2>
                <button
                  type="button"
                  onClick={openNewProductModal}
                  className="px-4 py-2 bg-[#173D2C] text-[#F8F6EF] text-xs font-medium rounded-md inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Product</span>
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#D8CEB9] text-xs text-[#292D29]/65">
                      <th className="text-left py-2.5">Product</th>
                      <th className="text-left py-2.5">Category</th>
                      <th className="text-right py-2.5">Price</th>
                      <th className="text-right py-2.5">Stock</th>
                      <th className="text-right py-2.5">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D8CEB9]/50">
                    {products.map((p) => (
                      <tr key={p._id}>
                        <td className="py-3 flex items-center gap-3">
                          <div className="w-10 h-10 rounded bg-[#EEECE1] overflow-hidden shrink-0">
                            <BotanicalImage src={p.images?.[0]} alt={p.name} />
                          </div>
                          <div>
                            <p className="font-medium text-[#10291F]">{p.name}</p>
                            <p className="text-xs font-mono text-[#292D29]/55">{p.sku}</p>
                          </div>
                        </td>
                        <td className="py-3 text-xs">{p.categoryName}</td>
                        <td className="py-3 text-right tabular-nums font-medium">{formatINR(p.price)}</td>
                        <td className="py-3 text-right tabular-nums">{p.stock}</td>
                        <td className="py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditProductModal(p)}
                              className="p-1.5 text-[#173D2C] hover:bg-[#EEECE1] rounded"
                              aria-label={`Edit ${p.name}`}
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p._id)}
                              className="p-1.5 text-[#B91C1C] hover:bg-[#FEF2F2] rounded"
                              aria-label={`Delete ${p.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CATEGORIES MANAGEMENT */}
          {tab === 'categories' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-6">
                <h2 className="font-serif text-lg font-semibold text-[#10291F] mb-4">Categories ({categories.length})</h2>
                <div className="divide-y divide-[#D8CEB9]/60">
                  {categories.map((c) => (
                    <div key={c._id} className="py-3 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-10 rounded overflow-hidden bg-[#EEECE1]">
                          <BotanicalImage src={c.image} alt={c.name} />
                        </div>
                        <div>
                          <p className="font-medium text-sm text-[#10291F]">{c.name}</p>
                          <p className="text-xs text-[#292D29]/60">{c.description}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(c._id)}
                        className="p-1.5 text-[#B91C1C] hover:bg-[#FEF2F2] rounded"
                        aria-label="Delete category"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <form
                onSubmit={handleCreateCategory}
                className="lg:col-span-4 bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-6 space-y-4"
              >
                <h3 className="font-serif text-lg font-semibold text-[#10291F]">Add Category</h3>
                <input
                  type="text"
                  required
                  placeholder="Category Name"
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                />
                <textarea
                  rows={2}
                  placeholder="Short description"
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                />
                <input
                  type="text"
                  placeholder="Image URL (optional)"
                  value={catForm.image}
                  onChange={(e) => setCatForm({ ...catForm, image: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#173D2C] text-[#F8F6EF] text-sm font-medium rounded-md"
                >
                  Create Category
                </button>
              </form>
            </div>
          )}

          {/* ORDERS MANAGEMENT */}
          {tab === 'orders' && (
            <div className="bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-6">
              <h2 className="font-serif text-lg font-semibold text-[#10291F] mb-4">All Orders ({orders.length})</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#D8CEB9] text-xs text-[#292D29]/65">
                      <th className="text-left py-2.5">Order #</th>
                      <th className="text-left py-2.5">Customer</th>
                      <th className="text-left py-2.5">Payment</th>
                      <th className="text-right py-2.5">Total</th>
                      <th className="text-left py-2.5 pl-4">Order Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D8CEB9]/50">
                    {orders.map((o) => (
                      <tr key={o._id}>
                        <td className="py-3 font-mono text-xs font-semibold text-[#10291F]">
                          {o.orderNumber}
                          <div className="text-[11px] font-sans font-normal text-[#292D29]/55">
                            {formatDate(o.createdAt)}
                          </div>
                        </td>
                        <td className="py-3">
                          <div className="font-medium">{o.shippingAddress?.fullName}</div>
                          <div className="text-xs text-[#292D29]/60">{o.shippingAddress?.city}</div>
                        </td>
                        <td className="py-3 text-xs">
                          <span className="uppercase">{o.paymentMethod}</span> · {o.paymentStatus}
                        </td>
                        <td className="py-3 text-right font-semibold tabular-nums">{formatINR(o.total)}</td>
                        <td className="py-3 pl-4">
                          <select
                            value={o.orderStatus}
                            onChange={(e) => handleOrderStatusChange(o._id, e.target.value)}
                            className="px-2.5 py-1.5 text-xs bg-[#F8F6EF] border border-[#D8CEB9] rounded-md font-medium"
                          >
                            {['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CUSTOMERS */}
          {tab === 'customers' && (
            <div className="bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-6">
              <h2 className="font-serif text-lg font-semibold text-[#10291F] mb-4">Registered Customers</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#D8CEB9] text-xs text-[#292D29]/65">
                      <th className="text-left py-2.5">Name</th>
                      <th className="text-left py-2.5">Email</th>
                      <th className="text-right py-2.5">Orders</th>
                      <th className="text-right py-2.5">Lifetime Spend</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D8CEB9]/50">
                    {customers.map((c) => (
                      <tr key={c._id}>
                        <td className="py-3 font-medium text-[#10291F]">{c.name}</td>
                        <td className="py-3 text-xs text-[#292D29]/75">{c.email}</td>
                        <td className="py-3 text-right tabular-nums">{c.orderCount}</td>
                        <td className="py-3 text-right font-semibold tabular-nums">{formatINR(c.totalSpent)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* REVIEWS MODERATION */}
          {tab === 'reviews' && (
            <div className="bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-6 space-y-4">
              <h2 className="font-serif text-lg font-semibold text-[#10291F]">Customer Reviews ({reviews.length})</h2>
              <div className="divide-y divide-[#D8CEB9]/60">
                {reviews.map((r) => (
                  <div key={r._id} className="py-4 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-[#173D2C]">
                        {r.productName || r.productId} · {r.rating} ★
                      </p>
                      <p className="font-medium text-sm text-[#10291F] mt-0.5">{r.title}</p>
                      <p className="text-xs text-[#292D29]/80 mt-1">{r.comment}</p>
                      <p className="text-[11px] text-[#292D29]/55 mt-1">By {r.userName}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteReview(r._id)}
                      className="p-1.5 text-[#B91C1C] hover:bg-[#FEF2F2] rounded shrink-0"
                      aria-label="Delete review"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* COUPONS */}
          {tab === 'coupons' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-6">
                <h2 className="font-serif text-lg font-semibold text-[#10291F] mb-4">Active &amp; Archived Coupons</h2>
                <div className="divide-y divide-[#D8CEB9]/60">
                  {coupons.map((c) => (
                    <div key={c._id} className="py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <span className="font-mono font-semibold text-sm text-[#10291F]">{c.code}</span>
                        <span className="ml-2 text-xs text-[#173D2C]">
                          ({c.discountType === 'percentage' ? `${c.discountValue}%` : formatINR(c.discountValue)} off)
                        </span>
                        <p className="text-xs text-[#292D29]/65 mt-0.5">{c.description}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleToggleCoupon(c)}
                          className={`px-3 py-1 rounded text-xs font-medium ${
                            c.isActive ? 'bg-[#EEECE1] text-[#173D2C]' : 'bg-[#F3F4F6] text-[#6B7280]'
                          }`}
                        >
                          {c.isActive ? 'Active' : 'Paused'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCoupon(c._id)}
                          className="p-1 text-[#B91C1C]"
                          aria-label="Delete coupon"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <form
                onSubmit={handleCreateCoupon}
                className="lg:col-span-4 bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-6 space-y-4"
              >
                <h3 className="font-serif text-lg font-semibold text-[#10291F]">Create Coupon</h3>
                <input
                  type="text"
                  required
                  placeholder="Code (e.g. MONSOON15)"
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md font-mono"
                />
                <input
                  type="text"
                  required
                  placeholder="Description"
                  value={couponForm.description}
                  onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={couponForm.discountType}
                    onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value })}
                    className="px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed (₹)</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    value={couponForm.discountValue}
                    onChange={(e) => setCouponForm({ ...couponForm, discountValue: Number(e.target.value) })}
                    className="px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md tabular-nums"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#173D2C] text-[#F8F6EF] text-sm font-medium rounded-md"
                >
                  Save Coupon
                </button>
              </form>
            </div>
          )}

          {/* SETTINGS */}
          {tab === 'settings' && settings && (
            <form
              onSubmit={handleSaveSettings}
              className="bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-6 max-w-xl space-y-4"
            >
              <h2 className="font-serif text-lg font-semibold text-[#10291F]">Storefront Settings</h2>
              <div>
                <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Store Name</label>
                <input
                  type="text"
                  value={settings.storeName}
                  onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Free Shipping Threshold (₹)</label>
                  <input
                    type="number"
                    value={settings.freeShippingThreshold}
                    onChange={(e) => setSettings({ ...settings, freeShippingThreshold: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Standard Shipping Fee (₹)</label>
                  <input
                    type="number"
                    value={settings.shippingFee}
                    onChange={(e) => setSettings({ ...settings, shippingFee: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md tabular-nums"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2.5 text-sm">
                <input
                  type="checkbox"
                  checked={settings.codEnabled}
                  onChange={(e) => setSettings({ ...settings, codEnabled: e.target.checked })}
                  className="w-4 h-4 accent-[#173D2C]"
                />
                <span>Enable Cash on Delivery (COD) at Checkout</span>
              </label>
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#173D2C] text-[#F8F6EF] text-sm font-medium rounded-md"
              >
                Save Settings
              </button>
            </form>
          )}
        </main>
      </div>

      {/* ADD / EDIT PRODUCT MODAL */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10291F]/65 backdrop-blur-xs p-4">
          <div className="bg-[#FFFFFF] border border-[#D8CEB9] rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#D8CEB9]">
              <h3 className="font-serif text-xl font-semibold text-[#10291F]">
                {editingProduct ? 'Edit Botanical Product' : 'Add New Product'}
              </h3>
              <button type="button" onClick={() => setProductModalOpen(false)} className="p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Category</label>
                  <select
                    value={productForm.categorySlug}
                    onChange={(e) => setProductForm({ ...productForm, categorySlug: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Type</label>
                  <select
                    value={productForm.productType}
                    onChange={(e) => setProductForm({ ...productForm, productType: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                  >
                    <option value="plant">Plant</option>
                    <option value="seed">Seed</option>
                    <option value="supply">Pot / Tool / Fertilizer</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Sale Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#292D29]/75 mb-1">MRP (₹)</label>
                  <input
                    type="number"
                    required
                    value={productForm.originalPrice}
                    onChange={(e) => setProductForm({ ...productForm, originalPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Stock</label>
                  <input
                    type="number"
                    required
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Product Image (Upload or URL)</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={productForm.imageUrl}
                    onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
                    placeholder="/uploads/... or image path"
                    className="flex-1 px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                  />
                  <label className="px-3.5 py-2 bg-[#EEECE1] hover:bg-[#D8CEB9] text-xs font-medium text-[#10291F] rounded-md cursor-pointer inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImage ? 'Uploading...' : 'Upload'}</span>
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
                />
              </div>

              <div className="flex items-center gap-6 text-xs">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={productForm.isBestSeller}
                    onChange={(e) => setProductForm({ ...productForm, isBestSeller: e.target.checked })}
                    className="accent-[#173D2C]"
                  />
                  <span>Best Seller</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={productForm.isNewArrival}
                    onChange={(e) => setProductForm({ ...productForm, isNewArrival: e.target.checked })}
                    className="accent-[#173D2C]"
                  />
                  <span>New Arrival</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#173D2C] hover:bg-[#10291F] text-[#F8F6EF] text-sm font-medium rounded-md"
              >
                {editingProduct ? 'Save Changes' : 'Publish Product'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
