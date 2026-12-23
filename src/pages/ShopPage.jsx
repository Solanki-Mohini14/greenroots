import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, SlidersHorizontal, X, LayoutGrid, List, Star, Heart, ShoppingBag } from 'lucide-react';
import { api, formatINR } from '../services/api';
import { ProductCard } from '../components/ProductCard';
import { BotanicalImage } from '../components/BotanicalImage';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const HERO_IMG = '/src/assets/images/hero_botanical_living_1794837000064.jpg';

const PRICE_RANGES = [
  { id: 'all', label: 'All Prices', min: '', max: '' },
  { id: 'under-500', label: 'Under ₹500', min: '0', max: '500' },
  { id: '500-1000', label: '₹500 – ₹1,000', min: '500', max: '1000' },
  { id: '1000-2000', label: '₹1,000 – ₹2,000', min: '1000', max: '2000' },
  { id: '2000-plus', label: '₹2,000+', min: '2000', max: '' },
];

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useAuth();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1, limit: 9 });
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const search = searchParams.get('search') || '';
  const selectedCategory = searchParams.get('category') || 'all';
  const selectedType = searchParams.get('type') || 'all';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const rating = searchParams.get('rating') || '';
  const inStock = searchParams.get('inStock') === 'true';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || '1');

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {});
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (selectedCategory && selectedCategory !== 'all') params.set('category', selectedCategory);
      if (selectedType && selectedType !== 'all') params.set('type', selectedType);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (rating) params.set('rating', rating);
      if (inStock) params.set('inStock', 'true');
      params.set('sort', sort);
      params.set('page', String(page));
      params.set('limit', '9');

      const { data } = await api.get(`/products?${params.toString()}`);
      setProducts(data.products || []);
      if (data.pagination) setPagination(data.pagination);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [search, selectedCategory, selectedType, minPrice, maxPrice, rating, inStock, sort, page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateParam = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (v === null || v === '' || v === 'all') next.delete(k);
      else next.set(k, v);
    });
    if (!('page' in updates)) next.set('page', '1');
    setSearchParams(next);
  };

  const toggleCategorySlug = (slug) => {
    const current = selectedCategory === 'all' ? [] : selectedCategory.split(',').filter(Boolean);
    const exists = current.includes(slug);
    const next = exists ? current.filter((c) => c !== slug) : [...current, slug];
    updateParam({ category: next.length > 0 ? next.join(',') : null });
  };

  const clearAllFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const activeCategoryList = selectedCategory === 'all' ? [] : selectedCategory.split(',').filter(Boolean);

  const FilterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-[#D8CEB9]">
        <h2 className="font-serif text-lg font-semibold text-[#10291F]">Filters</h2>
        <button
          type="button"
          onClick={clearAllFilters}
          className="text-xs font-medium text-[#173D2C] hover:underline"
        >
          Clear All
        </button>
      </div>

      {/* Category Filter */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#292D29]/70 mb-3">Category</h3>
        <div className="space-y-2">
          {categories.map((cat) => {
            const checked = activeCategoryList.includes(cat.slug);
            return (
              <label key={cat._id} className="flex items-center justify-between gap-2 text-sm cursor-pointer">
                <span className="flex items-center gap-2.5 text-[#292D29]">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCategorySlug(cat.slug)}
                    className="w-4 h-4 rounded border-[#D8CEB9] accent-[#173D2C]"
                  />
                  <span>{cat.name}</span>
                </span>
                <span className="text-xs text-[#292D29]/50 tabular-nums">({cat.productCount || 0})</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className="pt-4 border-t border-[#D8CEB9]/60">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#292D29]/70 mb-3">Price Range</h3>
        <div className="space-y-2">
          {PRICE_RANGES.map((r) => {
            const selected = minPrice === r.min && maxPrice === r.max;
            return (
              <label key={r.id} className="flex items-center gap-2.5 text-sm cursor-pointer text-[#292D29]">
                <input
                  type="radio"
                  name="priceRange"
                  checked={selected}
                  onChange={() => updateParam({ minPrice: r.min || null, maxPrice: r.max || null })}
                  className="w-4 h-4 accent-[#173D2C]"
                />
                <span>{r.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Availability */}
      <div className="pt-4 border-t border-[#D8CEB9]/60">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#292D29]/70 mb-3">Availability</h3>
        <label className="flex items-center gap-2.5 text-sm cursor-pointer text-[#292D29]">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => updateParam({ inStock: e.target.checked ? 'true' : null })}
            className="w-4 h-4 rounded border-[#D8CEB9] accent-[#173D2C]"
          />
          <span>In Stock Only</span>
        </label>
      </div>

      {/* Customer Rating */}
      <div className="pt-4 border-t border-[#D8CEB9]/60">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#292D29]/70 mb-3">Customer Rating</h3>
        <div className="space-y-2">
          {['4.5', '4', '3'].map((val) => (
            <label key={val} className="flex items-center gap-2.5 text-sm cursor-pointer text-[#292D29]">
              <input
                type="radio"
                name="ratingFilter"
                checked={rating === val}
                onChange={() => updateParam({ rating: rating === val ? null : val })}
                className="w-4 h-4 accent-[#173D2C]"
              />
              <span className="inline-flex items-center gap-1">
                <span>{val}</span>
                <Star className="w-3.5 h-3.5 text-[#D97706] fill-[#D97706]" />
                <span>&amp; above</span>
              </span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  const startNum = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const endNum = Math.min(pagination.total, pagination.page * pagination.limit);

  return (
    <div className="bg-[#F8F6EF] min-h-screen">
      {/* DARK BOTANICAL SHOP HERO */}
      <section className="relative bg-[#10291F] text-[#F8F6EF] overflow-hidden">
        <img
          src={HERO_IMG}
          alt="GreenRoots Shop Collection"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold">Shop All</h1>
          <p className="mt-2 text-sm sm:text-base text-[#EEECE1]/85 max-w-xl">
            Plants, seeds and gardening essentials for a greener tomorrow.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateParam({ search: searchInput.trim() || null });
            }}
            className="mt-6 max-w-xl flex bg-[#F8F6EF] rounded-md overflow-hidden shadow-md"
          >
            <div className="flex items-center pl-4 text-[#292D29]/50">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search for Monstera, lavender seeds, terracotta pots..."
              className="flex-1 px-3 py-3 text-sm text-[#292D29] bg-transparent focus:outline-none"
            />
            <button
              type="submit"
              className="px-5 py-3 bg-[#173D2C] hover:bg-[#10291F] text-[#F8F6EF] text-sm font-medium transition-colors"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* MAIN SHOP CONTENT */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:block w-64 shrink-0">
            <div className="bg-[#FFFFFF] border border-[#D8CEB9]/70 rounded-lg p-5 sticky top-20">{FilterPanel}</div>
          </aside>

          {/* Product Catalog Area */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-[#D8CEB9]">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(true)}
                  className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 bg-[#FFFFFF] border border-[#D8CEB9] rounded-md text-sm font-medium text-[#10291F]"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>Filters</span>
                </button>
                <p className="text-sm text-[#292D29]/75 tabular-nums">
                  Showing {startNum}–{endNum} of {pagination.total} products
                </p>
              </div>

              <div className="flex items-center gap-3">
                <select
                  aria-label="Sort products"
                  value={sort}
                  onChange={(e) => updateParam({ sort: e.target.value })}
                  className="px-3 py-2 text-sm bg-[#FFFFFF] border border-[#D8CEB9] rounded-md text-[#292D29] focus:outline-none focus:border-[#173D2C]"
                >
                  <option value="newest">Sort by: Newest First</option>
                  <option value="popular">Sort by: Popularity</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Customer Rating</option>
                </select>

                <div className="hidden sm:inline-flex border border-[#D8CEB9] rounded-md bg-[#FFFFFF] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    aria-label="Grid view"
                    className={`p-2 ${viewMode === 'grid' ? 'bg-[#173D2C] text-[#F8F6EF]' : 'text-[#292D29]/70'}`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    aria-label="List view"
                    className={`p-2 ${viewMode === 'list' ? 'bg-[#173D2C] text-[#F8F6EF]' : 'text-[#292D29]/70'}`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Product Grid or List */}
            {loading ? (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-5">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="h-80 rounded-lg bg-[#EEECE1] animate-pulse" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="bg-[#FFFFFF] border border-[#D8CEB9] rounded-xl p-12 text-center">
                <h3 className="font-serif text-xl font-semibold text-[#10291F]">No botanicals matched your filters</h3>
                <p className="mt-2 text-sm text-[#292D29]/70">
                  Try clearing a category or broadening your price range to explore our full catalog.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-5 px-5 py-2.5 bg-[#173D2C] text-[#F8F6EF] text-sm font-medium rounded-md hover:bg-[#10291F]"
                >
                  Reset All Filters
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                {products.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {products.map((p) => {
                  const wishlisted = isInWishlist(p._id);
                  return (
                    <div
                      key={p._id}
                      className="bg-[#FFFFFF] border border-[#D8CEB9]/70 rounded-lg p-4 flex flex-col sm:flex-row gap-5"
                    >
                      <Link
                        to={`/product/${p.slug}`}
                        className="w-full sm:w-48 aspect-[4/3] rounded-md overflow-hidden bg-[#EEECE1] shrink-0"
                      >
                        <BotanicalImage src={p.images?.[0]} alt={p.name} />
                      </Link>
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <p className="text-xs uppercase tracking-wider text-[#173D2C]/70 font-medium">
                            {p.categoryName}
                          </p>
                          <Link to={`/product/${p.slug}`}>
                            <h3 className="font-serif text-xl font-semibold text-[#10291F] mt-0.5 hover:underline">
                              {p.name}
                            </h3>
                          </Link>
                          <p className="text-sm text-[#292D29]/75 mt-2 line-clamp-2">{p.description}</p>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-4 mt-4 pt-3 border-t border-[#D8CEB9]/50">
                          <div className="flex items-baseline gap-2.5 tabular-nums">
                            <span className="text-lg font-semibold text-[#10291F]">{formatINR(p.price)}</span>
                            {p.originalPrice > p.price && (
                              <span className="text-sm text-[#292D29]/50 line-through">
                                {formatINR(p.originalPrice)}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => toggleWishlist(p._id)}
                              className="p-2.5 border border-[#D8CEB9] rounded-md hover:bg-[#EEECE1]"
                              aria-label="Wishlist"
                            >
                              <Heart className={`w-4 h-4 ${wishlisted ? 'fill-[#173D2C] text-[#173D2C]' : ''}`} />
                            </button>
                            <button
                              type="button"
                              disabled={p.stock <= 0}
                              onClick={() => addToCart(p, 1)}
                              className="px-4 py-2.5 bg-[#173D2C] text-[#F8F6EF] text-xs font-medium rounded-md hover:bg-[#10291F] inline-flex items-center gap-2"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" />
                              <span>{p.stock > 0 ? 'Add to Cart' : 'Out of Stock'}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => updateParam({ page: String(pagination.page - 1) })}
                  className="px-3 py-1.5 text-sm border border-[#D8CEB9] rounded-md bg-[#FFFFFF] disabled:opacity-40 hover:bg-[#EEECE1]"
                >
                  Prev
                </button>
                {Array.from({ length: pagination.totalPages }).map((_, idx) => {
                  const pNum = idx + 1;
                  return (
                    <button
                      key={pNum}
                      type="button"
                      onClick={() => updateParam({ page: String(pNum) })}
                      className={`w-9 h-9 text-sm rounded-md tabular-nums ${
                        pagination.page === pNum
                          ? 'bg-[#173D2C] text-[#F8F6EF] font-semibold'
                          : 'bg-[#FFFFFF] border border-[#D8CEB9] text-[#292D29] hover:bg-[#EEECE1]'
                      }`}
                    >
                      {pNum}
                    </button>
                  );
                })}
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => updateParam({ page: String(pagination.page + 1) })}
                  className="px-3 py-1.5 text-sm border border-[#D8CEB9] rounded-md bg-[#FFFFFF] disabled:opacity-40 hover:bg-[#EEECE1]"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MOBILE FILTER DRAWER */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex bg-[#10291F]/60 backdrop-blur-xs lg:hidden">
          <div className="w-80 max-w-[85vw] bg-[#FFFFFF] h-full overflow-y-auto p-6 shadow-2xl">
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="p-2 rounded-md hover:bg-[#EEECE1]"
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanel}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="mt-6 w-full py-2.5 bg-[#173D2C] text-[#F8F6EF] text-sm font-medium rounded-md"
            >
              Apply Filters ({pagination.total})
            </button>
          </div>
          <div className="flex-1" onClick={() => setMobileFilterOpen(false)} />
        </div>
      )}
    </div>
  );
}
