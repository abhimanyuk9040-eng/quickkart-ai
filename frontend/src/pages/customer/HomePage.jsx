import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Zap,
  Clock,
  ArrowRight,
  Tag,
  Sparkles,
  Flame,
  TrendingUp,
  BadgePercent,
  PackagePlus,
} from 'lucide-react';
import api, { resolveImageUrl } from '../../services/api';
import ProductCard from '../../components/ProductCard';
import { CategorySkeleton, ProductCardSkeleton } from '../../components/Skeletons';
import { useLocationContext } from '../../context/LocationContext';

function ProductShelf({ title, subtitle, icon: Icon, products, viewAllTo, loading }) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-10">
      <div className="flex items-end justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#F7D51D] flex items-center justify-center shadow-sm shrink-0">
            <Icon className="w-4 h-4 text-[#111111]" strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#111111] leading-tight">
              {title}
            </h2>
            {subtitle && <p className="text-xs text-neutral-500">{subtitle}</p>}
          </div>
        </div>
        {viewAllTo && (
          <Link
            to={viewAllTo}
            className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0C831F] hover:text-[#096918] transition shrink-0"
          >
            See All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => <ProductCardSkeleton key={i} />)
          : products.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
    </section>
  );
}

export default function HomePage() {
  const { location } = useLocationContext();
  const [categories, setCategories] = useState([]);
  const [popular, setPopular] = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [discounted, setDiscounted] = useState([]);
  const [recent, setRecent] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        const [catRes, popRes, bestRes, recRes, discRes, newRes, coupRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products', { params: { popular: 'true', limit: 10 } }),
          api.get('/products', { params: { bestseller: 'true', limit: 10 } }),
          api.get('/products', { params: { recommended: 'true', limit: 10 } }),
          api.get('/products', { params: { discounted: 'true', sort: 'discount', limit: 10 } }),
          api.get('/products', { params: { sort: 'newest', limit: 10 } }),
          api.get('/coupons'),
        ]);
        if (!active) return;
        setCategories(catRes.data.categories || []);
        setPopular(popRes.data.products || []);
        setBestsellers(bestRes.data.products || []);
        setRecommended(recRes.data.products || []);
        setDiscounted(discRes.data.products || []);
        setRecent(newRes.data.products || []);
        setCoupons(coupRes.data.coupons || []);
      } catch (err) {
        if (active) setError(err.userMessage || 'Unable to load store catalog.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="pb-10">
      {/* Hero Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-5">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#F7D51D] via-[#F9DF4D] to-[#EBC400] border border-black/5 shadow-card">
          <div className="absolute -right-20 -top-24 w-80 h-80 rounded-full bg-white/25 blur-2xl pointer-events-none" />
          <div className="absolute left-1/2 -bottom-24 w-72 h-72 rounded-full bg-[#111111]/5 blur-2xl pointer-events-none" />

          <div className="relative z-10 px-6 sm:px-10 py-8 sm:py-12 grid md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 bg-[#111111] text-[#F7D51D] px-3.5 py-1.5 rounded-full text-xs font-extrabold tracking-wide shadow-sm">
                <Zap className="w-3.5 h-3.5 fill-[#F7D51D]" />
                Delivering to {location.label} in {location.eta} mins
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-[#111111] leading-[1.08] tracking-tight">
                Fresh groceries at your door in <span className="text-[#0C831F]">10 minutes</span>.
              </h1>
              <p className="text-sm sm:text-base text-neutral-800 max-w-xl font-medium">
                Farm-fresh produce, chilled dairy, crispy snacks, and daily essentials picked from dark stores near you.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#111111] text-[#F7D51D] font-extrabold text-sm hover:bg-neutral-800 transition shadow-md"
                >
                  Shop Now <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/categories"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/90 hover:bg-white text-[#111111] font-extrabold text-sm border border-black/10 transition"
                >
                  Browse 12 Categories
                </Link>
              </div>
            </div>

            <div className="md:col-span-5 grid grid-cols-2 gap-3">
              {[
                { label: 'Fresh Harvest', sub: 'Up to 30% Off', emoji: '🥭', to: '/category/fruits-vegetables', bg: 'bg-white' },
                { label: 'Morning Dairy', sub: 'Chilled in 10m', emoji: '🥛', to: '/category/dairy-bread-eggs', bg: 'bg-[#FFFDF0]' },
                { label: 'Party Snacks', sub: 'Grab & Munch', emoji: '🍿', to: '/category/snacks-munchies', bg: 'bg-[#FFFDF0]' },
                { label: 'Cold Drinks', sub: 'Ice-Cold Sips', emoji: '🧃', to: '/category/cold-drinks-juices', bg: 'bg-white' },
              ].map((card) => (
                <Link
                  key={card.label}
                  to={card.to}
                  className={`${card.bg} rounded-2xl p-4 border border-black/5 hover:scale-[1.03] transition shadow-sm flex flex-col justify-between`}
                >
                  <span className="text-3xl">{card.emoji}</span>
                  <div className="mt-3">
                    <p className="text-sm font-extrabold text-[#111111]">{card.label}</p>
                    <p className="text-[11px] font-semibold text-[#0C831F]">{card.sub}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-6">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-900 font-medium">
            {error} Make sure the backend server and MySQL database (`quickkart_db`) are running.
          </div>
        </div>
      )}

      {/* Coupons / Promo Strip */}
      {coupons.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-6">
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {coupons.map((c) => (
              <div
                key={c.id}
                className="shrink-0 bg-[#111111] text-white rounded-2xl px-4 py-3 flex items-center gap-3 min-w-[240px]"
              >
                <div className="w-9 h-9 rounded-xl bg-[#F7D51D] text-[#111111] flex items-center justify-center shrink-0">
                  <Tag className="w-4 h-4" strokeWidth={2.5} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#F7D51D] tracking-wide">{c.code}</p>
                  <p className="text-[11px] text-neutral-300 truncate">{c.title}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-10">
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#111111]">Shop by Category</h2>
            <p className="text-xs text-neutral-500">Everything you need, neatly organized</p>
          </div>
          <Link
            to="/categories"
            className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0C831F] hover:text-[#096918]"
          >
            All Categories <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 sm:gap-4">
          {loading
            ? Array.from({ length: 12 }).map((_, i) => <CategorySkeleton key={i} />)
            : categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/category/${cat.slug}`}
                  className="group flex flex-col items-center text-center"
                >
                  <div className="w-full aspect-square rounded-2xl overflow-hidden bg-white border border-neutral-200/70 group-hover:border-[#F7D51D] group-hover:shadow-card-hover transition p-1.5">
                    <img
                      src={resolveImageUrl(cat.image_url)}
                      alt={cat.name}
                      className="w-full h-full object-contain rounded-xl group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <p className="mt-2 text-xs font-bold text-[#111111] leading-tight line-clamp-2">
                    {cat.name}
                  </p>
                  <span className="text-[10px] text-neutral-400 font-medium">
                    {cat.product_count} items
                  </span>
                </Link>
              ))}
        </div>
      </section>

      {/* Secondary Promo Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-10">
        <div className="grid md:grid-cols-2 gap-4">
          <Link
            to="/products?discounted=true"
            className="rounded-3xl bg-gradient-to-r from-[#0C831F] to-[#13A02A] text-white p-6 flex items-center justify-between hover:shadow-card-hover transition overflow-hidden relative"
          >
            <div className="space-y-1.5 z-10">
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded-full">
                <Clock className="w-3 h-3" /> Super Saver Deals
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold">Up to 30% OFF Daily Essentials</h3>
              <p className="text-xs text-emerald-100">Fresh fruits, atta, oils & household packs</p>
            </div>
            <span className="text-6xl shrink-0">🛒</span>
          </Link>

          <Link
            to="/category/snacks-munchies"
            className="rounded-3xl bg-gradient-to-r from-[#111111] to-[#262626] text-white p-6 flex items-center justify-between hover:shadow-card-hover transition overflow-hidden relative"
          >
            <div className="space-y-1.5 z-10">
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider bg-[#F7D51D] text-[#111111] px-2.5 py-1 rounded-full">
                <Sparkles className="w-3 h-3" /> Midnight Cravings
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold">Snacks & Chilled Drinks</h3>
              <p className="text-xs text-neutral-300">Delivered chilled right to your couch</p>
            </div>
            <span className="text-6xl shrink-0">🥤</span>
          </Link>
        </div>
      </section>

      <ProductShelf
        title="Popular Products"
        subtitle="Most ordered right now in your neighborhood"
        icon={Flame}
        products={popular.slice(0, 5)}
        viewAllTo="/products?popular=true"
        loading={loading}
      />

      <ProductShelf
        title="Best-Selling Products"
        subtitle="Customer favourites stocked fresh daily"
        icon={TrendingUp}
        products={bestsellers.slice(0, 5)}
        viewAllTo="/products?bestseller=true"
        loading={loading}
      />

      <ProductShelf
        title="Discount Offers"
        subtitle="Biggest savings across categories"
        icon={BadgePercent}
        products={discounted.slice(0, 5)}
        viewAllTo="/products?discounted=true"
        loading={loading}
      />

      <ProductShelf
        title="Recommended for You"
        subtitle="Hand-picked essentials matching your basket"
        icon={Sparkles}
        products={recommended.slice(0, 5)}
        viewAllTo="/products?recommended=true"
        loading={loading}
      />

      <ProductShelf
        title="Recently Added"
        subtitle="Fresh arrivals just stocked at the dark store"
        icon={PackagePlus}
        products={recent.slice(0, 5)}
        viewAllTo="/products?sort=newest"
        loading={loading}
      />
    </div>
  );
}
