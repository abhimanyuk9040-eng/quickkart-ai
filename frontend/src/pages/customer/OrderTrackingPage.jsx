import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Bike,
  XCircle,
  ArrowLeft,
  Radio,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { resolveImageUrl } from '../../services/api';
import { getSocket } from '../../services/socket';
import {
  ORDER_STATUS_STEPS,
  ORDER_STATUS_BADGES,
  formatPrice,
  formatDateTime,
} from '../../utils/formatters';

export default function OrderTrackingPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = async () => {
    try {
      const { data } = await api.get(`/orders/${id}`);
      setOrder(data.order);
    } catch {
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
    const socket = getSocket();
    socket.emit('join:order', id);

    const handleUpdate = (updated) => {
      if (String(updated.id) === String(id)) {
        setOrder(updated);
        toast.success(`Order status updated: ${updated.status.replace(/_/g, ' ')}`);
      }
    };

    socket.on('order:updated', handleUpdate);
    return () => {
      socket.emit('leave:order', id);
      socket.off('order:updated', handleUpdate);
    };
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      setCancelling(true);
      const { data } = await api.put(`/orders/${order.id}/status`, {
        status: 'cancelled',
        cancel_reason: 'Cancelled by customer',
      });
      setOrder(data.order);
      toast.success('Order cancelled.');
    } catch (err) {
      toast.error(err.userMessage || 'Could not cancel order.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="w-10 h-10 mx-auto border-4 border-[#F7D51D] border-t-[#111111] rounded-full animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-extrabold">Order not found</h2>
        <Link to="/account/orders" className="mt-4 inline-block px-5 py-2.5 rounded-xl bg-[#111111] text-[#F7D51D] font-bold text-sm">
          My Orders
        </Link>
      </div>
    );
  }

  const currentIdx = ORDER_STATUS_STEPS.findIndex((s) => s.key === order.status);
  const badge = ORDER_STATUS_BADGES[order.status] || ORDER_STATUS_BADGES.order_placed;
  const addr = order.shipping_address_snapshot || {};
  const canCancel = ['order_placed', 'order_confirmed', 'preparing_order', 'packed'].includes(order.status);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <Link to="/account/orders" className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-600 hover:text-[#111111]">
          <ArrowLeft className="w-4 h-4" /> Back to My Orders
        </Link>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0C831F] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
          <Radio className="w-3.5 h-3.5 animate-pulse" /> Live Tracking Active
        </span>
      </div>

      {/* Header card */}
      <div className="bg-white rounded-3xl border border-neutral-200/70 p-6 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-neutral-400">ORDER ID</p>
            <h1 className="text-2xl font-extrabold text-[#111111]">{order.order_number}</h1>
            <p className="text-xs text-neutral-500 mt-1">Placed on {formatDateTime(order.placed_at || order.created_at)}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-xs font-extrabold px-3 py-1.5 rounded-full border ${badge.className}`}>
              {badge.label}
            </span>
            {order.status !== 'delivered' && order.status !== 'cancelled' && (
              <span className="inline-flex items-center gap-1 bg-[#F7D51D] text-[#111111] text-xs font-extrabold px-3 py-1.5 rounded-full">
                <Clock className="w-3.5 h-3.5" /> {order.estimated_delivery_minutes || 12} mins
              </span>
            )}
          </div>
        </div>

        {/* 6-Stage Progress Tracker */}
        {order.status === 'cancelled' ? (
          <div className="mt-6 bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3 text-red-800">
            <XCircle className="w-6 h-6 shrink-0" />
            <div>
              <p className="text-sm font-extrabold">This order was cancelled</p>
              <p className="text-xs">{order.cancel_reason || 'Refund (if paid) will be processed shortly.'}</p>
            </div>
          </div>
        ) : (
          <div className="mt-8 relative">
            <div className="hidden sm:block absolute top-5 left-0 right-0 h-1 bg-neutral-200 rounded-full">
              <div
                className="h-full bg-[#0C831F] rounded-full transition-all duration-500"
                style={{
                  width: `${Math.max(0, (currentIdx / (ORDER_STATUS_STEPS.length - 1)) * 100)}%`,
                }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-6 gap-4 relative z-10">
              {ORDER_STATUS_STEPS.map((step, idx) => {
                const done = idx <= currentIdx;
                const active = idx === currentIdx;
                return (
                  <div key={step.key} className="flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition shrink-0 ${
                        done
                          ? 'bg-[#0C831F] border-[#0C831F] text-white shadow-sm'
                          : 'bg-white border-neutral-300 text-neutral-400'
                      } ${active ? 'ring-4 ring-emerald-100 scale-110' : ''}`}
                    >
                      {done ? <CheckCircle2 className="w-5 h-5" /> : <span className="text-xs font-bold">{idx + 1}</span>}
                    </div>
                    <div>
                      <p className={`text-xs font-extrabold leading-tight ${done ? 'text-[#111111]' : 'text-neutral-400'}`}>
                        {step.label}
                      </p>
                      <p className="text-[10px] text-neutral-500 mt-0.5">{step.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Partner & Address */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white rounded-3xl border border-neutral-200/70 p-5 shadow-card">
          <h3 className="text-sm font-extrabold text-[#111111] mb-3 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#0C831F]" /> Delivery Address
          </h3>
          <p className="text-sm font-bold text-[#111111]">{addr.recipient_name}</p>
          <p className="text-xs text-neutral-600 mt-0.5">
            {addr.address_line1}
            {addr.address_line2 ? `, ${addr.address_line2}` : ''}
          </p>
          <p className="text-xs text-neutral-500">
            {addr.city}, {addr.state} - {addr.pincode}
          </p>
          <p className="text-xs font-semibold text-neutral-700 mt-1.5 inline-flex items-center gap-1">
            <Phone className="w-3 h-3" /> {addr.phone}
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-neutral-200/70 p-5 shadow-card">
          <h3 className="text-sm font-extrabold text-[#111111] mb-3 flex items-center gap-2">
            <Bike className="w-4 h-4 text-[#0C831F]" /> Delivery Partner
          </h3>
          {order.partner_name ? (
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#F7D51D] flex items-center justify-center font-extrabold text-[#111111] text-lg">
                {order.partner_name.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-extrabold text-[#111111]">{order.partner_name}</p>
                <p className="text-xs text-neutral-500">
                  {order.vehicle_type} · {order.vehicle_number}
                </p>
                <p className="text-xs font-bold text-[#0C831F] mt-0.5">📞 {order.partner_phone}</p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-neutral-500">
              A delivery partner will be assigned shortly once your items are packed.
            </p>
          )}
        </div>
      </div>

      {/* Items & Bill */}
      <div className="bg-white rounded-3xl border border-neutral-200/70 p-6 shadow-card">
        <h3 className="text-base font-extrabold text-[#111111] mb-4">
          Items in this Order ({order.items?.length || 0})
        </h3>
        <div className="divide-y divide-neutral-100">
          {order.items?.map((item) => (
            <div key={item.id} className="py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={resolveImageUrl(item.product_image)}
                  alt={item.product_name}
                  className="w-12 h-12 rounded-xl object-contain bg-[#F7F7F7] shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#111111] truncate">{item.product_name}</p>
                  <p className="text-xs text-neutral-500">
                    {item.product_unit} × {item.quantity}
                  </p>
                </div>
              </div>
              <span className="text-sm font-extrabold shrink-0">{formatPrice(item.total_price)}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-dashed border-neutral-200 mt-4 pt-4 space-y-1.5 text-sm">
          <div className="flex justify-between text-neutral-600">
            <span>Subtotal</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>
          {Number(order.coupon_discount) > 0 && (
            <div className="flex justify-between text-[#0C831F] font-semibold">
              <span>Coupon ({order.coupon_code})</span>
              <span>-{formatPrice(order.coupon_discount)}</span>
            </div>
          )}
          <div className="flex justify-between text-neutral-600">
            <span>Delivery + Handling</span>
            <span>{formatPrice(Number(order.delivery_fee) + Number(order.handling_fee))}</span>
          </div>
          <div className="flex justify-between text-lg font-extrabold text-[#111111] pt-2">
            <span>Total ({order.payment_method?.toUpperCase()})</span>
            <span>{formatPrice(order.total_amount)}</span>
          </div>
        </div>

        {canCancel && (
          <div className="mt-5 flex justify-end">
            <button
              disabled={cancelling}
              onClick={handleCancel}
              className="px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-extrabold hover:bg-red-100 transition"
            >
              {cancelling ? 'Cancelling...' : 'Cancel Order'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
