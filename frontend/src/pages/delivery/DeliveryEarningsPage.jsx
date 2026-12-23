import { useEffect, useState } from 'react';
import { Wallet, CheckCircle2, Star } from 'lucide-react';
import api from '../../services/api';
import { formatPrice } from '../../utils/formatters';

export default function DeliveryEarningsPage() {
  const [partner, setPartner] = useState(null);
  const [stats, setStats] = useState({});

  useEffect(() => {
    api.get('/delivery/profile')
      .then(({ data }) => {
        setPartner(data.partner);
        setStats(data.stats || {});
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#111111]">Earnings Dashboard</h1>

      <div className="bg-[#111111] text-white rounded-3xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4 shadow-card">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#F7D51D]">Lifetime Earnings</p>
          <p className="text-4xl font-extrabold mt-1">{formatPrice(partner?.total_earnings || 0)}</p>
          <p className="text-xs text-neutral-400 mt-1">Includes base payouts across completed orders.</p>
        </div>
        <div className="w-16 h-16 rounded-2xl bg-[#F7D51D] text-[#111111] flex items-center justify-center">
          <Wallet className="w-8 h-8" />
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border p-5 shadow-card">
          <p className="text-xs font-bold text-neutral-500">Today's Earnings</p>
          <p className="text-2xl font-extrabold text-[#0C831F] mt-1">{formatPrice(stats.today_earnings || 0)}</p>
        </div>
        <div className="bg-white rounded-2xl border p-5 shadow-card">
          <p className="text-xs font-bold text-neutral-500">Total Deliveries</p>
          <p className="text-2xl font-extrabold text-[#111111] mt-1 inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-5 h-5 text-[#0C831F]" /> {partner?.total_deliveries || 0}
          </p>
        </div>
        <div className="bg-white rounded-2xl border p-5 shadow-card">
          <p className="text-xs font-bold text-neutral-500">Partner Rating</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1 inline-flex items-center gap-1.5">
            <Star className="w-5 h-5 fill-amber-500" /> {Number(partner?.rating || 4.8).toFixed(2)}
          </p>
        </div>
      </div>
    </div>
  );
}
