import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Bike, ShoppingBag, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import Logo from '../../components/Logo';
import { useAuth } from '../../context/AuthContext';

export function CustomerLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'delivery_partner') navigate('/delivery');
      else navigate('/');
    } catch (err) {
      toast.error(err.userMessage || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-10">
      <div className="bg-white rounded-3xl border border-neutral-200/70 shadow-card w-full max-w-md p-8">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <Logo size="lg" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#111111]">Welcome back!</h1>
          <p className="text-xs text-neutral-500 mt-1">Login to get groceries delivered in 10 minutes.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-neutral-600 block mb-1">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="ananya@example.com"
              className="w-full px-4 py-3 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F7D51D]"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-neutral-600 block mb-1">Password</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F7D51D]"
            />
          </div>
          <button
            disabled={loading}
            type="submit"
            className="w-full h-12 rounded-2xl bg-[#111111] hover:bg-neutral-800 text-[#F7D51D] font-extrabold text-sm inline-flex items-center justify-center gap-2 transition"
          >
            {loading ? 'Signing in...' : 'Login'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-5 p-3 rounded-xl bg-[#FFF9D6] text-[11px] text-neutral-700 space-y-1">
          <p className="font-extrabold text-[#111111]">Demo Customer Credentials:</p>
          <p><code>ananya@example.com</code> / <code>Customer@123</code></p>
        </div>

        <p className="text-center text-xs text-neutral-600 mt-5">
          New to QuickKart?{' '}
          <Link to="/register" className="font-extrabold text-[#0C831F] hover:underline">
            Create an account
          </Link>
        </p>

        <div className="flex items-center justify-center gap-4 mt-5 pt-4 border-t border-neutral-100 text-[11px] font-bold text-neutral-500">
          <Link to="/admin/login" className="hover:text-[#111111] inline-flex items-center gap-1">
            <Shield className="w-3.5 h-3.5" /> Admin Portal
          </Link>
          <Link to="/delivery/login" className="hover:text-[#111111] inline-flex items-center gap-1">
            <Bike className="w-3.5 h-3.5" /> Delivery Partner
          </Link>
        </div>
      </div>
    </div>
  );
}

export function CustomerRegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      toast.error(err.userMessage || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-10">
      <div className="bg-white rounded-3xl border border-neutral-200/70 shadow-card w-full max-w-md p-8">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <Logo size="lg" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#111111]">Create your account</h1>
          <p className="text-xs text-neutral-500 mt-1">Start shopping fresh essentials in minutes.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F7D51D]" />
          <input required type="email" placeholder="Email Address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F7D51D]" />
          <input placeholder="Phone Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F7D51D]" />
          <input required minLength={6} type="password" placeholder="Password (min 6 characters)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F7D51D]" />
          <button
            disabled={loading}
            type="submit"
            className="w-full h-12 rounded-2xl bg-[#0C831F] hover:bg-[#096918] text-white font-extrabold text-sm transition"
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <p className="text-center text-xs text-neutral-600 mt-5">
          Already have an account?{' '}
          <Link to="/login" className="font-extrabold text-[#111111] hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RolePortalLoginPage({ role = 'admin' }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const isAdmin = role === 'admin';
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password, role);
      navigate(isAdmin ? '/admin' : '/delivery');
    } catch (err) {
      toast.error(err.userMessage || 'Invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#111111] flex items-center justify-center px-4 py-10">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-[#F7D51D] flex items-center justify-center mb-3 shadow">
            {isAdmin ? <Shield className="w-7 h-7 text-[#111111]" /> : <Bike className="w-7 h-7 text-[#111111]" />}
          </div>
          <h1 className="text-2xl font-extrabold text-[#111111]">
            {isAdmin ? 'Admin Console Login' : 'Delivery Partner Login'}
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            {isAdmin
              ? 'Manage products, orders, inventory & analytics.'
              : 'Accept deliveries, update statuses & track earnings.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            required
            placeholder={isAdmin ? 'admin@quickkart.in' : 'rajesh@quickkart.in'}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-4 py-3 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F7D51D]"
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full px-4 py-3 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F7D51D]"
          />
          <button
            disabled={loading}
            type="submit"
            className="w-full h-12 rounded-2xl bg-[#111111] hover:bg-neutral-800 text-[#F7D51D] font-extrabold text-sm transition"
          >
            {loading ? 'Signing in...' : `Sign in as ${isAdmin ? 'Admin' : 'Partner'}`}
          </button>
        </form>

        <div className="mt-5 p-3 rounded-xl bg-[#FFF9D6] text-[11px] text-neutral-700 space-y-1">
          <p className="font-extrabold text-[#111111]">Demo Credentials:</p>
          {isAdmin ? (
            <p><code>admin@quickkart.in</code> / <code>Admin@123</code></p>
          ) : (
            <p><code>rajesh@quickkart.in</code> / <code>Partner@123</code></p>
          )}
        </div>

        <div className="mt-5 text-center">
          <Link to="/" className="text-xs font-bold text-neutral-500 hover:text-[#111111] inline-flex items-center gap-1">
            <ShoppingBag className="w-3.5 h-3.5" /> Back to Customer Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
