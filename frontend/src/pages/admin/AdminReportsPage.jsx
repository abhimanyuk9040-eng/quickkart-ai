import { useEffect, useState } from 'react';
import { FileSpreadsheet, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const REPORT_TYPES = [
  { key: 'daily', label: 'Daily Sales' },
  { key: 'weekly', label: 'Weekly Sales' },
  { key: 'monthly', label: 'Monthly Sales' },
  { key: 'yearly', label: 'Yearly Sales' },
  { key: 'products', label: 'Product Sales' },
  { key: 'customers', label: 'Customers' },
  { key: 'orders', label: 'Orders' },
];

export default function AdminReportsPage() {
  const [type, setType] = useState('daily');
  const [report, setReport] = useState({ title: '', headers: [], rows: [] });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get('/admin/reports', { params: { type, format: 'json' } })
      .then(({ data }) => setReport(data))
      .catch(() => toast.error('Could not load report.'))
      .finally(() => setLoading(false));
  }, [type]);

  const downloadFile = async (format) => {
    try {
      const res = await api.get('/admin/reports', {
        params: { type, format },
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `quickkart-${type}-report.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success(`Downloaded ${format.toUpperCase()} report!`);
    } catch {
      toast.error(`Failed to export ${format.toUpperCase()}.`);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[#111111]">Analytics Reports</h2>
          <p className="text-xs text-neutral-500">Generate & export business reports in CSV or PDF format.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => downloadFile('csv')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0C831F] hover:bg-[#096918] text-white text-xs font-extrabold transition"
          >
            <FileSpreadsheet className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={() => downloadFile('pdf')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#111111] text-[#F7D51D] text-xs font-extrabold hover:bg-neutral-800 transition"
          >
            <FileText className="w-4 h-4" /> Export PDF
          </button>
        </div>
      </div>

      {/* Report Tabs */}
      <div className="flex flex-wrap gap-2">
        {REPORT_TYPES.map((r) => (
          <button
            key={r.key}
            onClick={() => setType(r.key)}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
              type === r.key
                ? 'bg-[#F7D51D] text-[#111111] shadow-sm'
                : 'bg-white border border-neutral-200 text-neutral-600 hover:border-[#111111]'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-neutral-200/70 shadow-card overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-100">
          <h3 className="text-base font-extrabold text-[#111111]">{report.title || 'Report Preview'}</h3>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-xs text-neutral-500">Generating report...</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F7F7] text-neutral-500 uppercase font-bold">
                <tr>
                  {(report.headers || []).map((h) => (
                    <th key={h.key} className="px-5 py-3">{h.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {(report.rows || []).length === 0 ? (
                  <tr>
                    <td colSpan={(report.headers || []).length || 1} className="px-5 py-8 text-center text-neutral-400">
                      No data available for this report yet.
                    </td>
                  </tr>
                ) : (
                  report.rows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-neutral-50">
                      {report.headers.map((h) => (
                        <td key={h.key} className="px-5 py-3 font-medium">
                          {row[h.key] ?? '—'}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
