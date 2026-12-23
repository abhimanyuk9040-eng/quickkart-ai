import { useEffect, useState } from 'react';
import api from '../../services/api';
import { formatPrice, formatDateTime } from '../../utils/formatters';

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState({});
  const [method, setMethod] = useState('all');

  useEffect(() => {
    api.get('/payments', { params: { method } })
      .then(({ data }) => {
        setPayments(data.payments || []);
        setSummary(data.summary || {});
      })
      .catch(() => {});
  }, [method]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[#111111]">Payments Ledger</h2>
          <p className="text-xs text-neutral-500">Razorpay, UPI, and Cash on Delivery transaction logs.</p>
        </div>
        <select value={method} onChange={(e) => setMethod(e.target.value)} className="px-4 py-2 rounded-xl border bg-white text-xs font-bold">
          <option value="all">All Methods</option>
          <option value="razorpay">Razorpay</option>
          <option value="upi">UPI</option>
          <option value="cod">Cash on Delivery</option>
        </select>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border p-5 shadow-card">
          <p className="text-xs font-bold text-neutral-500">Total Collected</p>
          <p className="text-2xl font-extrabold text-[#0C831F] mt-1">{formatPrice(summary.total_collected)}</p>
        </div>
        <div className="bg-white rounded-2xl border p-5 shadow-card">
          <p className="text-xs font-bold text-neutral-500">Pending (COD)</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1">{formatPrice(summary.total_pending)}</p>
        </div>
        <div className="bg-white rounded-2xl border p-5 shadow-card">
          <p className="text-xs font-bold text-neutral-500">Total Refunded</p>
          <p className="text-2xl font-extrabold text-red-600 mt-1">{formatPrice(summary.total_refunded)}</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-neutral-200/70 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F7F7] text-neutral-500 uppercase font-bold">
              <tr>
                <th className="px-5 py-3">Order #</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Method</th>
                <th className="px-5 py-3">Reference</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {payments.map((pay) => (
                <tr key={pay.id} className="hover:bg-neutral-50">
                  <td className="px-5 py-3 font-extrabold">{pay.order_number}</td>
                  <td className="px-5 py-3">{pay.customer_name}</td>
                  <td className="px-5 py-3 uppercase font-bold">{pay.payment_method}</td>
                  <td className="px-5 py-3 font-mono text-[11px] text-neutral-500">
                    {pay.razorpay_payment_id || pay.upi_id || pay.transaction_ref || '—'}
                  </td>
                  <td className="px-5 py-3 font-extrabold">{formatPrice(pay.amount)}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2.5 py-0.5 rounded-full font-bold capitalize ${
                      pay.status === 'paid' ? 'bg-emerald-100 text-[#0C831F]' : pay.status === 'refunded' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {pay.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-neutral-500">{formatDateTime(pay.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
