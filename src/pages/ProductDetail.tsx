import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ref, onValue, push, set } from 'firebase/database';
import { db } from '../App';
import { Product } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Heart, Star, Minus, Plus, ShoppingCart, ShieldCheck, AlertCircle, Info, Share2, ChevronRight, Play, Rotate3d } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [product, setProduct] = useState<Product | null>(null);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [activeTab, setActiveTab] = useState<'info' | 'medical' | 'manufacturer'>('info');
  const [showMedia, setShowMedia] = useState<'image' | 'video' | '360'>('image');

  useEffect(() => {
    const productRef = ref(db, `products/${id}`);
    const productsRef = ref(db, 'products');
    const reviewsRef = ref(db, `reviews/${id}`);

    const unsubProduct = onValue(productRef, (snapshot) => {
      if (snapshot.exists()) {
        setProduct({ id: id!, ...snapshot.val() });
      }
    });

    const unsubAllProducts = onValue(productsRef, (snapshot) => {
      if (snapshot.exists()) {
        const list = Object.entries(snapshot.val()).map(([pid, val]: any) => ({ id: pid, ...val }));
        setAllProducts(list);
      }
    });

    const unsubReviews = onValue(reviewsRef, (snapshot) => {
      if (snapshot.exists()) {
        setReviews(Object.entries(snapshot.val()).map(([rid, val]: any) => ({ id: rid, ...val })));
      } else {
        setReviews([]);
      }
    });

    return () => {
      unsubProduct();
      unsubAllProducts();
      unsubReviews();
    };
  }, [id]);

  useEffect(() => {
    if (product && allProducts.length > 0) {
      const related = allProducts.filter(p => {
        if (p.id === product.id) return false;
        
        // Match by category
        if (p.category === product.category) return true;
        
        // Match by salt (composition) - fuzzy match
        if (product.composition && p.composition) {
          const salts1 = product.composition.toLowerCase().split(/[\s,]+/).filter(s => s.length > 3);
          const salts2 = p.composition.toLowerCase().split(/[\s,]+/).filter(s => s.length > 3);
          return salts1.some(s => salts2.some(s2 => s2.includes(s) || s.includes(s2)));
        }
        
        return false;
      }).slice(0, 6);
      setRelatedProducts(related);
    }
  }, [product, allProducts]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setIsSubmittingReview(true);
    try {
      const reviewRef = push(ref(db, `reviews/${id}`));
      await set(reviewRef, {
        userId: user.uid,
        userName: user.name,
        rating: newReview.rating,
        comment: newReview.comment,
        timestamp: Date.now(),
        isVerified: true,
        helpfulVotes: 0
      });
      
      // Update product rating (simple average)
      const newReviewsCount = (product?.reviewsCount || 0) + 1;
      const newRating = ((product?.rating || 0) * (product?.reviewsCount || 0) + newReview.rating) / newReviewsCount;
      await set(ref(db, `products/${id}/rating`), Number(newRating.toFixed(1)));
      await set(ref(db, `products/${id}/reviewsCount`), newReviewsCount);
      
      setNewReview({ rating: 5, comment: '' });
    } catch (err) {
      alert('Failed to submit review');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (!product) return <div className="h-screen flex items-center justify-center">Loading...</div>;

  const images = product.images || [];

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 z-50 p-6 flex items-center justify-between bg-white/80 backdrop-blur-md">
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center border border-gray-100">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div className="flex gap-2">
          <button className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center border border-gray-100">
            <Share2 className="w-5 h-5 text-gray-600" />
          </button>
          <button
            onClick={() => product && toggleWishlist(product.id)}
            className={`w-10 h-10 rounded-full shadow-sm flex items-center justify-center transition-colors border border-gray-100 ${
              product && isInWishlist(product.id) ? 'bg-red-50 text-red-500' : 'bg-white text-gray-600'
            }`}
          >
            <Heart className={`w-5 h-5 ${product && isInWishlist(product.id) ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      <div className="pt-24 px-6 space-y-8">
        {/* Gallery */}
        <div className="space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="aspect-square bg-white rounded-[40px] overflow-hidden relative shadow-xl shadow-gray-200/50 flex items-center justify-center p-8"
          >
            <AnimatePresence mode="wait">
              {showMedia === 'image' && (
                <motion.img
                  key={activeImage}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.1 }}
                  src={images[activeImage]}
                  alt={product.name}
                  className="max-w-full max-h-full object-contain"
                />
              )}
              {showMedia === 'video' && product.youtubeUrl && (
                <motion.div
                  key="video"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full h-full"
                >
                  <iframe
                    src={`https://www.youtube.com/embed/${product.youtubeUrl.split('v=')[1] || product.youtubeUrl.split('/').pop()}`}
                    className="w-full h-full rounded-2xl"
                    allowFullScreen
                  />
                </motion.div>
              )}
              {showMedia === '360' && product.view360Url && (
                <motion.div
                  key="360"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full h-full flex flex-col items-center justify-center gap-4"
                >
                  <div className="w-full h-full bg-gray-50 rounded-2xl flex items-center justify-center">
                    <Rotate3d className="w-20 h-20 text-[#002B9A] animate-pulse" />
                  </div>
                  <p className="text-xs font-bold text-gray-400">360° View Loading...</p>
                </motion.div>
              )}
            </AnimatePresence>
            
            {product.prescriptionRequired && (
              <div className="absolute top-6 left-6 bg-red-500 text-white px-3 py-1.5 rounded-full text-[10px] font-bold flex items-center gap-1.5 shadow-lg shadow-red-500/20">
                <AlertCircle className="w-3 h-3" />
                PRESCRIPTION REQUIRED
              </div>
            )}

            {/* Media Switcher */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 bg-white/80 backdrop-blur-md p-1.5 rounded-full shadow-lg border border-white/50">
              <button
                onClick={() => setShowMedia('image')}
                className={`px-4 py-1.5 rounded-full text-[10px] font-bold transition-all ${showMedia === 'image' ? 'bg-[#002B9A] text-white' : 'text-gray-500'}`}
              >
                PHOTO
              </button>
              {product.youtubeUrl && (
                <button
                  onClick={() => setShowMedia('video')}
                  className={`px-4 py-1.5 rounded-full text-[10px] font-bold transition-all flex items-center gap-1 ${showMedia === 'video' ? 'bg-red-500 text-white' : 'text-gray-500'}`}
                >
                  <Play className="w-3 h-3" /> VIDEO
                </button>
              )}
              {product.view360Url && (
                <button
                  onClick={() => setShowMedia('360')}
                  className={`px-4 py-1.5 rounded-full text-[10px] font-bold transition-all flex items-center gap-1 ${showMedia === '360' ? 'bg-emerald-500 text-white' : 'text-gray-500'}`}
                >
                  <Rotate3d className="w-3 h-3" /> 360°
                </button>
              )}
            </div>
          </motion.div>

          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => {
                  setActiveImage(i);
                  setShowMedia('image');
                }}
                className={`w-20 h-20 rounded-2xl bg-white flex-shrink-0 p-2 border-2 transition-all ${
                  activeImage === i && showMedia === 'image' ? 'border-[#002B9A] shadow-lg shadow-[#002B9A]/10' : 'border-transparent'
                }`}
              >
                <img src={img} alt="thumb" className="w-full h-full object-contain" />
              </button>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#002B9A] bg-[#002B9A]/5 px-2 py-1 rounded-md uppercase tracking-wider">{product.brandName}</span>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{product.category}</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 leading-tight">{product.name}</h1>
            <p className="text-sm text-gray-500 font-medium">{product.genericName}</p>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 text-yellow-400">
              {[1, 2, 3, 4, 5].map(i => (
                <Star key={i} className={`w-4 h-4 ${i <= Math.round(product.rating || 0) ? 'fill-current' : 'text-gray-200'}`} />
              ))}
            </div>
            <span className="text-sm font-bold text-gray-900">{product.rating}</span>
            <span className="text-sm text-gray-400">({product.reviewsCount || 0} Reviews)</span>
          </div>

          <div className="p-6 bg-[#002B9A] rounded-[32px] text-white shadow-2xl shadow-[#002B9A]/20">
            <div className="flex items-end justify-between">
              <div className="space-y-1">
                <p className="text-xs text-white/60 font-medium">Best Price</p>
                <div className="flex items-center gap-3">
                  <span className="text-4xl font-bold">${(product.finalPrice || 0).toFixed(2)}</span>
                  {product.discount > 0 && (
                    <span className="text-lg text-white/40 line-through">${(product.mrp || 0).toFixed(2)}</span>
                  )}
                </div>
              </div>
              {product.discount > 0 && (
                <div className="bg-white/20 px-3 py-1.5 rounded-full text-xs font-bold">
                  {product.discount}% OFF
                </div>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="space-y-4">
            <div className="flex gap-4 border-b border-gray-200">
              {(['info', 'medical', 'manufacturer'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-4 text-sm font-bold transition-all relative ${
                    activeTab === tab ? 'text-[#002B9A]' : 'text-gray-400'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  {activeTab === tab && (
                    <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-1 bg-[#002B9A] rounded-full" />
                  )}
                </button>
              ))}
            </div>

            <div className="min-h-[200px]">
              {activeTab === 'info' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                  <div className="space-y-2">
                    <h3 className="font-bold text-gray-900">Description</h3>
                    <p className="text-sm text-gray-500 leading-relaxed">{product.shortDescription || product.longDescription}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-white rounded-2xl border border-gray-100">
                      <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Composition</p>
                      <p className="text-xs font-bold text-gray-700">{product.composition || 'N/A'}</p>
                    </div>
                    <div className="p-4 bg-white rounded-2xl border border-gray-100">
                      <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Pack Size</p>
                      <p className="text-xs font-bold text-gray-700">{product.packSize || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'medical' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                  <div className="space-y-4">
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
                        <Info className="w-4 h-4 text-blue-500" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-gray-900">Uses For (Conditions)</h4>
                        <p className="text-xs text-gray-500 leading-relaxed">{product.medicalInfo?.uses || 'Consult your doctor for usage details.'}</p>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0">
                        <ChevronRight className="w-4 h-4 text-emerald-500" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-gray-900">How to Take (Instructions)</h4>
                        <p className="text-xs text-gray-500 leading-relaxed">{product.medicalInfo?.whenToTake || 'Follow your doctor\'s instructions.'}</p>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-orange-50 flex items-center justify-center flex-shrink-0">
                        <AlertCircle className="w-4 h-4 text-orange-500" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-gray-900">Side Effects</h4>
                        <p className="text-xs text-gray-500 leading-relaxed">{product.medicalInfo?.sideEffects || 'Common side effects may occur. Contact doctor if persistent.'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'manufacturer' && product.showManufacturer !== false && (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                  <div className="p-6 bg-white rounded-3xl border border-gray-100 space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center">
                        <ShieldCheck className="w-6 h-6 text-[#002B9A]" />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900">{product.manufacturer?.name || 'Authorized Manufacturer'}</h4>
                        <p className="text-xs text-gray-400">License: {product.manufacturer?.licenseNumber || 'Verified'}</p>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed">{product.manufacturer?.details || 'Standard manufacturing practices followed.'}</p>
                  </div>
                </div>
              )}
              {activeTab === 'manufacturer' && product.showManufacturer === false && (
                <div className="p-12 text-center bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                  <p className="text-gray-400 text-sm">Manufacturer details are hidden for this product.</p>
                </div>
              )}
            </div>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Related Products</h2>
                <div className="h-px flex-1 mx-4 bg-gray-100" />
              </div>
              <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                {relatedProducts.map((p) => (
                  <Link to={`/product/${p.id}`} key={p.id} className="w-40 flex-shrink-0 group">
                    <div className="aspect-square bg-white rounded-3xl p-4 border border-gray-100 group-hover:border-[#002B9A] transition-all mb-2">
                      <img src={p.images?.[0] || 'https://via.placeholder.com/150'} alt={p.name} className="w-full h-full object-contain" />
                    </div>
                    <h4 className="text-xs font-bold text-gray-900 truncate">{p.name}</h4>
                    <p className="text-[10px] text-gray-400">{p.brandName}</p>
                    <p className="text-xs font-bold text-[#002B9A] mt-1">${(p.finalPrice || 0).toFixed(2)}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Reviews Section */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Customer Feedback</h2>
              <div className="flex items-center gap-1 text-yellow-400">
                <Star className="w-4 h-4 fill-current" />
                <span className="text-sm font-bold text-gray-900">{product.rating || 0}</span>
                <span className="text-xs text-gray-400">({reviews.length})</span>
              </div>
            </div>

            {/* Add Review Form */}
            {user && (
              <form onSubmit={handleReviewSubmit} className="bg-white p-6 rounded-[32px] border border-gray-100 space-y-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm">Add your review</h3>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewReview(p => ({ ...p, rating: star }))}
                        className={`p-1 transition-colors ${star <= newReview.rating ? 'text-yellow-400' : 'text-gray-200'}`}
                      >
                        <Star className={`w-5 h-5 ${star <= newReview.rating ? 'fill-current' : ''}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  required
                  value={newReview.comment}
                  onChange={e => setNewReview(p => ({ ...p, comment: e.target.value }))}
                  placeholder="Share your experience with this medicine..."
                  className="w-full p-4 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-[#002B9A] text-sm h-24"
                />
                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="w-full bg-[#002B9A] text-white py-3 rounded-xl font-bold text-sm hover:bg-[#001F6B] transition-all disabled:opacity-50"
                >
                  {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            )}

            {/* Reviews List */}
            <div className="space-y-4">
              {reviews.length > 0 ? (
                reviews.sort((a, b) => b.timestamp - a.timestamp).map((review) => (
                  <div key={review.id} className="bg-white p-6 rounded-[32px] border border-gray-100 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center font-bold text-[#002B9A]">
                          {review.userName.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900">{review.userName}</p>
                          <p className="text-[10px] text-gray-400">{new Date(review.timestamp).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex gap-0.5 text-yellow-400">
                        {[1, 2, 3, 4, 5].map(star => (
                          <Star key={star} className={`w-3 h-3 ${star <= review.rating ? 'fill-current' : 'text-gray-200'}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">{review.comment}</p>
                    {review.isVerified && (
                      <div className="flex items-center gap-1 text-[10px] text-emerald-600 font-bold bg-emerald-50 w-fit px-2 py-0.5 rounded-full">
                        <ShieldCheck className="w-3 h-3" /> Verified Purchase
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-12 bg-gray-50 rounded-[32px] border border-dashed border-gray-200">
                  <p className="text-gray-400 text-sm">No reviews yet. Be the first to review!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white p-6 rounded-t-[40px] shadow-[0_-20px_60px_rgba(0,0,0,0.08)] border-t border-gray-50">
        <div className="flex items-center justify-between gap-6">
          <div className="flex items-center bg-gray-100 rounded-2xl p-1">
            <button
              onClick={() => setQuantity(q => Math.max(1, q - 1))}
              className="w-12 h-12 rounded-xl flex items-center justify-center text-gray-600 hover:bg-white transition-all active:scale-95"
            >
              <Minus className="w-5 h-5" />
            </button>
            <span className="w-10 text-center font-bold text-gray-900">{quantity}</span>
            <button
              onClick={() => setQuantity(q => q + 1)}
              className="w-12 h-12 rounded-xl flex items-center justify-center text-gray-600 hover:bg-white transition-all active:scale-95"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>

          <button
            onClick={() => {
              for (let i = 0; i < quantity; i++) addToCart(product);
              navigate('/cart');
            }}
            className="flex-1 bg-[#002B9A] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-xl shadow-[#002B9A]/20 hover:bg-[#001F6B] transition-all active:scale-[0.98]"
          >
            <ShoppingCart className="w-5 h-5" />
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
