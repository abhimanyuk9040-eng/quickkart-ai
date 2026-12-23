import { useEffect, useState } from 'react';
import { Eye, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { ORDER_STATUS_BADGES, formatPrice, formatDateTime } from '../../utils/formatters';

const STATUS_OPTIONS = [
  'order_placed',
  'order_confirmed',
  'preparing_order',
  'packed',
  'out_for_delivery',
  'delivered',
  'cancelled',
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [partners, setPartners] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const load = async () => {
    const [oRes, pRes] = await Promise.all([
      api.get('/orders', { params: { status: filterStatus, limit: 100 } }),
      api.get('/admin/delivery-partners'),
    ]);
    setOrders(oRes.data.orders || []);
    setPartners(pRes.data.partners || []);
  };

  useEffect(() => {
    load().catch(() => {});
  }, [filterStatus]);

  const updateStatus = async (orderId, status) => {
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, { status });
      toast.success(data.message);
      if (selectedOrder?.id === orderId) setSelectedOrder(data.order);
      load();
    } catch (err) {
      toast.error(err.userMessage || 'Update failed.');
    }
  };

  const assignPartner = async (orderId, partnerId) => {
    if (!partnerId) return;
    try {
      const { data } = await api.put(`/orders/${orderId}/assign`, { delivery_partner_id: Number(partnerId) });
      toast.success(data.message);
      if (selectedOrder?.id === orderId) setSelectedOrder(data.order);
      load();
    } catch (err) {
      toast.error(err.userMessage || 'Assignment failed.');
    }
  };

  const openDetail = async (id) => {
    try {
      const { data } = await api.get(`/orders/${id}`);
      setSelectedOrder(data.order);
    } catch {
      toast.error('Could not load order details.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[#111111]">Manage Orders</h2>
          <p className="text-xs text-neutral-500">Accept orders, update statuses, and assign delivery partners.</p>
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 rounded-xl border border-neutral-200 bg-white text-xs font-bold"
        >
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s.replace(/_/g, ' ').toUpperCase()}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-3xl border border-neutral-200/70 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F7F7] text-neutral-500 uppercase font-bold">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Assign Partner</th>
                <th className="px-4 py-3 text-right">View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {orders.map((o) => {
                const badge = ORDER_STATUS_BADGES[o.status] || ORDER_STATUS_BADGES.order_placed;
                return (
                  <tr key={o.id} className="hover:bg-neutral-50">
                    <td className="px-4 py-3 font-extrabold text-[#111111]">
                      {o.order_number}
                      <div className="text-[10px] font-medium text-neutral-400">{formatDateTime(o.created_at)}</div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold">{o.customer_name}</p>
                      <p className="text-[10px] text-neutral-400">{o.customer_phone}</p>
                    </td>
                    <td className="px-4 py-3 font-extrabold">{formatPrice(o.total_amount)}</td>
                    <td className="px-4 py-3">
                      <span className="uppercase font-bold">{o.payment_method}</span>
                      <div className={`text-[10px] font-bold ${o.payment_status === 'paid' ? 'text-[#0C831F]' : 'text-amber-600'}`}>
                        {o.payment_status}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={o.status}
                        onChange={(e) => updateStatus(o.id, e.target.value)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border cursor-pointer ${badge.className}`}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s} className="bg-white text-[#111111]">
                            {s.replace(/_/g, ' ')}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={o.delivery_partner_id || ''}
                        onChange={(e) => assignPartner(o.id, e.target.value)}
                        className="px-2.5 py-1 rounded-lg border border-neutral-200 bg-white text-[11px] font-semibold"
                      >
                        <option value="">Unassigned</option>
                        {partners.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} {p.is_online ? '(Online)' : '(Offline)'}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => openDetail(o.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#111111] text-[#F7D51D] text-[11px] font-bold"
                      >
                        <Eye className="w-3.5 h-3.5" /> Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 bg-[#111111] text-white">
              <div>
                <p className="text-[10px] font-bold uppercase text-[#F7D51D]">Order Details</p>
                <h3 className="text-lg font-extrabold">{selectedOrder.order_number}</h3>
              </div>
              <button onClick={() => setSelectedOrder(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-[#F7F7F7] p-4 rounded-2xl">
                <div>
                  <p className="font-bold text-neutral-400">CUSTOMER</p>
                  <p className="font-extrabold text-[#111111] mt-0.5">{selectedOrder.customer_name}</p>
                  <p className="text-neutral-600">{selectedOrder.customer_email}</p>
                </div>
                <div>
                  <p className="font-bold text-neutral-400">PAYMENT</p>
                  <p className="font-extrabold uppercase mt-0.5">{selectedOrder.payment_method} · {selectedOrder.payment_status}</p>
                  <p className="text-neutral-600">{selectedOrder.payment?.transaction_ref || '—'}</p>
                </div>
              </div>

              <div>
                <p className="font-bold text-neutral-400 mb-2">ITEMS</p>
                <div className="divide-y divide-neutral-100 border rounded-2xl px-4">
                  {selectedOrder.items?.map((item) => (
                    <div key={item.id} className="py-2.5 flex justify-between">
                      <span className="font-bold">{item.product_name} × {item.quantity}</span>
                      <span className="font-extrabold">{formatPrice(item.total_price)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between items-center pt-2 text-base font-extrabold">
                <span>Grand Total</span>
                <span>{formatPrice(selectedOrder.total_amount)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
