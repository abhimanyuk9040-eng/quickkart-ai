import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, ShoppingBag, Minus, Plus, Tag, Clock, ArrowRight, Trash2, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { resolveImageUrl } from '../services/api';
import { formatPrice } from '../utils/formatters';

export default function CartDrawer() {
  const navigate = useNavigate();
  const { cart, isDrawerOpen, setIsDrawerOpen, updateQuantity, removeItem, applyCoupon } = useCart();
  const [couponInput, setCouponInput] = useState('');
  const [applying, setApplying] = useState(false);

  if (!isDrawerOpen) return null;

  const progress = Math.min(100, Math.round(((cart.subtotal || 0) / (cart.freeDeliveryThreshold || 299)) * 100));

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplying(true);
    const res = await applyCoupon(couponInput.trim());
    if (res.success) setCouponInput('');
    setApplying(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={() => setIsDrawerOpen(false)}
      />
      <div className="relative z-10 w-full max-w-md bg-[#F7F7F7] h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="bg-white px-5 py-4 flex items-center justify-between border-b border-neutral-200">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#F7D51D] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4 text-[#111111]" strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#111111]">My Cart</h2>
              <p className="text-xs text-neutral-500">{cart.itemCount} item(s)</p>
            </div>
          </div>
          <button
            onClick={() => setIsDrawerOpen(false)}
            className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.items.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center mt-10 border border-neutral-100">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-[#FFF9D6] flex items-center justify-center mb-4">
                <ShoppingBag className="w-8 h-8 text-[#111111]" />
              </div>
              <h3 className="text-base font-bold text-[#111111]">Your cart is empty</h3>
              <p className="text-xs text-neutral-500 mt-1">Add fresh groceries and get them in 10 minutes.</p>
              <button
                onClick={() => {
                  setIsDrawerOpen(false);
                  navigate('/products');
                }}
                className="mt-5 px-6 py-2.5 rounded-xl bg-[#111111] text-[#F7D51D] text-sm font-bold hover:bg-neutral-800 transition"
              >
                Browse Products
              </button>
            </div>
          ) : (
            <>
              {/* Delivery SLA & free delivery bar */}
              <div className="bg-white rounded-2xl p-3.5 border border-neutral-100 shadow-sm">
                <div className="flex items-center gap-2 text-sm font-extrabold text-[#111111]">
                  <Clock className="w-4 h-4 text-[#0C831F]" />
                  Delivery in {cart.etaMinutes || 12} minutes
                </div>
                <div className="mt-2.5">
                  <div className="flex items-center justify-between text-xs mb-1">
                    {cart.amountForFreeDelivery > 0 ? (
                      <span className="text-neutral-600">
                        Add <strong className="text-[#0C831F]">{formatPrice(cart.amountForFreeDelivery)}</strong> more for <strong>FREE delivery</strong>
                      </span>
                    ) : (
                      <span className="text-[#0C831F] font-bold flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" /> Free delivery unlocked!
                      </span>
                    )}
                    <span className="font-bold text-neutral-500">{progress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0C831F] rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Items */}
              <div className="bg-white rounded-2xl divide-y divide-neutral-100 border border-neutral-100 shadow-sm">
                {cart.items.map((item) => (
                  <div key={item.product_id} className="p-3 flex items-center gap-3">
                    <img
                      src={resolveImageUrl(item.image_url)}
                      alt={item.name}
                      className="w-16 h-16 rounded-xl object-contain bg-[#F7F7F7] border border-neutral-100 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[#111111] truncate">{item.name}</p>
                      <p className="text-[11px] text-neutral-500">{item.unit}</p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-sm font-extrabold text-[#111111]">
                          {formatPrice(item.price)}
                        </span>
                        {Number(item.original_price) > Number(item.price) && (
                          <span className="text-[11px] text-neutral-400 line-through">
                            {formatPrice(item.original_price)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <div className="inline-flex items-center bg-[#0C831F] text-white rounded-lg h-7 overflow-hidden">
                        <button
                          onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                          className="px-1.5 h-full hover:bg-[#096918]"
                        >
                          <Minus className="w-3 h-3" strokeWidth={3} />
                        </button>
                        <span className="px-1.5 text-xs font-bold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                          className="px-1.5 h-full hover:bg-[#096918]"
                        >
                          <Plus className="w-3 h-3" strokeWidth={3} />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.product_id)}
                        className="text-[10px] text-neutral-400 hover:text-red-500 flex items-center gap-0.5"
                      >
                        <Trash2 className="w-3 h-3" /> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon box */}
              <div className="bg-white rounded-2xl p-3.5 border border-neutral-100 shadow-sm">
                {cart.coupon ? (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-[#0C831F]" />
                      <div>
                        <p className="text-xs font-extrabold text-[#0C831F]">{cart.coupon.code} Applied</p>
                        <p className="text-[11px] text-emerald-700">
                          Saving {formatPrice(cart.couponDiscount)}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => applyCoupon('')}
                      className="text-xs font-bold text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Coupon code (e.g. QUICK100)"
                      className="flex-1 px-3 py-2 rounded-xl border border-neutral-200 text-xs font-semibold uppercase focus:outline-none focus:ring-2 focus:ring-[#F7D51D]"
                    />
                    <button
                      type="submit"
                      disabled={applying}
                      className="px-3.5 py-2 rounded-xl bg-[#111111] text-[#F7D51D] text-xs font-bold hover:bg-neutral-800"
                    >
                      Apply
                    </button>
                  </form>
                )}
              </div>

              {/* Bill details */}
              <div className="bg-white rounded-2xl p-4 border border-neutral-100 shadow-sm space-y-2 text-xs">
                <p className="font-extrabold text-sm text-[#111111] mb-1">Bill Details</p>
                <div className="flex justify-between text-neutral-600">
                  <span>Items Total</span>
                  <span className="font-semibold text-[#111111]">{formatPrice(cart.subtotal)}</span>
                </div>
                {cart.couponDiscount > 0 && (
                  <div className="flex justify-between text-[#0C831F] font-semibold">
                    <span>Coupon Discount</span>
                    <span>-{formatPrice(cart.couponDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-neutral-600">
                  <span>Delivery Charge</span>
                  <span className="font-semibold text-[#0C831F]">
                    {cart.deliveryFee === 0 ? 'FREE' : formatPrice(cart.deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>Handling Charge</span>
                  <span className="font-semibold text-[#111111]">{formatPrice(cart.handlingFee)}</span>
                </div>
                <div className="border-t border-dashed border-neutral-200 pt-2 flex justify-between text-sm font-extrabold text-[#111111]">
                  <span>Grand Total</span>
                  <span>{formatPrice(cart.totalAmount)}</span>
                </div>
                {cart.totalSavings > 0 && (
                  <div className="bg-emerald-50 text-[#0C831F] rounded-xl px-3 py-1.5 font-bold text-center">
                    You save {formatPrice(cart.totalSavings)} on this order!
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Sticky Footer */}
        {cart.items.length > 0 && (
          <div className="bg-white p-4 border-t border-neutral-200 flex items-center gap-2.5">
            <Link
              to="/cart"
              onClick={() => setIsDrawerOpen(false)}
              className="px-4 py-3 rounded-xl border border-neutral-300 text-xs font-bold text-[#111111] hover:bg-neutral-50 transition"
            >
              View Cart
            </Link>
            <button
              onClick={() => {
                setIsDrawerOpen(false);
                navigate('/checkout');
              }}
              className="flex-1 py-3 px-4 rounded-xl bg-[#0C831F] hover:bg-[#096918] text-white font-extrabold text-sm flex items-center justify-between transition shadow-sm"
            >
              <span>{formatPrice(cart.totalAmount)}</span>
              <span className="inline-flex items-center gap-1">
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
