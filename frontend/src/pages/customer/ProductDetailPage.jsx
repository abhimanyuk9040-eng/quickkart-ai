import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Clock,
  ShieldCheck,
  RefreshCw,
  Star,
  Heart,
  Minus,
  Plus,
  ShoppingCart,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { resolveImageUrl } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { formatPrice, formatDate } from '../../utils/formatters';
import ProductCard from '../../components/ProductCard';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { getItemQuantity, addItem, updateQuantity } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/products/${id}`);
      setProduct(data.product);
      setSimilar(data.similar || []);
      setReviews(data.reviews || []);
    } catch {
      setProduct(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      setSubmittingReview(true);
      await api.post(`/products/${product.id}/reviews`, reviewForm);
      toast.success('Thank you for your review!');
      setReviewForm({ rating: 5, title: '', comment: '' });
      await loadProduct();
    } catch (err) {
      toast.error(err.userMessage || 'Could not submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid md:grid-cols-2 gap-8">
        <div className="aspect-square rounded-3xl shimmer" />
        <div className="space-y-4">
          <div className="h-6 w-1/3 rounded-full shimmer" />
          <div className="h-10 w-3/4 rounded-full shimmer" />
          <div className="h-24 w-full rounded-2xl shimmer" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-extrabold text-[#111111]">Product not found</h2>
        <Link to="/products" className="mt-4 inline-block px-6 py-2.5 rounded-xl bg-[#111111] text-[#F7D51D] font-bold text-sm">
          Back to Shop
        </Link>
      </div>
    );
  }

  const qty = getItemQuantity(product.id);
  const saved = isWishlisted(product.id);
  const outOfStock = product.stock_quantity <= 0;
  const discount = Math.round(Number(product.discount_percent) || 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <div className="flex items-center gap-1.5 text-xs text-neutral-500 mb-5 flex-wrap">
        <Link to="/" className="hover:text-[#111111]">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to={`/category/${product.category_slug}`} className="hover:text-[#111111]">
          {product.category_name}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#111111] font-bold truncate">{product.name}</span>
      </div>

      <div className="bg-white rounded-3xl border border-neutral-200/70 p-5 sm:p-8 shadow-card grid md:grid-cols-12 gap-8">
        {/* Image column */}
        <div className="md:col-span-5 relative">
          {discount > 0 && (
            <span className="absolute top-4 left-4 z-10 bg-[#0C831F] text-white text-xs font-extrabold px-3 py-1 rounded-full shadow-sm">
              {discount}% OFF
            </span>
          )}
          <div className="aspect-square rounded-3xl bg-[#F7F7F7] border border-neutral-100 overflow-hidden p-4 flex items-center justify-center">
            <img
              src={resolveImageUrl(product.image_url)}
              alt={product.name}
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        {/* Details column */}
        <div className="md:col-span-7 flex flex-col">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-extrabold uppercase tracking-wider text-neutral-500">
              {product.brand}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0C831F] bg-emerald-50 px-2.5 py-0.5 rounded-full">
              <Clock className="w-3 h-3" /> 10 MINS Delivery
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full">
              <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> {Number(product.rating_avg).toFixed(1)} ({product.rating_count})
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] mt-2 leading-tight">
            {product.name}
          </h1>
          <p className="text-sm font-semibold text-neutral-500 mt-1">{product.unit}</p>

          <div className="mt-5 p-4 rounded-2xl bg-[#F7F7F7] flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="text-3xl font-extrabold text-[#111111]">
                  {formatPrice(product.price)}
                </span>
                {Number(product.original_price) > Number(product.price) && (
                  <span className="text-base text-neutral-400 line-through font-semibold">
                    {formatPrice(product.original_price)}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-neutral-500 mt-0.5">(Inclusive of all taxes)</p>
            </div>

            <span
              className={`text-xs font-extrabold px-3 py-1 rounded-full ${
                outOfStock
                  ? 'bg-red-100 text-red-700'
                  : product.stock_quantity <= product.low_stock_threshold
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-emerald-100 text-[#0C831F]'
              }`}
            >
              {outOfStock
                ? 'Out of Stock'
                : `${product.stock_quantity} available in stock`}
            </span>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 mt-6">
            {qty === 0 ? (
              <button
                disabled={outOfStock}
                onClick={() => {
                  if (!isAuthenticated) return navigate('/login');
                  if (user?.role === 'customer') addItem(product.id, 1);
                }}
                className={`flex-1 min-w-[200px] h-12 rounded-2xl font-extrabold text-sm inline-flex items-center justify-center gap-2 transition shadow-sm ${
                  outOfStock
                    ? 'bg-neutral-200 text-neutral-500 cursor-not-allowed'
                    : 'bg-[#0C831F] hover:bg-[#096918] text-white'
                }`}
              >
                <ShoppingCart className="w-4 h-4" />
                {outOfStock ? 'Currently Unavailable' : 'Add to Cart'}
              </button>
            ) : (
              <div className="flex-1 min-w-[200px] h-12 rounded-2xl bg-[#0C831F] text-white flex items-center justify-between px-4 font-extrabold shadow-sm">
                <button
                  onClick={() => updateQuantity(product.id, qty - 1)}
                  className="p-2 hover:bg-[#096918] rounded-xl transition"
                >
                  <Minus className="w-4 h-4" strokeWidth={3} />
                </button>
                <span className="text-base">{qty} in cart</span>
                <button
                  onClick={() => updateQuantity(product.id, qty + 1)}
                  className="p-2 hover:bg-[#096918] rounded-xl transition"
                >
                  <Plus className="w-4 h-4" strokeWidth={3} />
                </button>
              </div>
            )}

            <button
              onClick={() => {
                if (!isAuthenticated) return navigate('/login');
                toggleWishlist(product.id);
              }}
              className={`h-12 px-5 rounded-2xl border font-bold text-sm inline-flex items-center gap-2 transition ${
                saved
                  ? 'border-red-200 bg-red-50 text-red-600'
                  : 'border-neutral-300 bg-white text-[#111111] hover:border-[#111111]'
              }`}
            >
              <Heart className={`w-4 h-4 ${saved ? 'fill-red-500 text-red-500' : ''}`} />
              {saved ? 'Saved' : 'Wishlist'}
            </button>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-extrabold text-[#111111] mb-1.5">Product Description</h3>
            <p className="text-sm text-neutral-600 leading-relaxed">{product.description}</p>
          </div>

          <div className="mt-6 grid sm:grid-cols-2 gap-3 pt-5 border-t border-neutral-100">
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#FFF9D6]">
              <ShieldCheck className="w-5 h-5 text-[#111111] shrink-0" />
              <div className="text-xs">
                <p className="font-bold text-[#111111]">Quality Guaranteed</p>
                <p className="text-neutral-600">Fresh stock inspected every morning</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-emerald-50">
              <RefreshCw className="w-5 h-5 text-[#0C831F] shrink-0" />
              <div className="text-xs">
                <p className="font-bold text-[#111111]">Easy Replacement</p>
                <p className="text-neutral-600">Instant refund if damaged on arrival</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-10 grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-3xl border border-neutral-200/70 p-6 shadow-card h-fit">
          <h3 className="text-lg font-extrabold text-[#111111] mb-4">Write a Review</h3>
          <form onSubmit={handleReviewSubmit} className="space-y-3">
            <div>
              <label className="text-xs font-bold text-neutral-500 block mb-1.5">Your Rating</label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    type="button"
                    key={n}
                    onClick={() => setReviewForm((f) => ({ ...f, rating: n }))}
                    className="p-1"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        n <= reviewForm.rating
                          ? 'fill-[#F7D51D] text-[#F7D51D]'
                          : 'text-neutral-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              placeholder="Short headline (optional)"
              value={reviewForm.title}
              onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F7D51D]"
            />
            <textarea
              rows={3}
              placeholder="Share what you liked about this product..."
              value={reviewForm.comment}
              onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F7D51D]"
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="w-full py-2.5 rounded-xl bg-[#111111] text-[#F7D51D] font-bold text-sm hover:bg-neutral-800 transition"
            >
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 bg-white rounded-3xl border border-neutral-200/70 p-6 shadow-card">
          <h3 className="text-lg font-extrabold text-[#111111] mb-4">
            Customer Reviews ({reviews.length})
          </h3>
          {reviews.length === 0 ? (
            <p className="text-sm text-neutral-500">No reviews yet. Be the first to review this product!</p>
          ) : (
            <div className="space-y-4">
              {reviews.map((r) => (
                <div key={r.id} className="pb-4 border-b border-neutral-100 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 bg-[#0C831F] text-white text-[11px] font-bold px-2 py-0.5 rounded-md">
                        {r.rating} <Star className="w-2.5 h-2.5 fill-white" />
                      </span>
                      <span className="text-sm font-bold text-[#111111]">{r.title || 'Verified Purchase'}</span>
                    </div>
                    <span className="text-[11px] text-neutral-400">{formatDate(r.created_at)}</span>
                  </div>
                  {r.comment && <p className="text-sm text-neutral-600 mt-1.5">{r.comment}</p>}
                  <p className="text-[11px] font-semibold text-neutral-400 mt-1">— {r.user_name}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Similar Products */}
      {similar.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-extrabold text-[#111111] mb-4">Similar Products</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {similar.slice(0, 5).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
