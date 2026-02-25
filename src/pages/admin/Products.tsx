import React, { useState, useEffect } from 'react';
import { ref, onValue, push, set } from 'firebase/database';
import { db } from '../../App';
import { Product, Category } from '../../types';
import { motion } from 'motion/react';
import { Plus, Edit2, Trash2, X, Upload, Loader2 } from 'lucide-react';
import { uploadToImgBB } from '../../lib/utils';

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    brandName: '',
    genericName: '',
    composition: '',
    packSize: '',
    category: 'Tablet',
    shortDescription: '',
    longDescription: '',
    highlights: [] as string[],
    mrp: '',
    discount: '',
    gst: '12',
    prescriptionRequired: false,
    images: [] as string[],
    bannerImage: '',
    youtubeUrl: '',
    view360Url: '',
    sku: '',
    stock: '',
    lowStockAlert: '10',
    isOutOfStock: false,
    canBackorder: false,
    expiryDate: '',
    batchNumber: '',
    medicalInfo: {
      uses: '',
      dosage: '',
      whenToTake: 'After food',
      duration: '',
      sideEffects: '',
      warnings: '',
      storage: '',
      overdose: '',
      interactions: '',
      pregnancySafety: '',
      breastfeedingSafety: ''
    },
    manufacturer: {
      name: '',
      details: '',
      licenseNumber: ''
    },
    seo: {
      title: '',
      description: '',
      slug: ''
    },
    status: 'published' as 'draft' | 'published',
    featured: false,
    showManufacturer: true
  });

  useEffect(() => {
    if (editingProduct) {
      setFormData({
        name: editingProduct.name || '',
        brandName: editingProduct.brandName || '',
        genericName: editingProduct.genericName || '',
        composition: editingProduct.composition || '',
        packSize: editingProduct.packSize || '',
        category: editingProduct.category || 'Tablet',
        shortDescription: editingProduct.shortDescription || '',
        longDescription: editingProduct.longDescription || '',
        highlights: editingProduct.highlights || [],
        mrp: editingProduct.mrp?.toString() || '',
        discount: editingProduct.discount?.toString() || '',
        gst: editingProduct.gst?.toString() || '12',
        prescriptionRequired: editingProduct.prescriptionRequired || false,
        images: editingProduct.images || [],
        bannerImage: editingProduct.bannerImage || '',
        youtubeUrl: editingProduct.youtubeUrl || '',
        view360Url: editingProduct.view360Url || '',
        sku: editingProduct.sku || '',
        stock: editingProduct.stock?.toString() || '',
        lowStockAlert: editingProduct.lowStockAlert?.toString() || '10',
        isOutOfStock: editingProduct.isOutOfStock || false,
        canBackorder: editingProduct.canBackorder || false,
        expiryDate: editingProduct.expiryDate ? new Date(editingProduct.expiryDate).toISOString().split('T')[0] : '',
        batchNumber: editingProduct.batchNumber || '',
        medicalInfo: {
          uses: editingProduct.medicalInfo?.uses || '',
          dosage: editingProduct.medicalInfo?.dosage || '',
          whenToTake: editingProduct.medicalInfo?.whenToTake || 'After food',
          duration: editingProduct.medicalInfo?.duration || '',
          sideEffects: editingProduct.medicalInfo?.sideEffects || '',
          warnings: editingProduct.medicalInfo?.warnings || '',
          storage: editingProduct.medicalInfo?.storage || '',
          overdose: editingProduct.medicalInfo?.overdose || '',
          interactions: editingProduct.medicalInfo?.interactions || '',
          pregnancySafety: editingProduct.medicalInfo?.pregnancySafety || '',
          breastfeedingSafety: editingProduct.medicalInfo?.breastfeedingSafety || ''
        },
        manufacturer: {
          name: editingProduct.manufacturer?.name || '',
          details: editingProduct.manufacturer?.details || '',
          licenseNumber: editingProduct.manufacturer?.licenseNumber || ''
        },
        seo: {
          title: editingProduct.seo?.title || '',
          description: editingProduct.seo?.description || '',
          slug: editingProduct.seo?.slug || ''
        },
        status: editingProduct.status || 'published',
        featured: editingProduct.featured || false,
        showManufacturer: editingProduct.showManufacturer ?? true
      });
    }
  }, [editingProduct]);

  useEffect(() => {
    const productsRef = ref(db, 'products');
    const categoriesRef = ref(db, 'categories');

    const unsubProducts = onValue(productsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setProducts(Object.entries(data).map(([id, val]: any) => ({ id, ...val })));
      }
    });

    const unsubCategories = onValue(categoriesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setCategories(Object.entries(data).map(([id, val]: any) => ({ id, ...val })));
      }
    });

    return () => {
      unsubProducts();
      unsubCategories();
    };
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      setLoading(true);
      try {
        const urls = await Promise.all(Array.from(files).map(file => uploadToImgBB(file as File)));
        setFormData(prev => ({ ...prev, images: [...prev.images, ...urls] }));
      } catch (err) {
        alert('Image upload failed');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const mrpVal = parseFloat(formData.mrp);
      const discountVal = parseFloat(formData.discount);
      const finalPrice = mrpVal - (mrpVal * (discountVal / 100));

      const productData = {
        ...formData,
        mrp: mrpVal,
        discount: discountVal,
        finalPrice,
        gst: parseFloat(formData.gst),
        stock: parseInt(formData.stock),
        lowStockAlert: parseInt(formData.lowStockAlert),
        expiryDate: new Date(formData.expiryDate).getTime(),
        rating: editingProduct?.rating || 4.5,
        reviewsCount: editingProduct?.reviewsCount || 0,
        variations: editingProduct?.variations || []
      };

      if (editingProduct) {
        await set(ref(db, `products/${editingProduct.id}`), productData);
      } else {
        await push(ref(db, 'products'), productData);
      }
      setIsModalOpen(false);
      setEditingProduct(null);
    } catch (err) {
      alert('Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = async (id: string) => {
    if (window.confirm('Are you sure?')) {
      await set(ref(db, `products/${id}`), null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Manage Products</h1>
          <button
            onClick={() => {
              setEditingProduct(null);
              setFormData({
                name: '',
                brandName: '',
                genericName: '',
                composition: '',
                packSize: '',
                category: 'Tablet',
                shortDescription: '',
                longDescription: '',
                highlights: [],
                mrp: '',
                discount: '',
                gst: '12',
                prescriptionRequired: false,
                images: [],
                bannerImage: '',
                youtubeUrl: '',
                view360Url: '',
                sku: '',
                stock: '',
                lowStockAlert: '10',
                isOutOfStock: false,
                canBackorder: false,
                expiryDate: '',
                batchNumber: '',
                medicalInfo: {
                  uses: '',
                  dosage: '',
                  whenToTake: 'After food',
                  duration: '',
                  sideEffects: '',
                  warnings: '',
                  storage: '',
                  overdose: '',
                  interactions: '',
                  pregnancySafety: '',
                  breastfeedingSafety: ''
                },
                manufacturer: {
                  name: '',
                  details: '',
                  licenseNumber: ''
                },
                seo: {
                  title: '',
                  description: '',
                  slug: ''
                },
                status: 'published',
                featured: false,
                showManufacturer: true
              });
              setIsModalOpen(true);
            }}
            className="bg-[#002B9A] text-white px-6 py-3 rounded-2xl flex items-center gap-2 font-bold shadow-lg shadow-[#002B9A]/20"
          >
            <Plus className="w-5 h-5" /> Add Product
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map(product => (
            <div key={product.id} className="bg-white p-6 rounded-[32px] shadow-sm flex flex-col">
              <div className="aspect-square rounded-2xl bg-gray-50 flex items-center justify-center p-4 mb-4">
                <img src={product.images?.[0] || 'https://via.placeholder.com/150'} alt={product.name} className="max-w-full max-h-full object-contain" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg">{product.name}</h3>
                <p className="text-gray-500 text-sm line-clamp-2 mb-2">{product.shortDescription}</p>
                <div className="flex items-center justify-between">
                  <span className="text-[#002B9A] font-bold">${(product.finalPrice || 0).toFixed(2)}</span>
                  <span className="text-xs bg-gray-100 px-3 py-1 rounded-full text-gray-600">Stock: {product.stock}</span>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => {
                    setEditingProduct(product);
                    setIsModalOpen(true);
                  }}
                  className="flex-1 bg-gray-100 text-gray-600 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-gray-200"
                >
                  <Edit2 className="w-4 h-4" /> Edit
                </button>
                <button
                  onClick={() => deleteProduct(product.id)}
                  className="flex-1 bg-red-50 text-red-500 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-red-100"
                >
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[40px] p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold">{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Basic Info */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold border-b pb-2">Basic Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">Product Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A]"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">Brand Name</label>
                    <input
                      type="text"
                      value={formData.brandName}
                      onChange={e => setFormData(p => ({ ...p, brandName: e.target.value }))}
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A]"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">Generic Name</label>
                    <input
                      type="text"
                      value={formData.genericName}
                      onChange={e => setFormData(p => ({ ...p, genericName: e.target.value }))}
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">Pack Size</label>
                    <input
                      type="text"
                      value={formData.packSize}
                      onChange={e => setFormData(p => ({ ...p, packSize: e.target.value }))}
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A]"
                      placeholder="e.g. 10 Tablets, 100ml"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">Category</label>
                    <select
                      value={formData.category}
                      onChange={e => setFormData(p => ({ ...p, category: e.target.value }))}
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A]"
                    >
                      <option value="">Select Category</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.name}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase">Composition (Salt Details)</label>
                  <input
                    type="text"
                    value={formData.composition}
                    onChange={e => setFormData(p => ({ ...p, composition: e.target.value }))}
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">Short Description</label>
                    <textarea
                      value={formData.shortDescription}
                      onChange={e => setFormData(p => ({ ...p, shortDescription: e.target.value }))}
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A] h-20"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">Long Description</label>
                    <textarea
                      value={formData.longDescription}
                      onChange={e => setFormData(p => ({ ...p, longDescription: e.target.value }))}
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A] h-20"
                    />
                  </div>
                </div>
              </div>

              {/* Pricing & Stock */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold border-b pb-2">Pricing & Stock</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">MRP ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.mrp}
                      onChange={e => setFormData(p => ({ ...p, mrp: e.target.value }))}
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A]"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">Discount (%)</label>
                    <input
                      type="number"
                      value={formData.discount}
                      onChange={e => setFormData(p => ({ ...p, discount: e.target.value }))}
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">GST (%)</label>
                    <input
                      type="number"
                      value={formData.gst}
                      onChange={e => setFormData(p => ({ ...p, gst: e.target.value }))}
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">Stock</label>
                    <input
                      type="number"
                      value={formData.stock}
                      onChange={e => setFormData(p => ({ ...p, stock: e.target.value }))}
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A]"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">SKU</label>
                    <input
                      type="text"
                      value={formData.sku}
                      onChange={e => setFormData(p => ({ ...p, sku: e.target.value }))}
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">Expiry Date</label>
                    <input
                      type="date"
                      value={formData.expiryDate}
                      onChange={e => setFormData(p => ({ ...p, expiryDate: e.target.value }))}
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A]"
                      required
                    />
                  </div>
                </div>
                <div className="flex items-center gap-6 p-4 bg-gray-50 rounded-2xl">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.prescriptionRequired}
                      onChange={e => setFormData(p => ({ ...p, prescriptionRequired: e.target.checked }))}
                      className="w-5 h-5 rounded border-gray-300 text-[#002B9A] focus:ring-[#002B9A]"
                    />
                    <span className="text-sm font-bold text-gray-700">Prescription Required</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.featured}
                      onChange={e => setFormData(p => ({ ...p, featured: e.target.checked }))}
                      className="w-5 h-5 rounded border-gray-300 text-[#002B9A] focus:ring-[#002B9A]"
                    />
                    <span className="text-sm font-bold text-gray-700">Featured Product</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.showManufacturer}
                      onChange={e => setFormData(p => ({ ...p, showManufacturer: e.target.checked }))}
                      className="w-5 h-5 rounded border-gray-300 text-[#002B9A] focus:ring-[#002B9A]"
                    />
                    <span className="text-sm font-bold text-gray-700">Show Manufacturer Info</span>
                  </label>
                </div>
              </div>

              {/* Media */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold border-b pb-2">Media</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">Product Images</label>
                    <div className="flex flex-wrap gap-2">
                      <label className="w-20 h-20 bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl flex items-center justify-center cursor-pointer hover:border-[#002B9A]">
                        <Upload className="w-5 h-5 text-gray-400" />
                        <input type="file" multiple className="hidden" onChange={handleImageUpload} />
                      </label>
                      {formData.images.map((img, i) => (
                        <div key={i} className="w-20 h-20 rounded-xl bg-gray-50 relative group">
                          <img src={img} alt="product" className="w-full h-full object-contain p-2" />
                          <button
                            type="button"
                            onClick={() => setFormData(p => ({ ...p, images: p.images.filter((_, idx) => idx !== i) }))}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">YouTube URL</label>
                    <input
                      type="text"
                      value={formData.youtubeUrl}
                      onChange={e => setFormData(p => ({ ...p, youtubeUrl: e.target.value }))}
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A]"
                      placeholder="https://youtube.com/watch?v=..."
                    />
                  </div>
                </div>
              </div>

              {/* Medical Info */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold border-b pb-2">Medical Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">Uses For (Symptoms/Conditions)</label>
                    <textarea
                      value={formData.medicalInfo.uses}
                      onChange={e => setFormData(p => ({ ...p, medicalInfo: { ...p.medicalInfo, uses: e.target.value } }))}
                      placeholder="e.g. Fever, Headache, Muscle Pain"
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A] h-24"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">How to Take (Instructions)</label>
                    <textarea
                      value={formData.medicalInfo.whenToTake}
                      onChange={e => setFormData(p => ({ ...p, medicalInfo: { ...p.medicalInfo, whenToTake: e.target.value } }))}
                      placeholder="e.g. Take one tablet twice a day after meals"
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A] h-24"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">Dosage Details</label>
                    <textarea
                      value={formData.medicalInfo.dosage}
                      onChange={e => setFormData(p => ({ ...p, medicalInfo: { ...p.medicalInfo, dosage: e.target.value } }))}
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A] h-24"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">Side Effects</label>
                    <textarea
                      value={formData.medicalInfo.sideEffects}
                      onChange={e => setFormData(p => ({ ...p, medicalInfo: { ...p.medicalInfo, sideEffects: e.target.value } }))}
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A] h-24"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#002B9A] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#001F6B] transition-colors disabled:opacity-70"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (editingProduct ? 'Update Product' : 'Add Product')}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
