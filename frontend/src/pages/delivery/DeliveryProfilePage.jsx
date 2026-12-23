import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function DeliveryProfilePage() {
  const [form, setForm] = useState({ name: '', phone: '', vehicle_type: '', vehicle_number: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/delivery/profile').then(({ data }) => {
      const p = data.partner;
      if (p) {
        setForm({
          name: p.name || '',
          phone: p.phone || '',
          vehicle_type: p.vehicle_type || '',
          vehicle_number: p.vehicle_number || '',
        });
      }
    }).catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/delivery/profile', form);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.userMessage || 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-neutral-200/70 p-6 shadow-card max-w-lg">
      <h1 className="text-xl font-extrabold text-[#111111] mb-4">Partner Profile</h1>
      <form onSubmit={handleSave} className="space-y-4 text-sm">
        <div>
          <label className="text-xs font-bold text-neutral-500 block mb-1">Full Name</label>
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border" />
        </div>
        <div>
          <label className="text-xs font-bold text-neutral-500 block mb-1">Phone Number</label>
          <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border" />
        </div>
        <div>
          <label className="text-xs font-bold text-neutral-500 block mb-1">Vehicle Type</label>
          <select value={form.vehicle_type} onChange={(e) => setForm({ ...form, vehicle_type: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border">
            <option>Electric Scooter</option>
            <option>Bike</option>
            <option>Bicycle</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-bold text-neutral-500 block mb-1">Vehicle Number</label>
          <input required value={form.vehicle_number} onChange={(e) => setForm({ ...form, vehicle_number: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border" />
        </div>
        <button disabled={saving} type="submit" className="px-6 py-2.5 rounded-xl bg-[#111111] text-[#F7D51D] text-sm font-extrabold">
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
