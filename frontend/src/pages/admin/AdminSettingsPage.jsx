import { useEffect, useState } from 'react';
import { Save, CheckCircle2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({});
  const [integrations, setIntegrations] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/admin/settings').then(({ data }) => {
      setSettings(data.settings || {});
      setIntegrations(data.integrations || {});
    }).catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/admin/settings', settings);
      setSettings(data.settings);
      toast.success('Settings saved!');
    } catch (err) {
      toast.error(err.userMessage || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-extrabold text-[#111111]">Store Settings</h2>
        <p className="text-xs text-neutral-500">Configure delivery fees, dark store location, and integrations.</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {[
          { label: 'Razorpay Payment Gateway', ok: integrations.razorpay, note: integrations.razorpay ? 'Live test keys configured' : 'Running local test mode (set keys in backend/.env)' },
          { label: 'Cloudinary Image Storage', ok: integrations.cloudinary, note: integrations.cloudinary ? 'Connected to Cloudinary' : 'Using local /uploads storage fallback' },
        ].map((item) => (
          <div key={item.label} className="bg-white rounded-2xl border p-4 flex items-start gap-3 shadow-card">
            {item.ok ? <CheckCircle2 className="w-5 h-5 text-[#0C831F] shrink-0" /> : <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />}
            <div>
              <p className="text-xs font-extrabold text-[#111111]">{item.label}</p>
              <p className="text-[11px] text-neutral-500 mt-0.5">{item.note}</p>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-3xl border border-neutral-200/70 p-6 shadow-card grid sm:grid-cols-2 gap-4 text-sm">
        <div>
          <label className="text-xs font-bold text-neutral-500 block mb-1">Store Name</label>
          <input value={settings.store_name || ''} onChange={(e) => setSettings({ ...settings, store_name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border" />
        </div>
        <div>
          <label className="text-xs font-bold text-neutral-500 block mb-1">Tagline</label>
          <input value={settings.store_tagline || ''} onChange={(e) => setSettings({ ...settings, store_tagline: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border" />
        </div>
        <div>
          <label className="text-xs font-bold text-neutral-500 block mb-1">Support Email</label>
          <input value={settings.support_email || ''} onChange={(e) => setSettings({ ...settings, support_email: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border" />
        </div>
        <div>
          <label className="text-xs font-bold text-neutral-500 block mb-1">Support Phone</label>
          <input value={settings.support_phone || ''} onChange={(e) => setSettings({ ...settings, support_phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border" />
        </div>
        <div className="sm:col-span-2">
          <label className="text-xs font-bold text-neutral-500 block mb-1">Dark Store Pickup Address</label>
          <input value={settings.dark_store_address || ''} onChange={(e) => setSettings({ ...settings, dark_store_address: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border" />
        </div>
        <div>
          <label className="text-xs font-bold text-neutral-500 block mb-1">Delivery Fee (₹)</label>
          <input type="number" value={settings.delivery_fee ?? ''} onChange={(e) => setSettings({ ...settings, delivery_fee: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border" />
        </div>
        <div>
          <label className="text-xs font-bold text-neutral-500 block mb-1">Free Delivery Threshold (₹)</label>
          <input type="number" value={settings.free_delivery_threshold ?? ''} onChange={(e) => setSettings({ ...settings, free_delivery_threshold: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border" />
        </div>
        <div>
          <label className="text-xs font-bold text-neutral-500 block mb-1">Handling Fee (₹)</label>
          <input type="number" value={settings.handling_fee ?? ''} onChange={(e) => setSettings({ ...settings, handling_fee: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border" />
        </div>
        <div>
          <label className="text-xs font-bold text-neutral-500 block mb-1">Delivery Partner Payout / Order (₹)</label>
          <input type="number" value={settings.delivery_partner_payout ?? ''} onChange={(e) => setSettings({ ...settings, delivery_partner_payout: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border" />
        </div>
        <div className="sm:col-span-2 flex justify-end pt-2">
          <button disabled={saving} type="submit" className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#111111] text-[#F7D51D] text-sm font-extrabold">
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
