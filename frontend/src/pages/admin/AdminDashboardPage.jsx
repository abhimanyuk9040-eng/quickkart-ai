import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  ShoppingBag,
  Users,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../../services/api';
import { getSocket } from '../../services/socket';
import { formatPrice, formatDateTime, ORDER_STATUS_BADGES } from '../../utils/formatters';

const PIE_COLORS = ['#F7D51D', '#0C831F', '#111111', '#3B82F6', '#F97316', '#EF4444', '#6366F1'];

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chartPeriod, setChartPeriod] = useState('daily');

  const load = async () => {
    try {
      const res = await api.get('/admin/dashboard');
      setData(res.data);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const socket = getSocket();
    socket.emit('join:admin');
    const refresh = () => load();
    socket.on('order:created', refresh);
    socket.on('order:updated', refresh);
    return () => {
      socket.off('order:created', refresh);
      socket.off('order:updated', refresh);
    };
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-28 rounded-2xl shimmer" />
        ))}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-sm text-amber-900 font-semibold">
        Could not load analytics. Please ensure MySQL (`quickkart_db`) is running and seeded.
      </div>
    );
  }

  const { kpis, charts, orderStats, bestSellers, lowStockItems, recentOrders } = data;
  const activeChartData = charts?.[chartPeriod] || [];

  const kpiCards = [
    { label: 'Total Revenue', value: formatPrice(kpis.total_revenue), icon: IndianRupee, color: 'bg-[#F7D51D] text-[#111111]' },
    { label: 'Total Orders', value: kpis.total_orders, icon: ShoppingBag, color: 'bg-[#111111] text-[#F7D51D]' },
    { label: 'Total Customers', value: kpis.total_customers, icon: Users, color: 'bg-blue-50 text-blue-700' },
    { label: 'Active Products', value: kpis.total_products, icon: Package, color: 'bg-indigo-50 text-indigo-700' },
    { label: 'Pending Orders', value: kpis.pending_orders, icon: Clock, color: 'bg-amber-50 text-amber-700' },
    { label: 'Delivered Orders', value: kpis.delivered_orders, icon: CheckCircle2, color: 'bg-emerald-50 text-[#0C831F]' },
    { label: 'Cancelled Orders', value: kpis.cancelled_orders, icon: XCircle, color: 'bg-red-50 text-red-700' },
    { label: 'Low-Stock Items', value: kpis.low_stock_products, icon: AlertTriangle, color: 'bg-orange-50 text-orange-700' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#111111]">Dashboard Overview</h2>
        <p className="text-xs text-neutral-500">Live store metrics, revenue trends, and inventory health.</p>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-2xl border border-neutral-200/70 p-4 shadow-card flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-neutral-500">{label}</p>
              <p className="text-2xl font-extrabold text-[#111111] mt-1">{value}</p>
            </div>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Revenue Chart + Order Statistics */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white rounded-3xl border border-neutral-200/70 p-5 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-extrabold text-[#111111]">Revenue Analytics</h3>
              <p className="text-xs text-neutral-500">Toggle timeframe to inspect sales performance</p>
            </div>
            <div className="inline-flex bg-[#F7F7F7] rounded-xl p-1 gap-1">
              {['daily', 'weekly', 'monthly', 'yearly'].map((p) => (
                <button
                  key={p}
                  onClick={() => setChartPeriod(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition ${
                    chartPeriod === p ? 'bg-[#111111] text-[#F7D51D]' : 'text-neutral-600 hover:text-[#111111]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div className="h-72">
            {activeChartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-neutral-400">
                No revenue records in this period yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activeChartData}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F7D51D" stopOpacity={0.6} />
                      <stop offset="95%" stopColor="#F7D51D" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(val) => formatPrice(val)} />
                  <Area type="monotone" dataKey="revenue" stroke="#111111" strokeWidth={2.5} fill="url(#revGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-3xl border border-neutral-200/70 p-5 shadow-card">
          <h3 className="text-base font-extrabold text-[#111111] mb-1">Order Statistics</h3>
          <p className="text-xs text-neutral-500 mb-3">Distribution by order status</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={orderStats} dataKey="count" nameKey="status" innerRadius={48} outerRadius={80} paddingAngle={3}>
                  {orderStats.map((entry, idx) => (
                    <Cell key={entry.status} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {orderStats.map((s, idx) => (
              <span key={s.status} className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-[#F7F7F7] px-2.5 py-1 rounded-full capitalize">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[idx % PIE_COLORS.length] }} />
                {s.status.replace(/_/g, ' ')}: {s.count}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Best Sellers & Low Stock */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-neutral-200/70 p-5 shadow-card">
          <h3 className="text-base font-extrabold text-[#111111] mb-4">Best-Selling Products</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bestSellers.slice(0, 6)} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="product_name" width={130} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="units_sold" fill="#0C831F" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl border border-neutral-200/70 p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-extrabold text-[#111111]">Low-Stock Alerts</h3>
            <Link to="/admin/inventory" className="text-xs font-extrabold text-[#0C831F] hover:underline">
              Manage
            </Link>
          </div>
          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {lowStockItems.length === 0 ? (
              <p className="text-xs text-neutral-500">All products are well stocked!</p>
            ) : (
              lowStockItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/60">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#111111] truncate">{item.name}</p>
                    <p className="text-[11px] text-neutral-500">{item.category_name} · {item.unit}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-700 text-xs font-extrabold shrink-0">
                    {item.stock_quantity} left
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-3xl border border-neutral-200/70 shadow-card overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between">
          <h3 className="text-base font-extrabold text-[#111111]">Recent Orders</h3>
          <Link to="/admin/orders" className="text-xs font-extrabold text-[#0C831F] hover:underline">
            View All Orders
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F7F7] text-neutral-500 uppercase tracking-wider font-bold">
              <tr>
                <th className="px-5 py-3">Order ID</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Payment</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Placed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {recentOrders.map((o) => {
                const badge = ORDER_STATUS_BADGES[o.status] || ORDER_STATUS_BADGES.order_placed;
                return (
                  <tr key={o.id} className="hover:bg-neutral-50">
                    <td className="px-5 py-3 font-extrabold text-[#111111]">{o.order_number}</td>
                    <td className="px-5 py-3 font-semibold">{o.customer_name}</td>
                    <td className="px-5 py-3 uppercase font-bold text-neutral-500">{o.payment_method}</td>
                    <td className="px-5 py-3 font-extrabold">{formatPrice(o.total_amount)}</td>
                    <td className="px-5 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${badge.className}`}>
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-neutral-500">{formatDateTime(o.created_at)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
