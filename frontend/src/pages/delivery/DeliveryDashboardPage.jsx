import { useEffect, useState } from 'react';
import { Power, MapPin, Phone, Store, CheckCircle2, XCircle, Bike, Wallet, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { getSocket } from '../../services/socket';
import { formatPrice, DELIVERY_WORKFLOW_STEPS } from '../../utils/formatters';
import EmptyState from '../../components/EmptyState';

export default function DeliveryDashboardPage() {
  const [partner, setPartner] = useState(null);
  const [stats, setStats] = useState({});
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    try {
      const [pRes, oRes] = await Promise.all([
        api.get('/delivery/profile'),
        api.get('/delivery/orders', { params: { view: 'active' } }),
      ]);
      setPartner(pRes.data.partner);
      setStats(pRes.data.stats || {});
      setOrders(oRes.data.orders || []);
    } catch {
      // handled gracefully
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (!partner?.id) return;
    const socket = getSocket();
    socket.emit('join:partner', partner.id);
    const onAssigned = () => {
      toast.success('New delivery assignment received!');
      loadAll();
    };
    socket.on('delivery:assigned', onAssigned);
    return () => socket.off('delivery:assigned', onAssigned);
  }, [partner?.id]);

  const toggleOnline = async () => {
    try {
      const { data } = await api.put('/delivery/availability', { is_online: !partner?.is_online });
      setPartner((p) => ({ ...p, is_online: data.is_online ? 1 : 0 }));
      toast.success(data.message);
    } catch (err) {
      toast.error(err.userMessage || 'Could not update availability.');
    }
  };

  const updateStatus = async (orderId, status) => {
    try {
      const { data } = await api.put(`/delivery/orders/${orderId}/status`, { status });
      toast.success(data.message);
      await loadAll();
    } catch (err) {
      toast.error(err.userMessage || 'Could not update status.');
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-sm text-neutral-500">Loading partner console...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Availability Hero */}
      <div className={`rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4 shadow-card transition ${
        partner?.is_online ? 'bg-[#0C831F] text-white' : 'bg-white border border-neutral-200 text-[#111111]'
      }`}>
        <div>
          <p className={`text-xs font-bold uppercase tracking-wider ${partner?.is_online ? 'text-emerald-100' : 'text-neutral-400'}`}>
            Duty Status
          </p>
          <h1 className="text-2xl font-extrabold mt-0.5">
            {partner?.is_online ? 'You are ONLINE' : 'You are OFFLINE'}
          </h1>
          <p className={`text-xs mt-1 ${partner?.is_online ? 'text-emerald-100' : 'text-neutral-500'}`}>
            {partner?.is_online
              ? 'Ready to receive instant grocery deliveries.'
              : 'Toggle online to start receiving orders.'}
          </p>
        </div>

        <button
          onClick={toggleOnline}
          className={`inline-flex items-center gap-2 px-6 py-3 rounded-2xl font-extrabold text-sm shadow transition ${
            partner?.is_online
              ? 'bg-[#111111] text-[#F7D51D] hover:bg-neutral-800'
              : 'bg-[#0C831F] text-white hover:bg-[#096918]'
          }`}
        >
          <Power className="w-4 h-4" />
          {partner?.is_online ? 'Go Offline' : 'Go Online'}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: 'Active Orders', value: stats.active_orders || 0, icon: Package },
          { label: 'Completed', value: partner?.total_deliveries || stats.completed_deliveries || 0, icon: CheckCircle2 },
          { label: 'Today Earnings', value: formatPrice(stats.today_earnings || 0), icon: Wallet },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="bg-white rounded-2xl border border-neutral-200/70 p-4 shadow-card">
            <Icon className="w-4 h-4 text-[#0C831F] mb-1.5" />
            <p className="text-lg sm:text-2xl font-extrabold text-[#111111]">{value}</p>
            <p className="text-[11px] font-bold text-neutral-500">{label}</p>
          </div>
        ))}
      </div>

      {/* Active Assigned Orders */}
      <div>
        <h2 className="text-lg font-extrabold text-[#111111] mb-3">Assigned Orders ({orders.length})</h2>
        {orders.length === 0 ? (
          <EmptyState
            icon={Bike}
            title="No active deliveries"
            description="Stay online — new orders assigned by the dark store will pop up here instantly."
          />
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const addr = order.shipping_address_snapshot || {};
              const stepIdx = DELIVERY_WORKFLOW_STEPS.findIndex((s) => s.key === order.status);
              return (
                <div key={order.id} className="bg-white rounded-3xl border border-neutral-200/70 p-5 shadow-card space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-neutral-100">
                    <div>
                      <span className="text-sm font-extrabold text-[#111111]">{order.order_number}</span>
                      <span className="ml-2 text-xs font-bold text-[#0C831F]">
                        Earning: {formatPrice(order.delivery_earning)}
                      </span>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#FFF9D6] text-[#111111] text-[11px] font-extrabold uppercase">
                      {order.status.replace(/_/g, ' ')}
                    </span>
                  </div>

                  {/* Stepper */}
                  <div className="grid grid-cols-5 gap-1">
                    {DELIVERY_WORKFLOW_STEPS.map((st, idx) => (
                      <div key={st.key} className="text-center">
                        <div className={`h-1.5 rounded-full mb-1 ${idx <= stepIdx ? 'bg-[#0C831F]' : 'bg-neutral-200'}`} />
                        <span className={`text-[9px] font-bold leading-tight block ${idx <= stepIdx ? 'text-[#111111]' : 'text-neutral-400'}`}>
                          {st.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3 text-xs">
                    <div className="bg-[#F7F7F7] rounded-2xl p-3.5 space-y-1">
                      <p className="font-bold text-neutral-400 flex items-center gap-1">
                        <Store className="w-3.5 h-3.5" /> PICKUP
                      </p>
                      <p className="font-bold text-[#111111]">{order.pickup_location}</p>
                      <p className="text-neutral-500">{order.item_count} item(s) · {formatPrice(order.total_amount)} ({order.payment_method.toUpperCase()})</p>
                    </div>
                    <div className="bg-[#F7F7F7] rounded-2xl p-3.5 space-y-1">
                      <p className="font-bold text-neutral-400 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" /> DELIVER TO
                      </p>
                      <p className="font-bold text-[#111111]">{order.customer_name}</p>
                      <p className="text-neutral-600">{addr.address_line1}{addr.address_line2 ? `, ${addr.address_line2}` : ''}, {addr.city}</p>
                      <p className="font-bold text-[#0C831F] inline-flex items-center gap-1">
                        <Phone className="w-3 h-3" /> {addr.phone || order.customer_phone}
                      </p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {order.status === 'assigned' && (
                      <>
                        <button
                          onClick={() => updateStatus(order.order_id, 'accepted')}
                          className="flex-1 py-2.5 px-4 rounded-xl bg-[#0C831F] hover:bg-[#096918] text-white font-extrabold text-xs inline-flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle2 className="w-4 h-4" /> Accept Delivery
                        </button>
                        <button
                          onClick={() => updateStatus(order.order_id, 'rejected')}
                          className="py-2.5 px-4 rounded-xl bg-red-50 border border-red-200 text-red-700 font-extrabold text-xs inline-flex items-center justify-center gap-1.5"
                        >
                          <XCircle className="w-4 h-4" /> Reject
                        </button>
                      </>
                    )}
                    {order.status === 'accepted' && (
                      <button
                        onClick={() => updateStatus(order.order_id, 'picked_up')}
                        className="w-full py-2.5 rounded-xl bg-[#111111] text-[#F7D51D] font-extrabold text-xs"
                      >
                        Mark as Picked Up
                      </button>
                    )}
                    {order.status === 'picked_up' && (
                      <button
                        onClick={() => updateStatus(order.order_id, 'out_for_delivery')}
                        className="w-full py-2.5 rounded-xl bg-[#F7D51D] text-[#111111] font-extrabold text-xs"
                      >
                        Start Delivery (Out for Delivery)
                      </button>
                    )}
                    {order.status === 'out_for_delivery' && (
                      <button
                        onClick={() => updateStatus(order.order_id, 'delivered')}
                        className="w-full py-2.5 rounded-xl bg-[#0C831F] hover:bg-[#096918] text-white font-extrabold text-xs"
                      >
                        Complete Delivery (Delivered)
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
