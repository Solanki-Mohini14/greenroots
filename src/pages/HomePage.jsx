import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Play,
  Users,
  Sprout,
  Package,
  Star,
  Award,
  Leaf,
  Headphones,
  ShieldCheck,
  X,
  Check,
  Copy,
} from 'lucide-react';
import { api } from '../services/api';
import { ProductCard } from '../components/ProductCard';
import { BotanicalImage } from '../components/BotanicalImage';
import { useToast } from '../context/ToastContext';

const HERO_IMG = '/src/assets/images/hero_botanical_living_1794837000064.jpg';
const STORY_IMG = '/src/assets/images/story_greenhouse_hands_1794836999485.jpg';
const OFFER_IMG = '/src/assets/images/offer_seed_packets_1794836999684.jpg';
const CARE_IMG = '/src/assets/images/prod_peace_lily_1794837002744.jpg';

export function HomePage() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeTab, setActiveTab] = useState('bestseller');
  const [stats, setStats] = useState({
    customerCount: 0,
    plantVarieties: 0,
    totalProducts: 0,
    averageRating: 4.8,
  });
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [catRes, prodRes, statsRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products?limit=24'),
          api.get('/stats'),
        ]);
        if (!active) return;
        setCategories(catRes.data.categories || []);
        setProducts(prodRes.data.products || []);
        if (statsRes.data.stats) setStats(statsRes.data.stats);
        setTestimonials(statsRes.data.testimonials || []);
      } catch {
        // handled smoothly by fallback empty states
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const filteredHighlights = products
    .filter((p) => {
      if (activeTab === 'bestseller') return p.isBestSeller;
      if (activeTab === 'newArrival') return p.isNewArrival;
      if (activeTab === 'trending') return p.isTrending;
      if (activeTab === 'seasonal') return p.isSeasonal;
      return true;
    })
    .slice(0, 4);

  const displayHighlights = filteredHighlights.length > 0 ? filteredHighlights : products.slice(0, 4);

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterSubmitting(true);
    try {
      const { data } = await api.post('/newsletter', { email: newsletterEmail });
      showToast(data.message, 'success');
      setNewsletterEmail('');
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to subscribe right now.', 'error');
    } finally {
      setNewsletterSubmitting(false);
    }
  };

  const copySeedCode = () => {
    navigator.clipboard?.writeText('SEED20');
    setCopiedCode(true);
    showToast('Coupon code SEED20 copied to clipboard.', 'success');
    setTimeout(() => setCopiedCode(false), 2500);
  };

  return (
    <div className="bg-[#F8F6EF]">
      {/* HERO SECTION */}
      <section className="relative min-h-[540px] lg:min-h-[620px] flex items-center overflow-hidden bg-[#10291F]">
        <img
          src={HERO_IMG}
          alt="Sunlit botanical living space filled with Monstera and indoor plants"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#10291F]/90 via-[#10291F]/65 to-[#10291F]/25" />

        <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 w-full flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-xl text-[#F8F6EF]"
          >
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[56px] font-semibold leading-[1.1] tracking-tight text-balance">
              Bring Nature Into Your Everyday Life.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#EEECE1]/90 leading-relaxed max-w-lg">
              Discover thoughtfully selected plants, premium seeds and everything you need to create your own green
              sanctuary.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/shop"
                className="px-6 py-3 bg-[#173D2C] hover:bg-[#1E4D38] text-[#F8F6EF] text-sm font-medium rounded-md border border-[#A0B49A]/30 transition-colors whitespace-nowrap"
              >
                Explore Collection
              </Link>
              <button
                type="button"
                onClick={() => setVideoOpen(true)}
                className="px-6 py-3 bg-[#F8F6EF]/10 hover:bg-[#F8F6EF]/20 backdrop-blur-xs text-[#F8F6EF] text-sm font-medium rounded-md border border-[#F8F6EF]/35 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Watch Video</span>
              </button>
            </div>
          </motion.div>

          <div className="hidden md:flex items-center justify-center w-28 h-28 rounded-full border border-[#D8CEB9]/50 bg-[#10291F]/65 backdrop-blur-xs text-center p-3 shrink-0">
            <div className="text-[#F8F6EF]">
              <span className="block font-serif text-lg font-semibold leading-none">100%</span>
              <span className="block text-[11px] text-[#A0B49A] mt-1 leading-tight">Organic &amp; Natural</span>
            </div>
          </div>
        </div>
      </section>

      {/* REAL DATABASE STATISTICS BAR */}
      <section className="bg-[#FFFFFF] border-b border-[#D8CEB9]/60">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-7">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:divide-x lg:divide-[#D8CEB9]/60">
            <div className="flex items-center gap-4 lg:pr-6">
              <div className="w-11 h-11 rounded-full bg-[#EEECE1] flex items-center justify-center shrink-0">
                <Users className="w-5 h-5 text-[#173D2C]" strokeWidth={1.75} />
              </div>
              <div>
                <p className="font-serif text-2xl font-semibold text-[#10291F] tabular-nums">
                  {stats.customerCount || 4}
                </p>
                <p className="text-xs text-[#292D29]/70">Registered Plant Lovers</p>
              </div>
            </div>

            <div className="flex items-center gap-4 lg:px-6">
              <div className="w-11 h-11 rounded-full bg-[#EEECE1] flex items-center justify-center shrink-0">
                <Sprout className="w-5 h-5 text-[#173D2C]" strokeWidth={1.75} />
              </div>
              <div>
                <p className="font-serif text-2xl font-semibold text-[#10291F] tabular-nums">
                  {stats.plantVarieties || 14}
                </p>
                <p className="text-xs text-[#292D29]/70">Plant &amp; Seed Varieties</p>
              </div>
            </div>

            <div className="flex items-center gap-4 lg:px-6">
              <div className="w-11 h-11 rounded-full bg-[#EEECE1] flex items-center justify-center shrink-0">
                <Package className="w-5 h-5 text-[#173D2C]" strokeWidth={1.75} />
              </div>
              <div>
                <p className="font-serif text-2xl font-semibold text-[#10291F] tabular-nums">
                  {stats.totalProducts || 18}
                </p>
                <p className="text-xs text-[#292D29]/70">Gardening Products</p>
              </div>
            </div>

            <div className="flex items-center gap-4 lg:pl-6">
              <div className="w-11 h-11 rounded-full bg-[#EEECE1] flex items-center justify-center shrink-0">
                <Star className="w-5 h-5 text-[#D97706]" strokeWidth={1.75} />
              </div>
              <div>
                <p className="font-serif text-2xl font-semibold text-[#10291F] tabular-nums">
                  {stats.averageRating}/5
                </p>
                <p className="text-xs text-[#292D29]/70">Customer Rating</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SHOP BY CATEGORY */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#10291F]">Shop By Category</h2>
            <p className="mt-1 text-sm text-[#292D29]/75">
              Explore our wide range of plants, seeds and gardening essentials.
            </p>
          </div>
          <Link
            to="/shop"
            className="text-sm font-medium text-[#173D2C] hover:text-[#10291F] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {categories.slice(0, 9).map((cat) => (
            <Link
              key={cat._id}
              to={`/shop?category=${cat.slug}`}
              className="group bg-[#FFFFFF] border border-[#D8CEB9]/70 rounded-lg overflow-hidden hover:-translate-y-0.5 hover:shadow-md transition-all"
            >
              <div className="aspect-[4/3] bg-[#EEECE1] overflow-hidden">
                <BotanicalImage
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 bg-[#FFFFFF]">
                <span className="text-sm font-medium text-[#10291F] truncate">{cat.name}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#173D2C]/70 group-hover:translate-x-0.5 transition-transform shrink-0" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* BRAND STORY + WHY CHOOSE GREENROOTS */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-xl overflow-hidden border border-[#D8CEB9]/80 shadow-xs">
          {/* Left Dark Botanical Story Panel */}
          <div className="lg:col-span-6 relative bg-[#10291F] text-[#F8F6EF] p-8 sm:p-10 lg:p-12 flex flex-col justify-between min-h-[340px]">
            <img
              src={STORY_IMG}
              alt="GreenRoots botanist potting indoor plants in conservatory"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-35"
            />
            <div className="relative z-10 max-w-md my-auto">
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold leading-tight text-balance">
                Grow Your Green Dreams
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#EEECE1]/90 leading-relaxed">
                At GreenRoots, we believe in the quiet restorative power of living foliage. We cultivate healthy
                conservatory plants, open-pollinated heirloom seeds, and enduring ceramic vessels in one thoughtful
                destination.
              </p>
              <Link
                to="/about"
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-[#F8F6EF] text-[#10291F] text-sm font-medium rounded-md hover:bg-[#EEECE1] transition-colors"
              >
                <span>Our Story</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right Why Choose GreenRoots 2x2 Grid */}
          <div className="lg:col-span-6 bg-[#EEECE1] p-8 sm:p-10 lg:p-12 grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-[#FFFFFF] border border-[#D8CEB9] flex items-center justify-center shrink-0">
                <Award className="w-5 h-5 text-[#173D2C]" strokeWidth={1.75} />
              </div>
              <div>
                <h3 className="font-sans text-sm font-semibold text-[#10291F]">Premium Quality</h3>
                <p className="text-xs text-[#292D29]/75 mt-1 leading-relaxed">
                  Hand-inspected foliage &amp; high-germination heirloom seeds.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-[#FFFFFF] border border-[#D8CEB9] flex items-center justify-center shrink-0">
                <Leaf className="w-5 h-5 text-[#173D2C]" strokeWidth={1.75} />
              </div>
              <div>
                <h3 className="font-sans text-sm font-semibold text-[#10291F]">Sustainable Products</h3>
                <p className="text-xs text-[#292D29]/75 mt-1 leading-relaxed">
                  Peat-free organic substrates and biodegradable packaging.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-[#FFFFFF] border border-[#D8CEB9] flex items-center justify-center shrink-0">
                <Headphones className="w-5 h-5 text-[#173D2C]" strokeWidth={1.75} />
              </div>
              <div>
                <h3 className="font-sans text-sm font-semibold text-[#10291F]">Expert Support</h3>
                <p className="text-xs text-[#292D29]/75 mt-1 leading-relaxed">
                  Personalized plant care library &amp; watering reminders.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-[#FFFFFF] border border-[#D8CEB9] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-[#173D2C]" strokeWidth={1.75} />
              </div>
              <div>
                <h3 className="font-sans text-sm font-semibold text-[#10291F]">Secure Shopping</h3>
                <p className="text-xs text-[#292D29]/75 mt-1 leading-relaxed">
                  Verified Razorpay, UPI, and Cash on Delivery protection.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CURATED PRODUCTS: BEST SELLERS / NEW ARRIVALS / TRENDING / SEASONAL */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#10291F]">
              {activeTab === 'bestseller'
                ? 'Best Sellers'
                : activeTab === 'newArrival'
                ? 'New Arrivals'
                : activeTab === 'trending'
                ? 'Trending Plants'
                : 'Seasonal Collections'}
            </h2>
            <p className="mt-1 text-sm text-[#292D29]/75">Most loved botanicals by our home gardening community.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center p-1 bg-[#EEECE1] rounded-lg border border-[#D8CEB9]/60">
              {[
                ['bestseller', 'Best Sellers'],
                ['newArrival', 'New Arrivals'],
                ['trending', 'Trending'],
                ['seasonal', 'Seasonal'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    activeTab === key
                      ? 'bg-[#173D2C] text-[#F8F6EF]'
                      : 'text-[#292D29]/80 hover:text-[#10291F]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <Link
              to="/shop"
              className="ml-2 text-sm font-medium text-[#173D2C] hover:text-[#10291F] inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>View All</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 rounded-lg bg-[#EEECE1] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayHighlights.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* SPECIAL OFFER BANNER */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="relative rounded-xl overflow-hidden bg-[#10291F] text-[#F8F6EF] border border-[#173D2C]">
          <img
            src={OFFER_IMG}
            alt="Heirloom kraft seed packets and brass trowel"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="relative z-10 px-6 sm:px-10 lg:px-14 py-10 lg:py-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-xs font-medium uppercase tracking-widest text-[#A0B49A]">Seasonal Harvest Offer</p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold mt-2 text-balance">
                Get 20% Off on All Seeds
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#EEECE1]/85">
                Grow more, save more. Apply code <span className="font-mono font-semibold text-[#F8F6EF]">SEED20</span>{' '}
                at checkout on heirloom flower, vegetable, and fruit seeds.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/shop?type=seed"
                  className="px-5 py-2.5 bg-[#F8F6EF] text-[#10291F] text-sm font-medium rounded-md hover:bg-[#EEECE1] transition-colors"
                >
                  Shop Seeds Now
                </Link>
                <button
                  type="button"
                  onClick={copySeedCode}
                  className="px-4 py-2.5 bg-[#173D2C] hover:bg-[#1E4D38] text-[#F8F6EF] text-sm font-mono rounded-md border border-[#A0B49A]/40 inline-flex items-center gap-2 transition-colors"
                >
                  {copiedCode ? <Check className="w-4 h-4 text-[#A0B49A]" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedCode ? 'Copied SEED20' : 'Copy SEED20'}</span>
                </button>
              </div>
            </div>

            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#F8F6EF] text-[#10291F] flex flex-col items-center justify-center shrink-0 shadow-lg border-4 border-[#D8CEB9]">
              <span className="font-serif text-2xl font-bold leading-none tabular-nums">20%</span>
              <span className="text-xs font-semibold uppercase tracking-wider mt-0.5">OFF</span>
            </div>
          </div>
        </div>
      </section>

      {/* PLANT CARE ASSISTANT + NEWSLETTER */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Plant Care Assistant Card */}
          <div className="bg-[#FFFFFF] border border-[#D8CEB9]/80 rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
            <div className="w-full sm:w-44 aspect-[4/3] sm:aspect-square rounded-lg overflow-hidden bg-[#EEECE1] shrink-0">
              <BotanicalImage src={CARE_IMG} alt="Plant Care Assistant" />
            </div>
            <div className="flex-1">
              <h3 className="font-serif text-2xl font-semibold text-[#10291F]">Plant Care Assistant</h3>
              <p className="mt-2 text-sm text-[#292D29]/75 leading-relaxed">
                Access curated watering schedules, sunlight guides, and build your personal My Garden tracker with
                automated reminders.
              </p>
              <Link
                to="/plant-care"
                className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 bg-[#173D2C] text-[#F8F6EF] text-sm font-medium rounded-md hover:bg-[#10291F] transition-colors"
              >
                <span>Open Plant Care</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Newsletter Card */}
          <div className="bg-[#EEECE1] border border-[#D8CEB9]/80 rounded-xl p-6 sm:p-8 flex flex-col justify-center">
            <h3 className="font-serif text-2xl font-semibold text-[#10291F]">Join Our Newsletter</h3>
            <p className="mt-2 text-sm text-[#292D29]/75 leading-relaxed">
              Receive seasonal sowing calendars, conservatory care notes, and early access to rare botanical arrivals.
            </p>
            <form onSubmit={handleNewsletter} className="mt-5 flex flex-col sm:flex-row gap-2.5">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 px-4 py-2.5 bg-[#FFFFFF] border border-[#D8CEB9] rounded-md text-sm focus:outline-none focus:border-[#173D2C]"
              />
              <button
                type="submit"
                disabled={newsletterSubmitting}
                className="px-6 py-2.5 bg-[#173D2C] hover:bg-[#10291F] disabled:opacity-60 text-[#F8F6EF] text-sm font-medium rounded-md transition-colors whitespace-nowrap"
              >
                {newsletterSubmitting ? 'Subscribing...' : 'Subscribe'}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* REAL VERIFIED TESTIMONIALS */}
      {testimonials.length > 0 && (
        <section className="bg-[#FFFFFF] border-t border-[#D8CEB9]/60 py-14">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#10291F]">
                From Our Growers &amp; Homes
              </h2>
              <p className="mt-1 text-sm text-[#292D29]/75">Verified customer reviews from recent deliveries.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {testimonials.slice(0, 4).map((rev) => (
                <blockquote
                  key={rev._id}
                  className="bg-[#F8F6EF] border border-[#D8CEB9]/70 rounded-lg p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-1 text-[#D97706] mb-2">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm font-semibold text-[#10291F] mb-1.5">{rev.title}</p>
                    <p className="text-xs text-[#292D29]/80 leading-relaxed">“{rev.comment}”</p>
                  </div>
                  <footer className="pt-3 border-t border-[#D8CEB9]/60 text-xs text-[#292D29]/75">
                    <span className="font-semibold text-[#10291F]">{rev.userName}</span>
                    {rev.userLocation ? ` · ${rev.userLocation}` : ''}
                    {rev.productName ? <div className="text-[11px] text-[#173D2C] mt-0.5">{rev.productName}</div> : null}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* NURSERY VIDEO TOUR MODAL */}
      {videoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10291F]/75 backdrop-blur-xs p-4">
          <div className="bg-[#F8F6EF] border border-[#D8CEB9] rounded-xl max-w-2xl w-full overflow-hidden shadow-2xl">
            <div className="px-6 py-4 bg-[#FFFFFF] border-b border-[#D8CEB9] flex items-center justify-between">
              <h3 className="font-serif text-xl font-semibold text-[#10291F]">Inside the GreenRoots Conservatory</h3>
              <button
                type="button"
                onClick={() => setVideoOpen(false)}
                className="p-2 rounded-md hover:bg-[#EEECE1]"
                aria-label="Close conservatory tour"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="relative aspect-video bg-[#10291F]">
              <img
                src={STORY_IMG}
                alt="GreenRoots Greenhouse Tour"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#10291F]/90 via-transparent to-transparent flex flex-col justify-end p-6 text-[#F8F6EF]">
                <p className="font-serif text-2xl font-semibold">Acclimated for Modern Homes</p>
                <p className="text-sm text-[#EEECE1]/85 mt-1 max-w-lg">
                  Every plant spends 14 days in calibrated indoor light before shipping in breathable moisture-lock
                  packaging.
                </p>
                <div className="mt-4 flex gap-3">
                  <Link
                    to="/shop"
                    onClick={() => setVideoOpen(false)}
                    className="px-4 py-2 bg-[#F8F6EF] text-[#10291F] text-xs font-semibold rounded-md"
                  >
                    Browse All Plants
                  </Link>
                  <Link
                    to="/about"
                    onClick={() => setVideoOpen(false)}
                    className="px-4 py-2 border border-[#F8F6EF]/40 text-[#F8F6EF] text-xs font-medium rounded-md"
                  >
                    Read Our Story
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
