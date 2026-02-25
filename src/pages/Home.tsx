import React, { useEffect, useState } from 'react';
import { ref, onValue } from 'firebase/database';
import { db } from '../App';
import { Product, Category } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Bell, SlidersHorizontal, ShoppingCart, User as UserIcon, MessageCircle, Home as HomeIcon, Heart, Sparkles, ChevronRight, MapPin, Star } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>(['All']);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const { user } = useAuth();
  const { items } = useCart();
  const navigate = useNavigate();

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
        const catList = Object.values(data).map((c: any) => c.name);
        setCategories(['All', ...catList]);
      } else {
        setCategories(['All']);
      }
    });

    return () => {
      unsubProducts();
      unsubCategories();
    };
  }, []);

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          p.brandName?.toLowerCase().includes(search.toLowerCase()) ||
                          p.genericName?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'All' || p.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      {/* Header */}
      <header className="p-6 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center overflow-hidden border border-gray-100">
            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name || 'Guest'}`} alt="avatar" />
          </div>
          <div>
            <div className="flex items-center gap-1 text-gray-400">
              <MapPin className="w-3 h-3" />
              <p className="text-[10px] font-bold uppercase tracking-wider truncate max-w-[100px]">
                {user?.location?.city || 'Set Location'}
              </p>
            </div>
            <p className="font-bold text-gray-900">{user?.name || 'Guest'}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center border border-gray-100">
            <Bell className="w-5 h-5 text-gray-600" />
          </button>
          <Link to="/profile" className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center border border-gray-100">
            <UserIcon className="w-5 h-5 text-gray-600" />
          </Link>
        </div>
      </header>

      <div className="px-6 space-y-8 mt-4">
        {/* Search */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search Medicines, Brands..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl shadow-xl shadow-gray-200/50 border-none focus:ring-2 focus:ring-[#002B9A]"
            />
          </div>
          <button className="w-14 h-14 bg-[#002B9A] rounded-2xl flex items-center justify-center text-white shadow-xl shadow-[#002B9A]/20">
            <SlidersHorizontal className="w-6 h-6" />
          </button>
        </div>

        {/* AI Symptom Checker Banner */}
        {!search && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/symptoms')}
            className="w-full bg-gradient-to-br from-[#002B9A] to-[#001F6B] p-6 rounded-[40px] text-white flex items-center justify-between relative overflow-hidden shadow-2xl shadow-[#002B9A]/30"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
            <div className="relative z-10 flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-white/60 uppercase tracking-widest">AI Powered</p>
                <h3 className="text-xl font-bold">Symptom Checker</h3>
                <p className="text-[10px] text-white/40">Get instant medicine suggestions</p>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <ChevronRight className="w-6 h-6" />
            </div>
          </motion.button>
        )}

        {/* Categories */}
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-6 py-3 rounded-full whitespace-nowrap font-bold text-sm transition-all ${
                category === cat
                  ? 'bg-[#002B9A] text-white shadow-lg shadow-[#002B9A]/20'
                  : 'bg-white text-gray-400 hover:text-gray-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Featured Banner */}
        {!search && (
          <div className="relative h-48 rounded-[40px] overflow-hidden shadow-xl">
            <img 
              src="https://picsum.photos/seed/med1/800/400" 
              alt="Banner" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent flex flex-col justify-center p-8">
              <p className="text-white/60 text-xs font-bold uppercase tracking-widest mb-2">Special Offer</p>
              <h2 className="text-2xl font-bold text-white mb-4">Flat 20% OFF on<br/>First Order</h2>
              <button className="bg-white text-black px-6 py-2 rounded-full text-xs font-bold w-fit">Order Now</button>
            </div>
          </div>
        )}

        {/* Recommended */}
        {products.length > 0 && !search && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Recommended</h2>
              <button className="text-[#002B9A] text-xs font-bold">See All</button>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
              {products.filter(p => p.featured).map((product) => (
                <Link to={`/product/${product.id}`} key={`rec-${product.id}`}>
                  <motion.div
                    whileHover={{ y: -5 }}
                    className="w-44 bg-white p-4 rounded-[32px] shadow-sm border border-gray-100 space-y-3 flex-shrink-0"
                  >
                    <div className="aspect-square rounded-2xl overflow-hidden bg-gray-50 flex items-center justify-center p-4">
                      <img src={product.images?.[0] || 'https://via.placeholder.com/150'} alt={product.name} className="max-w-full max-h-full object-contain" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 truncate text-xs">{product.name}</h3>
                      <p className="text-[10px] text-gray-400 font-medium mb-1">{product.brandName}</p>
                      <p className="text-[#002B9A] font-bold text-sm">${(product.finalPrice || 0).toFixed(2)}</p>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Main Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">
              {search ? 'Search Results' : 'All Medicines'}
              <span className="text-gray-400 font-normal text-xs ml-2">({filteredProducts.length})</span>
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {filteredProducts.map((product) => (
              <Link to={`/product/${product.id}`} key={product.id}>
                <motion.div
                  whileHover={{ y: -5 }}
                  className="bg-white p-4 rounded-[32px] shadow-sm border border-gray-100 space-y-3"
                >
                  <div className="aspect-square rounded-2xl overflow-hidden bg-gray-50 flex items-center justify-center p-4 relative">
                    <img src={product.images?.[0] || 'https://via.placeholder.com/150'} alt={product.name} className="max-w-full max-h-full object-contain" />
                    {product.discount > 0 && (
                      <div className="absolute top-2 left-2 bg-red-500 text-white text-[8px] font-bold px-2 py-1 rounded-full">
                        {product.discount}% OFF
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 truncate text-sm">{product.name}</h3>
                    <p className="text-[10px] text-gray-400 font-medium">{product.brandName}</p>
                    <div className="flex items-center justify-between mt-2">
                      <p className="text-[#002B9A] font-bold text-sm">${(product.finalPrice || 0).toFixed(2)}</p>
                      <div className="flex items-center gap-1 text-yellow-400">
                        <Star className="w-3 h-3 fill-current" />
                        <span className="text-[10px] font-bold text-gray-900">{product.rating || 0}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Nav */}
      <nav className="fixed bottom-6 left-6 right-6 bg-white rounded-[32px] p-4 flex items-center justify-around shadow-2xl z-50 border border-gray-100">
        <Link to="/" className="text-[#002B9A] p-2">
          <HomeIcon className="w-6 h-6" />
        </Link>
        <Link to="/cart" className="text-gray-300 p-2 relative">
          <ShoppingCart className="w-6 h-6" />
          {items.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
              {items.length}
            </span>
          )}
        </Link>
        <Link to="/wishlist" className="text-gray-300 p-2">
          <Heart className="w-6 h-6" />
        </Link>
        <Link to="/help" className="text-gray-300 p-2">
          <MessageCircle className="w-6 h-6" />
        </Link>
        <Link to="/profile" className="text-gray-300 p-2">
          <UserIcon className="w-6 h-6" />
        </Link>
      </nav>
    </div>
  );
}
