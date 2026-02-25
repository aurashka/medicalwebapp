import React, { useState, useEffect } from 'react';
import { ref, onValue, push, set } from 'firebase/database';
import { db } from '../../App';
import { Coupon } from '../../types';
import { motion } from 'motion/react';
import { Plus, Trash2, X, Ticket, Loader2, Calendar } from 'lucide-react';

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    code: '',
    discountPercent: '',
    maxDiscount: '',
    minOrder: '',
    expiryDate: ''
  });

  useEffect(() => {
    const couponsRef = ref(db, 'coupons');
    return onValue(couponsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setCoupons(Object.entries(data).map(([id, val]: any) => ({ id, ...val })));
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const couponData = {
        ...formData,
        discountPercent: parseFloat(formData.discountPercent),
        maxDiscount: parseFloat(formData.maxDiscount),
        minOrder: parseFloat(formData.minOrder),
        expiryDate: new Date(formData.expiryDate).getTime(),
        active: true
      };

      await push(ref(db, 'coupons'), couponData);
      setIsModalOpen(false);
      setFormData({ code: '', discountPercent: '', maxDiscount: '', minOrder: '', expiryDate: '' });
    } catch (err) {
      alert('Failed to add coupon');
    } finally {
      setLoading(false);
    }
  };

  const deleteCoupon = async (id: string) => {
    if (window.confirm('Delete this coupon?')) {
      await set(ref(db, `coupons/${id}`), null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Promo Codes</h1>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-[#002B9A] text-white px-6 py-3 rounded-2xl flex items-center gap-2 font-bold shadow-lg"
          >
            <Plus className="w-5 h-5" /> Create Coupon
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {coupons.map(coupon => (
            <div key={coupon.id} className="bg-white p-6 rounded-[32px] shadow-sm border border-dashed border-gray-200 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-blue-50 rounded-bl-[32px] flex items-center justify-center">
                <Ticket className="w-6 h-6 text-[#002B9A]" />
              </div>
              <h3 className="text-2xl font-black text-[#002B9A] mb-1">{coupon.code}</h3>
              <p className="text-sm text-gray-500 mb-4">{coupon.discountPercent}% OFF up to ${coupon.maxDiscount}</p>
              
              <div className="space-y-2 text-xs text-gray-400">
                <p>Min Order: ${coupon.minOrder}</p>
                <p className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> Expires: {new Date(coupon.expiryDate).toLocaleDateString()}
                </p>
              </div>

              <button
                onClick={() => deleteCoupon(coupon.id)}
                className="absolute bottom-6 right-6 text-red-400 hover:text-red-600 transition-colors"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[40px] p-8 w-full max-w-md"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold">New Promo Code</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">Coupon Code</label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={e => setFormData(p => ({ ...p, code: e.target.value.toUpperCase() }))}
                  className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A]"
                  placeholder="SAVE50"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase ml-1">Discount %</label>
                  <input
                    type="number"
                    value={formData.discountPercent}
                    onChange={e => setFormData(p => ({ ...p, discountPercent: e.target.value }))}
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A]"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase ml-1">Max Discount ($)</label>
                  <input
                    type="number"
                    value={formData.maxDiscount}
                    onChange={e => setFormData(p => ({ ...p, maxDiscount: e.target.value }))}
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A]"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">Min Order Value ($)</label>
                <input
                  type="number"
                  value={formData.minOrder}
                  onChange={e => setFormData(p => ({ ...p, minOrder: e.target.value }))}
                  className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A]"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">Expiry Date</label>
                <input
                  type="date"
                  value={formData.expiryDate}
                  onChange={e => setFormData(p => ({ ...p, expiryDate: e.target.value }))}
                  className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A]"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#002B9A] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#001F6B] transition-colors disabled:opacity-70 mt-4"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create Coupon'}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
