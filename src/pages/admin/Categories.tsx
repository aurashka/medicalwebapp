import React, { useState, useEffect } from 'react';
import { ref, onValue, push, set, remove } from 'firebase/database';
import { db } from '../../App';
import { Category } from '../../types';
import { Plus, Edit2, Trash2, X, Save, LayoutGrid } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    active: true
  });

  useEffect(() => {
    const categoriesRef = ref(db, 'categories');
    return onValue(categoriesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setCategories(Object.entries(data).map(([id, val]: any) => ({ id, ...val })));
      } else {
        setCategories([]);
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingCategory) {
        await set(ref(db, `categories/${editingCategory.id}`), {
          ...formData
        });
      } else {
        await push(ref(db, 'categories'), {
          ...formData
        });
      }
      setIsModalOpen(false);
      setEditingCategory(null);
      setFormData({ name: '', description: '', active: true });
    } catch (err) {
      alert('Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const deleteCategory = async (id: string) => {
    if (window.confirm('Are you sure? This might affect products in this category.')) {
      await remove(ref(db, `categories/${id}`));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#002B9A] flex items-center justify-center text-white shadow-lg shadow-[#002B9A]/20">
              <LayoutGrid className="w-6 h-6" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Manage Categories</h1>
          </div>
          <button
            onClick={() => {
              setEditingCategory(null);
              setFormData({ name: '', description: '', active: true });
              setIsModalOpen(true);
            }}
            className="bg-[#002B9A] text-white px-6 py-3 rounded-2xl flex items-center gap-2 font-bold shadow-lg shadow-[#002B9A]/20 hover:bg-[#001F6B] transition-all"
          >
            <Plus className="w-5 h-5" /> Add Category
          </button>
        </div>

        <div className="grid gap-4">
          {categories.map((cat) => (
            <motion.div
              layout
              key={cat.id}
              className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 flex items-center justify-between group hover:border-[#002B9A] transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-[#002B9A]">
                  <LayoutGrid className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">{cat.name}</h3>
                  <p className="text-xs text-gray-400">{cat.description || 'No description'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                <button
                  onClick={() => {
                    setEditingCategory(cat);
                    setFormData({ name: cat.name, description: cat.description || '', active: cat.active });
                    setIsModalOpen(true);
                  }}
                  className="p-3 text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
                >
                  <Edit2 className="w-5 h-5" />
                </button>
                <button
                  onClick={() => deleteCategory(cat.id)}
                  className="p-3 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          ))}
          {categories.length === 0 && (
            <div className="text-center py-20 bg-white rounded-[40px] border-2 border-dashed border-gray-200">
              <p className="text-gray-400">No categories found. Add your first one!</p>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-[40px] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b flex items-center justify-between bg-gray-50/50">
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingCategory ? 'Edit Category' : 'New Category'}
                </h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white rounded-full transition-colors">
                  <X className="w-6 h-6 text-gray-400" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Category Name</label>
                  <input
                    required
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Tablets, Skincare"
                    className="w-full px-6 py-4 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-[#002B9A] transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Brief description of this category"
                    className="w-full px-6 py-4 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-[#002B9A] transition-all min-h-[100px]"
                  />
                </div>

                <button
                  disabled={loading}
                  type="submit"
                  className="w-full bg-[#002B9A] text-white py-5 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-xl shadow-[#002B9A]/20 hover:bg-[#001F6B] transition-all disabled:opacity-50"
                >
                  {loading ? <Plus className="w-6 h-6 animate-spin" /> : <Save className="w-6 h-6" />}
                  {editingCategory ? 'Update Category' : 'Create Category'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
