import React, { useEffect, useState } from 'react';
import { ref, onValue } from 'firebase/database';
import { db } from '../App';
import { Product } from '../types';
import { motion } from 'motion/react';
import { ArrowLeft, Trash2, Heart, ShoppingCart } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';

export default function Wishlist() {
  const { wishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const productsRef = ref(db, 'products');
    return onValue(productsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.entries(data)
          .map(([id, val]: any) => ({ id, ...val }))
          .filter(p => wishlist.includes(p.id));
        setProducts(list);
      }
    });
  }, [wishlist]);

  return (
    <div className="min-h-screen bg-[#F5F2ED] pb-24">
      <div className="p-6 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="text-xl font-bold text-[#1A1A1A]">My Wishlist</h1>
        <div className="w-10" />
      </div>

      <div className="px-6 space-y-4">
        {products.length === 0 ? (
          <div className="text-center py-20 opacity-40">
            <Heart className="w-16 h-16 mx-auto mb-4" />
            <p>Your wishlist is empty</p>
          </div>
        ) : (
          products.map((product) => (
            <motion.div
              layout
              key={product.id}
              className="bg-white p-4 rounded-[32px] shadow-sm flex items-center gap-4"
            >
              <Link to={`/product/${product.id}`} className="w-20 h-20 rounded-2xl bg-gray-50 flex items-center justify-center p-2">
                <img src={product.images?.[0] || 'https://via.placeholder.com/150'} alt={product.name} className="max-w-full max-h-full object-contain" />
              </Link>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-[#1A1A1A] truncate">{product.name}</h3>
                <p className="text-[#002B9A] font-bold mt-1">${(product.finalPrice || 0).toFixed(2)}</p>
              </div>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => toggleWishlist(product.id)}
                  className="w-10 h-10 rounded-full bg-red-50 text-red-500 flex items-center justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => addToCart(product)}
                  className="w-10 h-10 rounded-full bg-[#002B9A] text-white flex items-center justify-center"
                >
                  <ShoppingCart className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
