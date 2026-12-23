import { useEffect, useState } from 'react';
import { Plus, Bike, X, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatPrice } from '../../utils/formatters';

export default function AdminPartnersPage() {
  const [partners, setPartners] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: 'Partner@123',
    vehicle_type: 'Electric Scooter',
    vehicle_number: '',
    license_number: '',
  });

  const load = () => {
    api.get('/admin/delivery-partners').then(({ data }) => setPartners(data.partners || [])).catch(() => {});
  };
  useEffect(load, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/delivery-partners', form);
      toast.success('Delivery partner added!');
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.userMessage || 'Could not create partner.');
    }
  };

  const toggleActive = async (id) => {
    try {
      const { data } = await api.put(`/admin/delivery-partners/${id}/status`);
      toast.success(data.message);
      load();
    } catch (err) {
      toast.error(err.userMessage || 'Update failed.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-[#111111]">Delivery Partners</h2>
          <p className="text-xs text-neutral-500">Fleet status, active assignments, and earnings.</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#111111] text-[#F7D51D] text-xs font-extrabold">
          <Plus className="w-4 h-4" /> Add Partner
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {partners.map((p) => (
          <div key={p.id} className="bg-white rounded-3xl border border-neutral-200/70 p-5 shadow-card space-y-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#F7D51D] flex items-center justify-center font-extrabold text-[#111111]">
                  <Bike className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-[#111111]">{p.name}</p>
                  <p className="text-[11px] text-neutral-500">{p.vehicle_type} · {p.vehicle_number}</p>
                </div>
              </div>
              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${p.is_online ? 'bg-emerald-100 text-[#0C831F]' : 'bg-neutral-100 text-neutral-500'}`}>
                {p.is_online ? 'ONLINE' : 'OFFLINE'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center bg-[#F7F7F7] rounded-2xl p-2.5 text-xs">
              <div>
                <p className="text-[10px] text-neutral-400 font-bold">DELIVERIES</p>
                <p className="font-extrabold text-[#111111]">{p.total_deliveries}</p>
              </div>
              <div>
                <p className="text-[10px] text-neutral-400 font-bold">RATING</p>
                <p className="font-extrabold text-amber-600 inline-flex items-center gap-0.5">
                  <Star className="w-3 h-3 fill-amber-500" /> {Number(p.rating).toFixed(1)}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-neutral-400 font-bold">EARNINGS</p>
                <p className="font-extrabold text-[#0C831F]">{formatPrice(p.total_earnings)}</p>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-neutral-500">📞 {p.phone}</span>
              <button
                onClick={() => toggleActive(p.id)}
                className={`px-3 py-1 rounded-full font-bold text-[11px] ${p.is_active ? 'bg-emerald-50 text-[#0C831F]' : 'bg-red-50 text-red-600'}`}
              >
                {p.is_active ? 'Active' : 'Suspended'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 bg-[#F7D51D]">
              <h3 className="text-lg font-extrabold">Add Delivery Partner</h3>
              <button onClick={() => setModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-3 text-sm">
              <input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border" />
              <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border" />
              <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border" />
              <input required placeholder="Temporary Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border" />
              <select value={form.vehicle_type} onChange={(e) => setForm({ ...form, vehicle_type: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border">
                <option>Electric Scooter</option>
                <option>Bike</option>
                <option>Bicycle</option>
              </select>
              <input required placeholder="Vehicle Number (e.g. KA-01-EQ-1234)" value={form.vehicle_number} onChange={(e) => setForm({ ...form, vehicle_number: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border" />
              <input placeholder="License Number" value={form.license_number} onChange={(e) => setForm({ ...form, license_number: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-bold">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#111111] text-[#F7D51D] text-xs font-extrabold">Add Partner</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
