import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import { Bike, History, Wallet, User, LogOut, ExternalLink } from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';

export default function DeliveryLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/delivery/login');
  };

  return (
    <div className="min-h-screen bg-[#F7F7F7] flex flex-col">
      <header className="sticky top-0 z-40 bg-[#111111] text-white border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo variant="dark" size="sm" />
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full bg-[#F7D51D] text-[#111111] text-[10px] font-extrabold uppercase tracking-wide">
              Partner
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            {[
              { to: '/delivery', label: 'Active Orders', icon: Bike, end: true },
              { to: '/delivery/history', label: 'History', icon: History },
              { to: '/delivery/earnings', label: 'Earnings', icon: Wallet },
              { to: '/delivery/profile', label: 'Profile', icon: User },
            ].map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition ${
                    isActive
                      ? 'bg-[#F7D51D] text-[#111111]'
                      : 'text-neutral-300 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5" /> {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 text-[11px] font-bold hover:bg-white/20"
            >
              <ExternalLink className="w-3 h-3" /> Store
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-red-400 hover:bg-red-500/15"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 pb-24 md:pb-8">
        <Outlet />
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 grid grid-cols-4 h-16 z-40">
        {[
          { to: '/delivery', label: 'Orders', icon: Bike, end: true },
          { to: '/delivery/history', label: 'History', icon: History },
          { to: '/delivery/earnings', label: 'Earnings', icon: Wallet },
          { to: '/delivery/profile', label: user?.name?.split(' ')[0] || 'Profile', icon: User },
        ].map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 text-[10px] font-bold ${
                isActive ? 'text-[#0C831F]' : 'text-neutral-400'
              }`
            }
          >
            <Icon className="w-4 h-4" />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
