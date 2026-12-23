import { useEffect, useState } from 'react';
import { Plus, Minus, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatDateTime } from '../../utils/formatters';

export default function AdminInventoryPage() {
  const [products, setProducts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [lowOnly, setLowOnly] = useState(false);

  const load = () => {
    api.get('/admin/inventory').then(({ data }) => {
      setProducts(data.products || []);
      setLogs(data.logs || []);
    }).catch(() => {});
  };
  useEffect(load, []);

  const adjust = async (productId, delta) => {
    try {
      const { data } = await api.post('/admin/inventory/adjust', {
        product_id: productId,
        change_quantity: delta,
        reason: delta > 0 ? 'restock' : 'manual_adjustment',
        note: `Quick ${delta > 0 ? '+' : ''}${delta} adjustment`,
      });
      toast.success(data.message);
      load();
    } catch (err) {
      toast.error(err.userMessage || 'Adjustment failed.');
    }
  };

  const visible = lowOnly ? products.filter((p) => p.stock_quantity <= p.low_stock_threshold) : products;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[#111111]">Inventory Management</h2>
          <p className="text-xs text-neutral-500">Monitor stock levels, restock quickly, and inspect audit logs.</p>
        </div>
        <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-neutral-200 text-xs font-bold cursor-pointer">
          <input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} className="accent-red-600" />
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> Low Stock Only
        </label>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-neutral-200/70 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F7F7] text-neutral-500 uppercase font-bold">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3 text-right">Quick Adjust</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {visible.map((p) => {
                  const low = p.stock_quantity <= p.low_stock_threshold;
                  return (
                    <tr key={p.id} className={low ? 'bg-amber-50/40' : ''}>
                      <td className="px-4 py-3">
                        <p className="font-bold text-[#111111]">{p.name}</p>
                        <p className="text-[10px] text-neutral-400">{p.category_name}</p>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-neutral-500">{p.sku}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-0.5 rounded-full font-extrabold ${low ? 'bg-red-100 text-red-700' : 'bg-emerald-50 text-[#0C831F]'}`}>
                          {p.stock_quantity}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                        <button onClick={() => adjust(p.id, -5)} className="px-2 py-1 rounded-lg bg-neutral-100 hover:bg-neutral-200 font-bold text-[11px] inline-flex items-center gap-0.5">
                          <Minus className="w-3 h-3" />5
                        </button>
                        <button onClick={() => adjust(p.id, 10)} className="px-2 py-1 rounded-lg bg-[#0C831F] text-white hover:bg-[#096918] font-bold text-[11px] inline-flex items-center gap-0.5">
                          <Plus className="w-3 h-3" />10
                        </button>
                        <button onClick={() => adjust(p.id, 25)} className="px-2 py-1 rounded-lg bg-[#111111] text-[#F7D51D] font-bold text-[11px]">
                          +25
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl border border-neutral-200/70 p-5 shadow-card h-fit">
          <h3 className="text-base font-extrabold text-[#111111] mb-3">Recent Inventory Logs</h3>
          <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
            {logs.map((l) => (
              <div key={l.id} className="p-3 rounded-2xl bg-[#F7F7F7] text-xs">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-[#111111] truncate">{l.product_name}</p>
                  <span className={`font-extrabold ${l.change_quantity >= 0 ? 'text-[#0C831F]' : 'text-red-600'}`}>
                    {l.change_quantity >= 0 ? `+${l.change_quantity}` : l.change_quantity}
                  </span>
                </div>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  {l.previous_stock} → <strong>{l.new_stock}</strong> · {l.reason.replace(/_/g, ' ')}
                </p>
                <p className="text-[10px] text-neutral-400 mt-0.5">{formatDateTime(l.created_at)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
