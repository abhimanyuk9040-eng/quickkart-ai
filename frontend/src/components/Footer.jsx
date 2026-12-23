import { Link } from 'react-router-dom';
import { ShieldCheck, Zap, Clock, Headphones } from 'lucide-react';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="bg-[#111111] text-white mt-16">
      {/* Value strip */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: Zap, title: '10-Minute Delivery', desc: 'Hyperlocal dark stores near you' },
            { icon: ShieldCheck, title: 'Quality Checked', desc: 'Farm-fresh, hand-picked items' },
            { icon: Clock, title: 'Live Order Tracking', desc: 'Real-time updates via Socket.io' },
            { icon: Headphones, title: 'Instant Support', desc: 'No-questions-asked replacements' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F7D51D]/15 text-[#F7D51D] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold">{title}</p>
                <p className="text-xs text-neutral-400">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2 md:col-span-1 space-y-3">
          <Logo variant="dark" />
          <p className="text-xs text-neutral-400 leading-relaxed">
            Your neighborhood instant grocery store. Fresh produce, dairy, snacks, and daily essentials delivered to your doorstep in minutes.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#F7D51D] mb-3">
            Shop
          </h4>
          <ul className="space-y-2 text-xs text-neutral-300">
            <li><Link to="/categories" className="hover:text-[#F7D51D] transition">All Categories</Link></li>
            <li><Link to="/products" className="hover:text-[#F7D51D] transition">All Products</Link></li>
            <li><Link to="/category/fruits-vegetables" className="hover:text-[#F7D51D] transition">Fruits & Vegetables</Link></li>
            <li><Link to="/category/dairy-bread-eggs" className="hover:text-[#F7D51D] transition">Dairy, Bread & Eggs</Link></li>
            <li><Link to="/category/snacks-munchies" className="hover:text-[#F7D51D] transition">Snacks & Munchies</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#F7D51D] mb-3">
            Account
          </h4>
          <ul className="space-y-2 text-xs text-neutral-300">
            <li><Link to="/account" className="hover:text-[#F7D51D] transition">My Profile</Link></li>
            <li><Link to="/account/orders" className="hover:text-[#F7D51D] transition">My Orders</Link></li>
            <li><Link to="/account/addresses" className="hover:text-[#F7D51D] transition">Saved Addresses</Link></li>
            <li><Link to="/account/wishlist" className="hover:text-[#F7D51D] transition">Wishlist</Link></li>
            <li><Link to="/cart" className="hover:text-[#F7D51D] transition">Shopping Cart</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#F7D51D] mb-3">
            Portals
          </h4>
          <ul className="space-y-2 text-xs text-neutral-300">
            <li><Link to="/admin/login" className="hover:text-[#F7D51D] transition">Admin Console</Link></li>
            <li><Link to="/delivery/login" className="hover:text-[#F7D51D] transition">Delivery Partner App</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-neutral-400">
          <span>© {new Date().getFullYear()} QuickKart Technologies Pvt. Ltd. All rights reserved.</span>
          <span>Built for instant hyperlocal commerce</span>
        </div>
      </div>
    </footer>
  );
}
