import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { resolveImageUrl } from '../../services/api';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', display_order: 0, is_active: true });
  const [imageFile, setImageFile] = useState(null);

  const load = () => {
    api.get('/categories', { params: { includeInactive: 'true' } })
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => {});
  };
  useEffect(load, []);

  const openModal = (cat = null) => {
    setEditing(cat);
    setForm(cat ? { name: cat.name, description: cat.description || '', display_order: cat.display_order, is_active: Boolean(cat.is_active) } : { name: '', description: '', display_order: categories.length + 1, is_active: true });
    setImageFile(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (imageFile) fd.append('image', imageFile);
      if (editing) await api.put(`/categories/${editing.id}`, fd);
      else await api.post('/categories', fd);
      toast.success(editing ? 'Category updated!' : 'Category created!');
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.userMessage || 'Save failed.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Category deleted.');
      load();
    } catch (err) {
      toast.error(err.userMessage || 'Cannot delete category.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-[#111111]">Manage Categories</h2>
          <p className="text-xs text-neutral-500">{categories.length} categories configured</p>
        </div>
        <button onClick={() => openModal()} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#111111] text-[#F7D51D] text-xs font-extrabold">
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((c) => (
          <div key={c.id} className="bg-white rounded-3xl border border-neutral-200/70 p-4 shadow-card flex items-center gap-4">
            <img src={resolveImageUrl(c.image_url)} alt={c.name} className="w-16 h-16 rounded-2xl object-contain bg-[#F7F7F7] shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-extrabold text-[#111111] truncate">{c.name}</p>
              <p className="text-[11px] text-neutral-500 truncate">{c.product_count} products</p>
              <span className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${c.is_active ? 'bg-emerald-100 text-[#0C831F]' : 'bg-neutral-200 text-neutral-600'}`}>
                {c.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <button onClick={() => openModal(c)} className="p-1.5 rounded-lg hover:bg-neutral-100"><Pencil className="w-4 h-4" /></button>
              <button onClick={() => handleDelete(c.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 bg-[#F7D51D]">
              <h3 className="text-lg font-extrabold">{editing ? 'Edit Category' : 'Add Category'}</h3>
              <button onClick={() => setModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-3 text-sm">
              <input required placeholder="Category Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border" />
              <textarea rows={2} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border" />
              <input type="number" placeholder="Display Order" value={form.display_order} onChange={(e) => setForm({ ...form, display_order: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border" />
              <div>
                <label className="text-xs font-bold text-neutral-500 block mb-1">Category Image</label>
                <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} className="text-xs" />
              </div>
              <label className="flex items-center gap-2 text-xs font-bold"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> Active</label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-bold">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#111111] text-[#F7D51D] text-xs font-extrabold">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
