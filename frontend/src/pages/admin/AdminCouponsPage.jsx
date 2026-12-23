import { useEffect, useState } from 'react';
import { Plus, Trash2, Tag, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatPrice, formatDate } from '../../utils/formatters';

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    code: '',
    title: '',
    discount_percent: 15,
    min_order_amount: 299,
    max_discount_amount: 100,
    expires_at: new Date(Date.now() + 60 * 86400000).toISOString().slice(0, 10),
    is_active: true,
  });

  const load = () => {
    api.get('/coupons/all').then(({ data }) => setCoupons(data.coupons || [])).catch(() => {});
  };
  useEffect(load, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/coupons', { ...form, expires_at: `${form.expires_at} 23:59:59` });
      toast.success('Coupon created!');
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.userMessage || 'Could not create coupon.');
    }
  };

  const toggleActive = async (c) => {
    await api.put(`/coupons/${c.id}`, { is_active: !c.is_active });
    toast.success(`Coupon ${c.is_active ? 'deactivated' : 'activated'}.`);
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    await api.delete(`/coupons/${id}`);
    toast.success('Coupon deleted.');
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-[#111111]">Manage Coupons</h2>
          <p className="text-xs text-neutral-500">Create promo codes with min order, cap, and expiry.</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#111111] text-[#F7D51D] text-xs font-extrabold">
          <Plus className="w-4 h-4" /> Create Coupon
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {coupons.map((c) => (
          <div key={c.id} className="bg-white rounded-3xl border border-neutral-200/70 p-5 shadow-card flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#F7D51D] flex items-center justify-center shrink-0">
                <Tag className="w-5 h-5 text-[#111111]" />
              </div>
              <div>
                <p className="text-base font-extrabold text-[#111111] tracking-wide">{c.code}</p>
                <p className="text-xs text-neutral-600">{c.title}</p>
                <p className="text-[11px] font-bold text-[#0C831F] mt-1">
                  {c.discount_percent}% OFF · Max {formatPrice(c.max_discount_amount)} · Min {formatPrice(c.min_order_amount)}
                </p>
                <p className="text-[10px] text-neutral-400 mt-0.5">
                  Expires: {formatDate(c.expires_at)} · Used {c.used_count}x
                </p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <button
                onClick={() => toggleActive(c)}
                className={`px-3 py-1 rounded-full text-[10px] font-extrabold ${c.is_active ? 'bg-emerald-100 text-[#0C831F]' : 'bg-neutral-200 text-neutral-600'}`}
              >
                {c.is_active ? 'Active' : 'Inactive'}
              </button>
              <button onClick={() => handleDelete(c.id)} className="text-red-500 hover:text-red-700 p-1">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 bg-[#F7D51D]">
              <h3 className="text-lg font-extrabold">Create Coupon</h3>
              <button onClick={() => setModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-3 text-sm">
              <input required placeholder="CODE (e.g. SAVE20)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="w-full px-3.5 py-2.5 rounded-xl border font-bold uppercase" />
              <input required placeholder="Headline Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border" />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-neutral-500">Discount %</label>
                  <input required type="number" min="1" max="90" value={form.discount_percent} onChange={(e) => setForm({ ...form, discount_percent: e.target.value })} className="w-full px-3 py-2 rounded-xl border" />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-neutral-500">Max Discount (₹)</label>
                  <input required type="number" value={form.max_discount_amount} onChange={(e) => setForm({ ...form, max_discount_amount: e.target.value })} className="w-full px-3 py-2 rounded-xl border" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-neutral-500">Min Order (₹)</label>
                  <input required type="number" value={form.min_order_amount} onChange={(e) => setForm({ ...form, min_order_amount: e.target.value })} className="w-full px-3 py-2 rounded-xl border" />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-neutral-500">Expiry Date</label>
                  <input required type="date" value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.target.value })} className="w-full px-3 py-2 rounded-xl border" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-bold">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#111111] text-[#F7D51D] text-xs font-extrabold">Save Coupon</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
