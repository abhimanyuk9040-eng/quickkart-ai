import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Minus, Plus, Trash2, Tag, ArrowRight, Sparkles } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api, { resolveImageUrl } from '../../services/api';
import { formatPrice } from '../../utils/formatters';
import EmptyState from '../../components/EmptyState';

export default function CartPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { cart, updateQuantity, removeItem, applyCoupon } = useCart();
  const [coupons, setCoupons] = useState([]);
  const [couponCode, setCouponCode] = useState('');

  useEffect(() => {
    api
      .get('/coupons')
      .then(({ data }) => setCoupons(data.coupons || []))
      .catch(() => {});
  }, []);

  if (!isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <EmptyState
          icon={ShoppingBag}
          title="Sign in to view your cart"
          description="Keep your groceries synced across devices and unlock exclusive coupon codes."
          actionLabel="Login / Sign Up"
          actionTo="/login"
        />
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <EmptyState
          icon={ShoppingBag}
          title="Your QuickKart bag is empty"
          description="Add farm-fresh fruits, dairy, snacks, or daily essentials to get started."
          actionLabel="Start Shopping"
          actionTo="/products"
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] mb-6">
        Shopping Cart <span className="text-neutral-400 text-lg font-bold">({cart.itemCount} items)</span>
      </h1>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Items */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white rounded-3xl border border-neutral-200/70 divide-y divide-neutral-100 shadow-card overflow-hidden">
            {cart.items.map((item) => (
              <div key={item.product_id} className="p-4 sm:p-5 flex items-center gap-4">
                <Link to={`/product/${item.product_id}`} className="shrink-0">
                  <img
                    src={resolveImageUrl(item.image_url)}
                    alt={item.name}
                    className="w-20 h-20 rounded-2xl object-contain bg-[#F7F7F7] border border-neutral-100"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-bold text-neutral-400">{item.brand}</p>
                  <Link
                    to={`/product/${item.product_id}`}
                    className="text-sm sm:text-base font-extrabold text-[#111111] hover:text-[#0C831F] truncate block"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-neutral-500">{item.unit}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-base font-extrabold text-[#111111]">
                      {formatPrice(item.price)}
                    </span>
                    {Number(item.original_price) > Number(item.price) && (
                      <span className="text-xs text-neutral-400 line-through">
                        {formatPrice(item.original_price)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <div className="inline-flex items-center bg-[#0C831F] text-white rounded-xl h-9 overflow-hidden shadow-sm">
                    <button
                      onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                      className="px-2.5 h-full hover:bg-[#096918]"
                    >
                      <Minus className="w-3.5 h-3.5" strokeWidth={3} />
                    </button>
                    <span className="px-2 text-sm font-extrabold">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                      className="px-2.5 h-full hover:bg-[#096918]"
                    >
                      <Plus className="w-3.5 h-3.5" strokeWidth={3} />
                    </button>
                  </div>
                  <p className="text-xs font-bold text-neutral-500">
                    Total: {formatPrice(item.price * item.quantity)}
                  </p>
                  <button
                    onClick={() => removeItem(item.product_id)}
                    className="text-xs font-semibold text-neutral-400 hover:text-red-500 inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Available Coupons */}
          {coupons.length > 0 && (
            <div className="bg-white rounded-3xl border border-neutral-200/70 p-5 shadow-card">
              <h3 className="text-sm font-extrabold text-[#111111] mb-3 flex items-center gap-2">
                <Tag className="w-4 h-4 text-[#0C831F]" /> Available Coupons
              </h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {coupons.map((c) => {
                  const applied = cart.coupon?.code === c.code;
                  return (
                    <div
                      key={c.id}
                      className={`p-3.5 rounded-2xl border flex items-center justify-between gap-2 ${
                        applied ? 'border-[#0C831F] bg-emerald-50' : 'border-dashed border-neutral-300'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-[#111111]">{c.code}</p>
                        <p className="text-[11px] text-neutral-600 truncate">
                          {c.discount_percent}% off · Min {formatPrice(c.min_order_amount)}
                        </p>
                      </div>
                      <button
                        onClick={() => applyCoupon(applied ? '' : c.code)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold shrink-0 ${
                          applied
                            ? 'bg-red-100 text-red-700'
                            : 'bg-[#F7D51D] text-[#111111] hover:bg-[#E5C30E]'
                        }`}
                      >
                        {applied ? 'Remove' : 'Apply'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-3xl border border-neutral-200/70 p-6 shadow-card sticky top-24 space-y-4">
            <h2 className="text-lg font-extrabold text-[#111111]">Order Summary</h2>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (couponCode.trim()) applyCoupon(couponCode.trim());
                setCouponCode('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Enter coupon code"
                className="flex-1 px-3 py-2.5 rounded-xl border border-neutral-200 text-xs font-bold uppercase focus:outline-none focus:ring-2 focus:ring-[#F7D51D]"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#111111] text-[#F7D51D] text-xs font-bold hover:bg-neutral-800"
              >
                Apply
              </button>
            </form>

            <div className="space-y-2.5 text-sm border-t border-neutral-100 pt-4">
              <div className="flex justify-between text-neutral-600">
                <span>MRP Total</span>
                <span>{formatPrice(cart.mrpTotal)}</span>
              </div>
              {cart.productDiscount > 0 && (
                <div className="flex justify-between text-[#0C831F] font-semibold">
                  <span>Product Discount</span>
                  <span>-{formatPrice(cart.productDiscount)}</span>
                </div>
              )}
              {cart.couponDiscount > 0 && (
                <div className="flex justify-between text-[#0C831F] font-semibold">
                  <span>Coupon ({cart.coupon?.code})</span>
                  <span>-{formatPrice(cart.couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>Delivery Fee</span>
                <span className="font-bold text-[#0C831F]">
                  {cart.deliveryFee === 0 ? 'FREE' : formatPrice(cart.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Handling Fee</span>
                <span>{formatPrice(cart.handlingFee)}</span>
              </div>
              <div className="border-t border-dashed border-neutral-200 pt-3 flex justify-between text-lg font-extrabold text-[#111111]">
                <span>To Pay</span>
                <span>{formatPrice(cart.totalAmount)}</span>
              </div>
            </div>

            {cart.totalSavings > 0 && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-2.5 text-xs font-extrabold text-[#0C831F] flex items-center justify-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                Total Savings: {formatPrice(cart.totalSavings)}
              </div>
            )}

            <button
              onClick={() => navigate('/checkout')}
              className="w-full h-12 rounded-2xl bg-[#0C831F] hover:bg-[#096918] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 transition shadow-md"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
