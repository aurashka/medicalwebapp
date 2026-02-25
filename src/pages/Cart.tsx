import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { motion } from 'motion/react';
import { ArrowLeft, Trash2, Plus, Minus, ArrowRight } from 'lucide-react';
import { ref, push, set } from 'firebase/database';
import { db } from '../App';
import { useAuth } from '../context/AuthContext';

export default function Cart() {
  const { items, removeFromCart, updateQuantity, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [promoCode, setPromoCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setLoading(true);
    try {
      const orderRef = push(ref(db, 'orders'));
      await set(orderRef, {
        userId: user.uid,
        userName: user.name,
        items,
        total: total + 2.99,
        status: 'pending',
        createdAt: Date.now(),
        location: user.location?.address || 'Default Address'
      });
      clearCart();
      alert('Order placed successfully!');
      navigate('/');
    } catch (err) {
      console.error(err);
      alert('Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F2ED] pb-40">
      {/* Header */}
      <div className="p-6 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="text-xl font-bold text-[#1A1A1A]">My Cart</h1>
        <button onClick={clearCart} className="text-red-500 text-sm font-semibold">
          (Remove {items.length})
        </button>
      </div>

      {/* Cart Items */}
      <div className="px-6 space-y-4">
        {items.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-500">Your cart is empty</p>
          </div>
        ) : (
          items.map((item) => (
            <motion.div
              layout
              key={item.id}
              className="bg-white p-4 rounded-[32px] shadow-sm flex items-center gap-4"
            >
              <div className="w-20 h-20 rounded-2xl bg-gray-50 flex items-center justify-center p-2">
                <img src={item.images?.[0] || 'https://via.placeholder.com/150'} alt={item.name} className="max-w-full max-h-full object-contain" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-[#1A1A1A] truncate">{item.name}</h3>
                <p className="text-[10px] text-gray-400">{item.brandName}</p>
                <p className="text-[#002B9A] font-bold mt-1">${(item.finalPrice || 0).toFixed(2)}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <button onClick={() => removeFromCart(item.id)} className="text-gray-300 hover:text-red-500 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="flex items-center bg-gray-50 rounded-full p-1">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="w-6 h-6 rounded-full flex items-center justify-center text-gray-600 hover:bg-white transition-colors"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-6 text-center text-xs font-bold">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="w-6 h-6 rounded-full flex items-center justify-center text-gray-600 hover:bg-white transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Summary */}
      {items.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white p-6 rounded-t-[48px] shadow-[0_-10px_40px_rgba(0,0,0,0.05)] space-y-6">
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Promo Code"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              className="flex-1 px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[#002B9A]"
            />
            <button className="bg-[#002B9A] text-white px-8 py-4 rounded-2xl font-bold">Apply</button>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-gray-500 text-sm">
              <span>Sub Total:</span>
              <span className="text-[#1A1A1A] font-semibold">${total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-500 text-sm">
              <span>Shipping:</span>
              <span className="text-[#1A1A1A] font-semibold">$2.99</span>
            </div>
          </div>

          <div className="h-px bg-gray-100" />

          <div className="flex items-center justify-between">
            <div className="bg-[#002B9A] text-white p-6 rounded-[32px] flex-1 mr-4">
              <p className="text-xs opacity-60">Total ({items.length} items)</p>
              <p className="text-2xl font-bold">${(total + 2.99).toFixed(2)}</p>
            </div>
            <button
              onClick={handleCheckout}
              disabled={loading}
              className="bg-white border-2 border-[#002B9A] text-[#002B9A] px-8 py-6 rounded-[32px] font-bold flex items-center gap-2 hover:bg-[#002B9A] hover:text-white transition-all disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Proceed To Checkout'} <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
