import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Clock, ArrowRight, ShoppingBag } from 'lucide-react';
import api from '../../services/api';
import { formatPrice } from '../../utils/formatters';

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/orders/${id}`)
      .then(({ data }) => setOrder(data.order))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="w-10 h-10 mx-auto border-4 border-[#F7D51D] border-t-[#111111] rounded-full animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-extrabold">Order not found</h2>
        <Link to="/" className="mt-4 inline-block px-5 py-2.5 rounded-xl bg-[#111111] text-[#F7D51D] font-bold text-sm">
          Go Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="bg-white rounded-3xl border border-neutral-200/70 p-6 sm:p-8 shadow-card text-center">
        <div className="w-20 h-20 mx-auto rounded-full bg-emerald-50 flex items-center justify-center mb-4">
          <CheckCircle2 className="w-12 h-12 text-[#0C831F]" strokeWidth={2.2} />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111]">Order Confirmed!</h1>
        <p className="text-sm text-neutral-500 mt-1">
          Order ID: <strong className="text-[#111111]">{order.order_number}</strong>
        </p>

        <div className="mt-5 inline-flex items-center gap-2 bg-[#FFF9D6] border border-[#F7D51D] px-4 py-2 rounded-full text-xs font-extrabold text-[#111111]">
          <Clock className="w-4 h-4 text-[#0C831F]" />
          Estimated Delivery: {order.estimated_delivery_minutes || 12} minutes
        </div>

        <div className="mt-6 text-left bg-[#F7F7F7] rounded-2xl p-4 space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-neutral-500">Payment Method</span>
            <span className="font-bold uppercase text-[#111111]">{order.payment_method}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">Payment Status</span>
            <span className="font-bold capitalize text-[#0C831F]">{order.payment_status}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">Items Ordered</span>
            <span className="font-bold text-[#111111]">{order.items?.length || 0}</span>
          </div>
          <div className="flex justify-between border-t border-neutral-200 pt-2 text-sm font-extrabold">
            <span>Total Paid / Payable</span>
            <span>{formatPrice(order.total_amount)}</span>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to={`/track/${order.id}`}
            className="px-6 py-3 rounded-2xl bg-[#0C831F] hover:bg-[#096918] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 transition"
          >
            Track Order Live <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/products"
            className="px-6 py-3 rounded-2xl bg-[#111111] text-[#F7D51D] font-extrabold text-sm inline-flex items-center justify-center gap-2 hover:bg-neutral-800 transition"
          >
            <ShoppingBag className="w-4 h-4" /> Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
