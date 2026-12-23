import { useEffect, useState } from 'react';
import api from '../../services/api';
import { formatPrice, formatDateTime } from '../../utils/formatters';
import EmptyState from '../../components/EmptyState';
import { History } from 'lucide-react';

export default function DeliveryHistoryPage() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get('/delivery/orders', { params: { view: 'history' } })
      .then(({ data }) => setOrders(data.orders || []))
      .catch(() => {});
  }, []);

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={History}
        title="No delivery history yet"
        description="Completed and rejected delivery assignments will appear here."
      />
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-[#111111]">Delivery History</h1>
      {orders.map((o) => (
        <div key={o.id} className="bg-white rounded-2xl border border-neutral-200/70 p-4 shadow-card flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-extrabold text-[#111111]">{o.order_number}</p>
            <p className="text-xs text-neutral-500">
              {o.customer_name} · {formatDateTime(o.delivered_at || o.updated_at)}
            </p>
          </div>
          <div className="text-right">
            <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
              o.status === 'delivered' ? 'bg-emerald-100 text-[#0C831F]' : 'bg-red-100 text-red-700'
            }`}>
              {o.status}
            </span>
            <p className="text-sm font-extrabold text-[#0C831F] mt-1">
              {o.status === 'delivered' ? `+${formatPrice(o.delivery_earning)}` : '₹0'}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
