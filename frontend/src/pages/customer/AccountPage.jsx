import { useEffect, useState } from 'react';
import { NavLink, Routes, Route, Link, useNavigate } from 'react-router-dom';
import {
  User,
  MapPin,
  Package,
  Heart,
  Lock,
  LogOut,
  Plus,
  Trash2,
  Eye,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import ProductCard from '../../components/ProductCard';
import EmptyState from '../../components/EmptyState';
import { ORDER_STATUS_BADGES, formatPrice, formatDateTime } from '../../utils/formatters';

function ProfileTab() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(form);
    } catch (err) {
      toast.error(err.userMessage || 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-neutral-200/70 p-6 shadow-card">
      <h2 className="text-xl font-extrabold text-[#111111] mb-1">My Profile</h2>
      <p className="text-xs text-neutral-500 mb-6">Update your personal contact details.</p>
      <form onSubmit={handleSubmit} className="max-w-md space-y-4">
        <div>
          <label className="text-xs font-bold text-neutral-600 block mb-1">Full Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F7D51D]"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-neutral-600 block mb-1">Email Address</label>
          <input
            disabled
            value={user?.email || ''}
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50 text-sm text-neutral-500"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-neutral-600 block mb-1">Phone Number</label>
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F7D51D]"
          />
        </div>
        <button
          disabled={saving}
          type="submit"
          className="px-6 py-2.5 rounded-xl bg-[#111111] text-[#F7D51D] text-sm font-extrabold hover:bg-neutral-800 transition"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}

