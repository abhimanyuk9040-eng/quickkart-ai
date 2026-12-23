import { Link, useNavigate } from 'react-router-dom';
import { Heart, Minus, Plus, Clock } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { resolveImageUrl } from '../services/api';
import { formatPrice } from '../utils/formatters';

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { getItemQuantity, addItem, updateQuantity } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const qty = getItemQuantity(product.id);
  const saved = isWishlisted(product.id);
  const discount = Math.round(Number(product.discount_percent) || 0);
  const outOfStock = Number(product.stock_quantity) <= 0;
  const lowStock = !outOfStock && Number(product.stock_quantity) <= Number(product.low_stock_threshold || 10);

  const handleAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (user?.role !== 'customer') return;
    await addItem(product.id, 1);
  };

  const handleInc = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await updateQuantity(product.id, qty + 1);
  };

  const handleDec = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await updateQuantity(product.id, qty - 1);
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    await toggleWishlist(product.id);
  };

  return (
    <Link
      to={`/product/${product.id}`}
      className="group bg-white rounded-2xl border border-neutral-200/70 hover:border-[#F7D51D] p-3 flex flex-col shadow-card hover:shadow-card-hover transition-all duration-200 relative"
    >
      {/* Discount badge */}
      {discount > 0 && (
        <span className="absolute top-2.5 left-2.5 z-10 bg-[#0C831F] text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md tracking-wide shadow-sm">
          {discount}% OFF
        </span>
      )}

      {/* Wishlist button */}
      <button
        type="button"
        onClick={handleWishlist}
        aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
        className="absolute top-2.5 right-2.5 z-10 w-7 h-7 rounded-full bg-white/90 backdrop-blur border border-neutral-200 flex items-center justify-center hover:scale-110 transition shadow-sm"
      >
        <Heart
          className={`w-3.5 h-3.5 transition ${
            saved ? 'fill-red-500 text-red-500' : 'text-neutral-400 group-hover:text-neutral-700'
          }`}
        />
      </button>

      {/* Product image */}
      <div className="w-full aspect-square rounded-xl overflow-hidden bg-[#F7F7F7] mb-2.5 relative">
        <img
          src={resolveImageUrl(product.image_url)}
          alt={product.name}
          loading="lazy"
          className={`w-full h-full object-contain group-hover:scale-105 transition-transform duration-300 ${
            outOfStock ? 'opacity-45 grayscale' : ''
          }`}
        />
        {outOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/40">
            <span className="bg-[#111111] text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
              OUT OF STOCK
            </span>
          </div>
        )}
      </div>

      {/* Delivery tag */}
      <div className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0C831F] bg-emerald-50 w-fit px-1.5 py-0.5 rounded mb-1.5">
        <Clock className="w-2.5 h-2.5" />
        10 MINS
      </div>

      {/* Brand + title */}
      <p className="text-[11px] font-semibold text-neutral-400 truncate">{product.brand}</p>
      <h3 className="text-[13px] font-bold text-[#111111] leading-snug line-clamp-2 min-h-[2.35rem]">
        {product.name}
      </h3>
      <div className="flex items-center justify-between mt-1">
        <span className="text-xs font-medium text-neutral-500">{product.unit}</span>
        {lowStock && (
          <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">
            Only {product.stock_quantity} left
          </span>
        )}
      </div>

      {/* Price + ADD CTA */}
      <div className="flex items-center justify-between gap-2 mt-auto pt-3">
        <div className="leading-tight">
          <div className="text-sm font-extrabold text-[#111111]">{formatPrice(product.price)}</div>
          {Number(product.original_price) > Number(product.price) && (
            <div className="text-[11px] text-neutral-400 line-through">
              {formatPrice(product.original_price)}
            </div>
          )}
        </div>

        {qty === 0 ? (
          <button
            type="button"
            disabled={outOfStock}
            onClick={handleAdd}
            className={`px-4 h-8 rounded-lg text-xs font-extrabold tracking-wide border transition ${
              outOfStock
                ? 'bg-neutral-100 text-neutral-400 border-neutral-200 cursor-not-allowed'
                : 'bg-[#F7FBF7] text-[#0C831F] border-[#0C831F]/40 hover:bg-[#0C831F] hover:text-white hover:border-[#0C831F]'
            }`}
          >
            ADD
          </button>
        ) : (
          <div
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            className="inline-flex items-center bg-[#0C831F] text-white rounded-lg h-8 overflow-hidden shadow-sm"
          >
            <button
              type="button"
              onClick={handleDec}
              className="px-2 h-full hover:bg-[#096918] transition flex items-center"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3.5 h-3.5" strokeWidth={2.8} />
            </button>
            <span className="px-1.5 text-xs font-extrabold min-w-[20px] text-center">{qty}</span>
            <button
              type="button"
              onClick={handleInc}
              className="px-2 h-full hover:bg-[#096918] transition flex items-center"
              aria-label="Increase quantity"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2.8} />
            </button>
          </div>
        )}
      </div>
    </Link>
  );
}
