import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, SearchX, ChevronRight } from 'lucide-react';
import api, { resolveImageUrl } from '../../services/api';
import ProductCard from '../../components/ProductCard';
import { ProductCardSkeleton } from '../../components/Skeletons';
import EmptyState from '../../components/EmptyState';

export default function ProductListingPage({ isSearch = false }) {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  const q = searchParams.get('q') || '';
  const sort = searchParams.get('sort') || 'featured';
  const brand = searchParams.get('brand') || '';
  const inStock = searchParams.get('inStock') === 'true';
  const popular = searchParams.get('popular') === 'true';
  const bestseller = searchParams.get('bestseller') === 'true';
  const recommended = searchParams.get('recommended') === 'true';
  const discounted = searchParams.get('discounted') === 'true';

  useEffect(() => {
    api
      .get('/categories')
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        const params = { sort, limit: 60 };
        if (slug) params.category = slug;
        if (q) params.search = q;
        if (brand) params.brand = brand;
        if (inStock) params.inStock = 'true';
        if (popular) params.popular = 'true';
        if (bestseller) params.bestseller = 'true';
        if (recommended) params.recommended = 'true';
        if (discounted) params.discounted = 'true';

        const { data } = await api.get('/products', { params });
        if (!active) return;
        setProducts(data.products || []);
        setBrands(data.brands || []);
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [slug, q, sort, brand, inStock, popular, bestseller, recommended, discounted]);

  const activeCategory = categories.find((c) => c.slug === slug);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value) next.delete(key);
    else next.set(key, value);
    setSearchParams(next);
  };

  const title = isSearch
    ? q
      ? `Search results for "${q}"`
      : 'Search Products'
    : activeCategory
    ? activeCategory.name
    : discounted
    ? 'Discount Offers'
    : popular
    ? 'Popular Products'
    : bestseller
    ? 'Best-Selling Products'
    : recommended
    ? 'Recommended for You'
    : 'All Products';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-xs text-neutral-500 mb-4">
        <Link to="/" className="hover:text-[#111111]">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/categories" className="hover:text-[#111111]">Shop</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#111111] font-bold">{title}</span>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Category sidebar */}
        <aside className="lg:col-span-3 hidden lg:block">
          <div className="bg-white rounded-3xl border border-neutral-200/70 p-3 sticky top-24 shadow-card">
            <p className="text-xs font-extrabold uppercase tracking-wider text-neutral-400 px-3 py-2">
              Categories
            </p>
            <div className="space-y-1 max-h-[70vh] overflow-y-auto pr-1">
              <Link
                to="/products"
                className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition ${
                  !slug && !isSearch
                    ? 'bg-[#F7D51D] text-[#111111]'
                    : 'text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                <span>All Products</span>
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/category/${cat.slug}`}
                  className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-bold transition ${
                    slug === cat.slug
                      ? 'bg-[#F7D51D] text-[#111111]'
                      : 'text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  <img
                    src={resolveImageUrl(cat.image_url)}
                    alt={cat.name}
                    className="w-7 h-7 rounded-lg object-contain bg-[#F7F7F7]"
                  />
                  <span className="truncate flex-1">{cat.name}</span>
                  <span className="text-[10px] opacity-60">{cat.product_count}</span>
                </Link>
              ))}
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          <div className="bg-white rounded-3xl border border-neutral-200/70 p-4 sm:p-5 mb-5 shadow-card">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#111111]">{title}</h1>
                <p className="text-xs text-neutral-500 mt-0.5">
                  {loading ? 'Loading products...' : `${products.length} product(s) found`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-neutral-500 mr-1">
                  <SlidersHorizontal className="w-3.5 h-3.5" /> Filter:
                </span>

                <select
                  value={brand}
                  onChange={(e) => updateParam('brand', e.target.value)}
                  className="h-9 px-3 rounded-xl border border-neutral-200 bg-[#F7F7F7] text-xs font-bold text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#F7D51D]"
                >
                  <option value="">All Brands</option>
                  {brands.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>

                <label className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-neutral-200 bg-[#F7F7F7] text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStock}
                    onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : '')}
                    className="accent-[#0C831F]"
                  />
                  In Stock
                </label>

                <select
                  value={sort}
                  onChange={(e) => updateParam('sort', e.target.value)}
                  className="h-9 px-3 rounded-xl border border-neutral-200 bg-[#F7F7F7] text-xs font-bold text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#F7D51D]"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="discount">Highest Discount</option>
                  <option value="rating">Top Rated</option>
                  <option value="newest">Newest First</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
              {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No matching products found"
              description={
                q
                  ? `We couldn't find anything matching "${q}". Try a different keyword or browse our categories.`
                  : 'Try clearing some filters to see more products.'
              }
              actionLabel="Browse All Products"
              actionTo="/products"
            />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
