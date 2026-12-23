import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  ChevronDown,
  Search,
  ShoppingCart,
  User,
  LogOut,
  Heart,
  Package,
  LayoutDashboard,
  Bike,
  Clock,
  X,
} from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLocationContext } from '../context/LocationContext';
import api, { resolveImageUrl } from '../services/api';
import { formatPrice } from '../utils/formatters';

const RECENT_KEY = 'qk_recent_searches';

export default function Navbar() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { cart, setIsDrawerOpen } = useCart();
  const { location, setIsModalOpen } = useLocationContext();

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState({ products: [], categories: [] });
  const [showDropdown, setShowDropdown] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const searchRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setSuggestions({ products: [], categories: [] });
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get('/products/suggestions', { params: { q: trimmed } });
        setSuggestions({ products: data.products || [], categories: data.categories || [] });
      } catch {}
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  const saveRecent = (term) => {
    const clean = term.trim();
    if (!clean) return;
    const next = [clean, ...recentSearches.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
    setRecentSearches(next);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    saveRecent(query);
    setShowDropdown(false);
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  const handleLogout = async () => {
    setShowProfileMenu(false);
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-neutral-200/80 shadow-sticky">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="h-[72px] flex items-center gap-3 md:gap-5">
          {/* Logo */}
          <Link to="/" className="shrink-0">
            <Logo />
          </Link>

          {/* Divider */}
          <div className="hidden lg:block h-8 w-px bg-neutral-200" />

          {/* Location selector */}
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="hidden md:flex flex-col items-start text-left max-w-[200px] hover:bg-neutral-50 px-2.5 py-1.5 rounded-xl transition shrink-0"
          >
            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#111111]">
              <span className="w-2 h-2 rounded-full bg-[#0C831F] animate-pulse" />
              Delivery in {location.eta} mins
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-neutral-500 truncate max-w-[180px]">
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="truncate">{location.label}</span>
              <ChevronDown className="w-3.5 h-3.5 shrink-0" />
            </span>
          </button>

          {/* Search bar */}
          <div ref={searchRef} className="flex-1 relative min-w-0">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onFocus={() => setShowDropdown(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowDropdown(true);
                }}
                placeholder='Search "milk", "mango", "chips", "atta"...'
                className="w-full h-11 pl-10 pr-9 rounded-2xl bg-[#F7F7F7] border border-neutral-200 text-sm text-[#111111] placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:border-[#111111] focus:ring-2 focus:ring-[#F7D51D] transition"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </form>

            {/* Suggestions Dropdown */}
            {showDropdown && (
              <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-neutral-200 overflow-hidden z-50 max-h-[420px] overflow-y-auto">
                {!query.trim() ? (
                  <div className="p-4">
                    {recentSearches.length > 0 ? (
                      <>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
                            Recent Searches
                          </span>
                          <button
                            onClick={() => {
                              setRecentSearches([]);
                              localStorage.removeItem(RECENT_KEY);
                            }}
                            className="text-[11px] font-semibold text-neutral-500 hover:text-red-500"
                          >
                            Clear
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {recentSearches.map((term) => (
                            <button
                              key={term}
                              onClick={() => {
                                setQuery(term);
                                setShowDropdown(false);
                                navigate(`/search?q=${encodeURIComponent(term)}`);
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F7F7F7] hover:bg-[#FFF9D6] text-xs font-semibold text-[#111111] transition"
                            >
                              <Clock className="w-3 h-3 text-neutral-400" />
                              {term}
                            </button>
                          ))}
                        </div>
                      </>
                    ) : (
                      <p className="text-xs text-neutral-500">
                        Try searching for fresh fruits, dairy, snacks, or household staples.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="p-2">
                    {suggestions.categories.length > 0 && (
                      <div className="mb-2">
                        <p className="text-[10px] font-bold text-neutral-400 uppercase px-2.5 py-1">
                          Categories
                        </p>
                        {suggestions.categories.map((cat) => (
                          <button
                            key={cat.id}
                            onClick={() => {
                              setShowDropdown(false);
                              navigate(`/category/${cat.slug}`);
                            }}
                            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-[#FFF9D6] text-left text-xs font-bold text-[#111111]"
                          >
                            <img
                              src={resolveImageUrl(cat.image_url)}
                              alt={cat.name}
                              className="w-7 h-7 rounded-lg object-cover"
                            />
                            {cat.name}
                          </button>
                        ))}
                      </div>
                    )}

                    {suggestions.products.length > 0 ? (
                      <div>
                        <p className="text-[10px] font-bold text-neutral-400 uppercase px-2.5 py-1">
                          Products
                        </p>
                        {suggestions.products.map((prod) => (
                          <button
                            key={prod.id}
                            onClick={() => {
                              saveRecent(prod.name);
                              setShowDropdown(false);
                              navigate(`/product/${prod.id}`);
                            }}
                            className="w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-xl hover:bg-[#F7F7F7] text-left transition"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={resolveImageUrl(prod.image_url)}
                                alt={prod.name}
                                className="w-9 h-9 rounded-lg object-contain bg-[#F7F7F7] shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-[#111111] truncate">{prod.name}</p>
                                <p className="text-[11px] text-neutral-500">
                                  {prod.brand} · {prod.unit}
                                </p>
                              </div>
                            </div>
                            <span className="text-xs font-extrabold text-[#111111] shrink-0">
                              {formatPrice(prod.price)}
                            </span>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="p-4 text-center text-xs text-neutral-500">
                        Press Enter to search for &ldquo;{query}&rdquo;
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Auth / Profile */}
          <div ref={profileRef} className="relative shrink-0">
            {isAuthenticated ? (
              <button
                onClick={() => setShowProfileMenu((v) => !v)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-neutral-100 transition"
              >
                <div className="w-8 h-8 rounded-full bg-[#111111] text-[#F7D51D] flex items-center justify-center text-xs font-extrabold">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <span className="hidden xl:block text-sm font-bold text-[#111111] max-w-[100px] truncate">
                  {user?.name?.split(' ')[0]}
                </span>
                <ChevronDown className="w-4 h-4 text-neutral-500 hidden sm:block" />
              </button>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-bold text-[#111111] hover:bg-neutral-100 transition"
              >
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">Login</span>
              </Link>
            )}

            {showProfileMenu && isAuthenticated && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-neutral-200 py-2 z-50">
                <div className="px-4 py-2 border-b border-neutral-100">
                  <p className="text-sm font-extrabold text-[#111111] truncate">{user.name}</p>
                  <p className="text-[11px] text-neutral-500 truncate">{user.email}</p>
                </div>

                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-[#111111] hover:bg-[#FFF9D6]"
                  >
                    <LayoutDashboard className="w-4 h-4" /> Admin Dashboard
                  </Link>
                )}
                {user.role === 'delivery_partner' && (
                  <Link
                    to="/delivery"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-[#111111] hover:bg-[#FFF9D6]"
                  >
                    <Bike className="w-4 h-4" /> Delivery Panel
                  </Link>
                )}
                {user.role === 'customer' && (
                  <>
                    <Link
                      to="/account"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
                    >
                      <User className="w-4 h-4" /> My Profile
                    </Link>
                    <Link
                      to="/account/orders"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
                    >
                      <Package className="w-4 h-4" /> My Orders
                    </Link>
                    <Link
                      to="/account/wishlist"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
                    >
                      <Heart className="w-4 h-4" /> Wishlist
                    </Link>
                  </>
                )}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 border-t border-neutral-100 mt-1"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </div>
            )}
          </div>

          {/* Cart Button */}
          <button
            onClick={() => setIsDrawerOpen(true)}
            className="inline-flex items-center gap-2.5 h-11 px-3.5 sm:px-4 rounded-2xl bg-[#0C831F] hover:bg-[#096918] text-white font-extrabold text-sm shadow-sm transition shrink-0"
          >
            <ShoppingCart className="w-4 h-4" strokeWidth={2.5} />
            {cart.itemCount > 0 ? (
              <div className="text-left leading-tight hidden sm:block">
                <div className="text-[10px] font-semibold opacity-90">{cart.itemCount} items</div>
                <div className="text-xs font-extrabold">{formatPrice(cart.totalAmount)}</div>
              </div>
            ) : (
              <span className="hidden sm:inline">My Cart</span>
            )}
            {cart.itemCount > 0 && (
              <span className="sm:hidden bg-[#F7D51D] text-[#111111] text-[10px] font-extrabold px-1.5 py-0.5 rounded-full">
                {cart.itemCount}
              </span>
            )}
          </button>
        </div>

        {/* Mobile location row */}
        <button
          onClick={() => setIsModalOpen(true)}
          className="md:hidden w-full flex items-center justify-between pb-2.5 text-xs text-neutral-600"
        >
          <span className="inline-flex items-center gap-1.5 font-bold text-[#111111] truncate">
            <MapPin className="w-3.5 h-3.5 text-[#0C831F]" />
            Delivering to <span className="underline">{location.label}</span>
          </span>
          <span className="text-[#0C831F] font-extrabold shrink-0">{location.eta} mins</span>
        </button>
      </div>
    </header>
  );
}
