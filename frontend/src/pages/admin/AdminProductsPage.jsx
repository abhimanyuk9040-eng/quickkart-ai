import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { resolveImageUrl } from '../../services/api';
import { formatPrice } from '../../utils/formatters';

const EMPTY_FORM = {
  category_id: '',
  name: '',
  brand: '',
  unit: '500 g',
  sku: '',
  original_price: '',
  price: '',
  stock_quantity: '25',
  low_stock_threshold: '10',
  description: '',
  is_popular: false,
  is_bestseller: false,
  is_recommended: false,
  is_active: true,
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [pRes, cRes] = await Promise.all([
      api.get('/products', { params: { includeInactive: 'true', limit: 100, search } }),
      api.get('/categories', { params: { includeInactive: 'true' } }),
    ]);
    setProducts(pRes.data.products || []);
    setCategories(cRes.data.categories || []);
  };

  useEffect(() => {
    load().catch(() => {});
  }, [search]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, category_id: categories[0]?.id || '' });
    setImageFile(null);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      category_id: p.category_id,
      name: p.name,
      brand: p.brand,
      unit: p.unit,
      sku: p.sku || '',
      original_price: p.original_price,
      price: p.price,
      stock_quantity: p.stock_quantity,
      low_stock_threshold: p.low_stock_threshold,
      description: p.description || '',
      is_popular: Boolean(p.is_popular),
      is_bestseller: Boolean(p.is_bestseller),
      is_recommended: Boolean(p.is_recommended),
      is_active: Boolean(p.is_active),
    });
    setImageFile(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (imageFile) fd.append('image', imageFile);

      if (editing) {
        await api.put(`/products/${editing.id}`, fd);
        toast.success('Product updated!');
      } else {
        await api.post('/products', fd);
        toast.success('Product created!');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(err.userMessage || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product permanently?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted.');
      load();
    } catch (err) {
      toast.error(err.userMessage || 'Delete failed.');
    }
  };

  const toggleActive = async (p) => {
    try {
      await api.put(`/products/${p.id}`, { is_active: !p.is_active });
      toast.success(`Product ${p.is_active ? 'deactivated' : 'activated'}.`);
      load();
    } catch (err) {
      toast.error(err.userMessage || 'Update failed.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[#111111]">Manage Products</h2>
          <p className="text-xs text-neutral-500">{products.length} products in catalog</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="pl-9 pr-3 py-2 rounded-xl border border-neutral-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#F7D51D]"
            />
          </div>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#111111] text-[#F7D51D] text-xs font-extrabold hover:bg-neutral-800"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-neutral-200/70 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F7F7] text-neutral-500 uppercase font-bold">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Discount</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-neutral-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={resolveImageUrl(p.image_url)}
                        alt={p.name}
                        className="w-10 h-10 rounded-lg object-contain bg-[#F7F7F7] shrink-0"
                      />
                      <div>
                        <p className="font-bold text-[#111111]">{p.name}</p>
                        <p className="text-[11px] text-neutral-400">{p.brand} · {p.unit}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium">{p.category_name}</td>
                  <td className="px-4 py-3">
                    <span className="font-extrabold">{formatPrice(p.price)}</span>
                    <span className="text-[10px] text-neutral-400 line-through ml-1">{formatPrice(p.original_price)}</span>
                  </td>
                  <td className="px-4 py-3 font-bold text-[#0C831F]">{Math.round(p.discount_percent)}%</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full font-bold ${p.stock_quantity <= p.low_stock_threshold ? 'bg-red-100 text-red-700' : 'bg-emerald-50 text-[#0C831F]'}`}>
                      {p.stock_quantity}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleActive(p)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        p.is_active ? 'bg-emerald-100 text-[#0C831F]' : 'bg-neutral-200 text-neutral-600'
                      }`}
                    >
                      {p.is_active ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg hover:bg-neutral-100 text-neutral-700 mr-1">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(p.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 bg-[#F7D51D]">
              <h3 className="text-lg font-extrabold text-[#111111]">
                {editing ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded-full hover:bg-black/10">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 grid sm:grid-cols-2 gap-4 text-sm">
              <input required placeholder="Product Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3.5 py-2.5 rounded-xl border sm:col-span-2" />
              <select required value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="px-3.5 py-2.5 rounded-xl border">
                <option value="">Select Category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <input required placeholder="Brand" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="px-3.5 py-2.5 rounded-xl border" />
              <input required placeholder="Unit (e.g. 500 g, 1 L)" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="px-3.5 py-2.5 rounded-xl border" />
              <input placeholder="SKU (optional)" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="px-3.5 py-2.5 rounded-xl border" />
              <input required type="number" step="0.01" placeholder="Original Price (MRP)" value={form.original_price} onChange={(e) => setForm({ ...form, original_price: e.target.value })} className="px-3.5 py-2.5 rounded-xl border" />
              <input required type="number" step="0.01" placeholder="Selling Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="px-3.5 py-2.5 rounded-xl border" />
              <input required type="number" placeholder="Stock Quantity" value={form.stock_quantity} onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })} className="px-3.5 py-2.5 rounded-xl border" />
              <input type="number" placeholder="Low Stock Threshold" value={form.low_stock_threshold} onChange={(e) => setForm({ ...form, low_stock_threshold: e.target.value })} className="px-3.5 py-2.5 rounded-xl border" />
              <textarea rows={3} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="px-3.5 py-2.5 rounded-xl border sm:col-span-2" />
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-neutral-500 block mb-1">Product Image Upload</label>
                <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} className="text-xs" />
              </div>
              <div className="sm:col-span-2 flex flex-wrap gap-4 text-xs font-bold">
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.is_popular} onChange={(e) => setForm({ ...form, is_popular: e.target.checked })} /> Popular</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.is_bestseller} onChange={(e) => setForm({ ...form, is_bestseller: e.target.checked })} /> Bestseller</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.is_recommended} onChange={(e) => setForm({ ...form, is_recommended: e.target.checked })} /> Recommended</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> Active</label>
              </div>
              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-5 py-2.5 rounded-xl border text-xs font-bold">Cancel</button>
                <button disabled={saving} type="submit" className="px-6 py-2.5 rounded-xl bg-[#111111] text-[#F7D51D] text-xs font-extrabold">
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
