import React, { useState, useEffect } from 'react';
import { ref, onValue, set, remove } from 'firebase/database';
import { db } from '../../App';
import { Star, Trash2, Edit2, X, Save, MessageSquare, CheckCircle, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function AdminFeedback() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [products, setProducts] = useState<any>({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    comment: '',
    rating: 5,
    isVerified: true
  });

  useEffect(() => {
    const reviewsRef = ref(db, 'reviews');
    const productsRef = ref(db, 'products');

    const unsubProducts = onValue(productsRef, (snapshot) => {
      if (snapshot.exists()) {
        setProducts(snapshot.val());
      }
    });

    const unsubReviews = onValue(reviewsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const allReviews: any[] = [];
        Object.entries(data).forEach(([productId, productReviews]: [string, any]) => {
          Object.entries(productReviews).forEach(([reviewId, review]: [string, any]) => {
            allReviews.push({
              id: reviewId,
              productId,
              ...review
            });
          });
        });
        setReviews(allReviews.sort((a, b) => b.timestamp - a.timestamp));
      } else {
        setReviews([]);
      }
    });

    return () => {
      unsubProducts();
      unsubReviews();
    };
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReview) return;
    setLoading(true);
    try {
      await set(ref(db, `reviews/${editingReview.productId}/${editingReview.id}`), {
        ...editingReview,
        ...formData
      });
      setIsModalOpen(false);
      setEditingReview(null);
    } catch (err) {
      alert('Failed to update review');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (review: any) => {
    if (window.confirm('Delete this review?')) {
      try {
        await remove(ref(db, `reviews/${review.productId}/${review.id}`));
      } catch (err) {
        alert('Failed to delete review');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#002B9A] flex items-center justify-center text-white shadow-lg shadow-[#002B9A]/20">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Product Feedback</h1>
              <p className="text-gray-500">Manage customer reviews and ratings</p>
            </div>
          </div>
        </div>

        <div className="grid gap-4">
          {reviews.map((review) => (
            <motion.div
              layout
              key={review.id}
              className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 flex items-start justify-between group hover:border-[#002B9A] transition-all"
            >
              <div className="flex gap-4 flex-1">
                <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center p-2 flex-shrink-0">
                  <img 
                    src={products[review.productId]?.images?.[0] || 'https://via.placeholder.com/150'} 
                    alt="product" 
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-gray-900">{products[review.productId]?.name || 'Unknown Product'}</h3>
                    <span className="text-[10px] text-gray-400">•</span>
                    <span className="text-xs text-gray-500">{review.userName}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex gap-0.5 text-yellow-400">
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star key={star} className={`w-3 h-3 ${star <= review.rating ? 'fill-current' : 'text-gray-200'}`} />
                      ))}
                    </div>
                    <span className="text-[10px] text-gray-400">{new Date(review.timestamp).toLocaleString()}</span>
                    {review.isVerified && (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
                        <CheckCircle className="w-3 h-3" /> Verified
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">{review.comment}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all ml-4">
                <button
                  onClick={() => {
                    setEditingReview(review);
                    setFormData({
                      comment: review.comment,
                      rating: review.rating,
                      isVerified: review.isVerified
                    });
                    setIsModalOpen(true);
                  }}
                  className="p-3 text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
                >
                  <Edit2 className="w-5 h-5" />
                </button>
                <button
                  onClick={() => handleDelete(review)}
                  className="p-3 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          ))}

          {reviews.length === 0 && (
            <div className="text-center py-20 bg-white rounded-[40px] border-2 border-dashed border-gray-200">
              <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-400">No product feedback found yet.</p>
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
                <h2 className="text-2xl font-bold text-gray-900">Edit Feedback</h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white rounded-full transition-colors">
                  <X className="w-6 h-6 text-gray-400" />
                </button>
              </div>

              <form onSubmit={handleUpdate} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFormData({ ...formData, rating: star })}
                        className={`p-2 transition-colors ${star <= formData.rating ? 'text-yellow-400' : 'text-gray-200'}`}
                      >
                        <Star className={`w-8 h-8 ${star <= formData.rating ? 'fill-current' : ''}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Comment</label>
                  <textarea
                    required
                    value={formData.comment}
                    onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                    className="w-full px-6 py-4 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-[#002B9A] transition-all min-h-[120px]"
                  />
                </div>

                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl">
                  <input
                    type="checkbox"
                    id="isVerified"
                    checked={formData.isVerified}
                    onChange={(e) => setFormData({ ...formData, isVerified: e.target.checked })}
                    className="w-5 h-5 rounded border-gray-300 text-[#002B9A] focus:ring-[#002B9A]"
                  />
                  <label htmlFor="isVerified" className="text-sm font-bold text-gray-700 cursor-pointer">Verified Purchase</label>
                </div>

                <button
                  disabled={loading}
                  type="submit"
                  className="w-full bg-[#002B9A] text-white py-5 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-xl shadow-[#002B9A]/20 hover:bg-[#001F6B] transition-all disabled:opacity-50"
                >
                  {loading ? <Star className="w-6 h-6 animate-spin" /> : <Save className="w-6 h-6" />}
                  Update Feedback
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