function AddressesTab() {
  const [addresses, setAddresses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    label: 'Home',
    recipient_name: '',
    phone: '',
    address_line1: '',
    address_line2: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560034',
    is_default: false,
  });

  const load = () => {
    api.get('/addresses').then(({ data }) => setAddresses(data.addresses || [])).catch(() => {});
  };
  useEffect(load, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post('/addresses', form);
      toast.success('Address added!');
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.userMessage || 'Could not add address.');
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/addresses/${id}`);
    toast.success('Address deleted.');
    load();
  };

  return (
    <div className="bg-white rounded-3xl border border-neutral-200/70 p-6 shadow-card space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold text-[#111111]">Saved Addresses</h2>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F7D51D] text-[#111111] text-xs font-extrabold"
        >
          <Plus className="w-4 h-4" /> Add New
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="grid sm:grid-cols-2 gap-3 bg-[#F7F7F7] p-4 rounded-2xl border border-neutral-200">
          <select value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} className="px-3 py-2 rounded-xl border bg-white text-sm">
            <option>Home</option>
            <option>Work</option>
            <option>Other</option>
          </select>
          <input required placeholder="Recipient Name" value={form.recipient_name} onChange={(e) => setForm({ ...form, recipient_name: e.target.value })} className="px-3 py-2 rounded-xl border bg-white text-sm" />
          <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="px-3 py-2 rounded-xl border bg-white text-sm" />
          <input required placeholder="Address Line 1" value={form.address_line1} onChange={(e) => setForm({ ...form, address_line1: e.target.value })} className="px-3 py-2 rounded-xl border bg-white text-sm" />
          <input placeholder="Street / Area" value={form.address_line2} onChange={(e) => setForm({ ...form, address_line2: e.target.value })} className="px-3 py-2 rounded-xl border bg-white text-sm" />
          <input required placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="px-3 py-2 rounded-xl border bg-white text-sm" />
          <input required placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="px-3 py-2 rounded-xl border bg-white text-sm" />
          <input required placeholder="Pincode" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} className="px-3 py-2 rounded-xl border bg-white text-sm" />
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl border text-xs font-bold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#111111] text-[#F7D51D] text-xs font-bold">Save</button>
          </div>
        </form>
      )}

      {addresses.length === 0 ? (
        <p className="text-sm text-neutral-500">No saved addresses yet.</p>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {addresses.map((addr) => (
            <div key={addr.id} className="p-4 rounded-2xl border border-neutral-200 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-extrabold uppercase bg-[#FFF9D6] px-2 py-0.5 rounded">{addr.label}</span>
                  {addr.is_default ? <span className="text-[10px] font-bold text-[#0C831F]">DEFAULT</span> : null}
                </div>
                <p className="text-sm font-bold text-[#111111]">{addr.recipient_name}</p>
                <p className="text-xs text-neutral-600 mt-0.5">{addr.address_line1}{addr.address_line2 ? `, ${addr.address_line2}` : ''}</p>
                <p className="text-xs text-neutral-500">{addr.city}, {addr.state} - {addr.pincode}</p>
                <p className="text-xs font-semibold mt-1">📞 {addr.phone}</p>
              </div>
              <button
                onClick={() => handleDelete(addr.id)}
                className="mt-3 text-xs font-bold text-red-500 hover:text-red-700 inline-flex items-center gap-1 self-end"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function OrdersTab() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get('/orders')
      .then(({ data }) => setOrders(data.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleCancel = async (orderId) => {
    if (!window.confirm('Cancel this order?')) return;
    try {
      await api.put(`/orders/${orderId}/status`, { status: 'cancelled', cancel_reason: 'Customer cancelled' });
      toast.success('Order cancelled.');
      load();
    } catch (err) {
      toast.error(err.userMessage || 'Could not cancel order.');
    }
  };

  if (loading) {
    return <div className="bg-white rounded-3xl p-8 text-center text-sm text-neutral-500">Loading orders...</div>;
  }

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={Package}
        title="No orders yet"
        description="Your completed and active orders will appear here."
        actionLabel="Start Shopping"
        actionTo="/products"
      />
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => {
        const badge = ORDER_STATUS_BADGES[order.status] || ORDER_STATUS_BADGES.order_placed;
        const canCancel = ['order_placed', 'order_confirmed', 'preparing_order'].includes(order.status);
        return (
          <div key={order.id} className="bg-white rounded-3xl border border-neutral-200/70 p-5 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-neutral-100">
              <div>
                <p className="text-sm font-extrabold text-[#111111]">{order.order_number}</p>
                <p className="text-xs text-neutral-500">{formatDateTime(order.created_at)}</p>
              </div>
              <span className={`text-xs font-extrabold px-3 py-1 rounded-full border ${badge.className}`}>
                {badge.label}
              </span>
            </div>
            <div className="pt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-neutral-600">
                <strong>{order.item_count || 0}</strong> item(s) · Payment:{' '}
                <strong className="uppercase">{order.payment_method}</strong> ({order.payment_status})
              </div>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold text-[#111111] mr-2">
                  {formatPrice(order.total_amount)}
                </span>
                {canCancel && (
                  <button
                    onClick={() => handleCancel(order.id)}
                    className="px-3 py-1.5 rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-bold"
                  >
                    Cancel
                  </button>
                )}
                <Link
                  to={`/track/${order.id}`}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-[#111111] text-[#F7D51D] text-xs font-bold"
                >
                  <Eye className="w-3.5 h-3.5" /> Track
                </Link>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function WishlistTab() {
  const { items } = useWishlist();
  if (items.length === 0) {
    return (
      <EmptyState
        icon={Heart}
        title="Your wishlist is empty"
        description="Tap the heart icon on products you love to save them here."
        actionLabel="Browse Products"
        actionTo="/products"
      />
    );
  }
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
      {items.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

function PasswordTab() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirm) {
      return toast.error('New passwords do not match.');
    }
    setSaving(true);
    try {
      await api.put('/auth/change-password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      toast.success('Password updated successfully!');
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(err.userMessage || 'Could not update password.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-neutral-200/70 p-6 shadow-card">
      <h2 className="text-xl font-extrabold text-[#111111] mb-4">Change Password</h2>
      <form onSubmit={handleSubmit} className="max-w-md space-y-4">
        <input type="password" required placeholder="Current Password" value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border text-sm" />
        <input type="password" required minLength={6} placeholder="New Password (min 6 chars)" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border text-sm" />
        <input type="password" required placeholder="Confirm New Password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border text-sm" />
        <button disabled={saving} type="submit" className="px-6 py-2.5 rounded-xl bg-[#111111] text-[#F7D51D] text-sm font-extrabold">
          {saving ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}

export default function AccountPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="grid lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-3">
          <div className="bg-white rounded-3xl border border-neutral-200/70 p-4 shadow-card space-y-1">
            <div className="flex items-center gap-3 p-3 border-b border-neutral-100 mb-2">
              <div className="w-11 h-11 rounded-2xl bg-[#F7D51D] text-[#111111] flex items-center justify-center font-extrabold text-lg">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[#111111] truncate">{user?.name}</p>
                <p className="text-[11px] text-neutral-500 truncate">{user?.email}</p>
              </div>
            </div>
            {[
              { to: '/account', icon: User, label: 'Profile', end: true },
              { to: '/account/orders', icon: Package, label: 'My Orders' },
              { to: '/account/addresses', icon: MapPin, label: 'Saved Addresses' },
              { to: '/account/wishlist', icon: Heart, label: 'Wishlist' },
              { to: '/account/password', icon: Lock, label: 'Change Password' },
            ].map(({ to, icon: Icon, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-bold transition ${
                    isActive ? 'bg-[#F7D51D] text-[#111111]' : 'text-neutral-600 hover:bg-neutral-50'
                  }`
                }
              >
                <Icon className="w-4 h-4" /> {label}
              </NavLink>
            ))}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-bold text-red-600 hover:bg-red-50 mt-2"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </aside>

        <div className="lg:col-span-9">
          <Routes>
            <Route index element={<ProfileTab />} />
            <Route path="orders" element={<OrdersTab />} />
            <Route path="addresses" element={<AddressesTab />} />
            <Route path="wishlist" element={<WishlistTab />} />
            <Route path="password" element={<PasswordTab />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
