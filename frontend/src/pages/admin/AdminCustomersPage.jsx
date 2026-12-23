import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatPrice, formatDate } from '../../utils/formatters';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');

  const load = () => {
    api
      .get('/admin/customers', { params: { search } })
      .then(({ data }) => setCustomers(data.customers || []))
      .catch(() => {});
  };

  useEffect(load, [search]);

  const toggleStatus = async (c) => {
    try {
      const { data } = await api.put(`/admin/customers/${c.id}/status`, { is_active: !c.is_active });
      toast.success(data.message);
      load();
    } catch (err) {
      toast.error(err.userMessage || 'Update failed.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[#111111]">Manage Customers</h2>
          <p className="text-xs text-neutral-500">{customers.length} registered customer accounts</p>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone..."
            className="pl-9 pr-4 py-2 rounded-xl border border-neutral-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#F7D51D]"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-neutral-200/70 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F7F7] text-neutral-500 uppercase font-bold">
              <tr>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Phone</th>
                <th className="px-5 py-3">Orders</th>
                <th className="px-5 py-3">Total Spent</th>
                <th className="px-5 py-3">Joined</th>
                <th className="px-5 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-neutral-50">
                  <td className="px-5 py-3">
                    <p className="font-bold text-[#111111]">{c.name}</p>
                    <p className="text-[11px] text-neutral-400">{c.email}</p>
                  </td>
                  <td className="px-5 py-3 font-medium">{c.phone || '—'}</td>
                  <td className="px-5 py-3 font-extrabold">{c.total_orders}</td>
                  <td className="px-5 py-3 font-extrabold text-[#0C831F]">{formatPrice(c.total_spent)}</td>
                  <td className="px-5 py-3 text-neutral-500">{formatDate(c.created_at)}</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => toggleStatus(c)}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                        c.is_active ? 'bg-emerald-100 text-[#0C831F] hover:bg-emerald-200' : 'bg-red-100 text-red-700 hover:bg-red-200'
                      }`}
                    >
                      {c.is_active ? 'Active' : 'Deactivated'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
