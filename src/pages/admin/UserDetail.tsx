import React, { useState, useEffect } from 'react';
import { ref, onValue, set } from 'firebase/database';
import { db } from '../../App';
import { User, Order, Product } from '../../types';
import { motion } from 'motion/react';
import { ArrowLeft, Mail, Phone, MapPin, Package, Heart, Clock, Shield, ChevronRight } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

export default function AdminUserDetail() {
  const { uid } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (!uid) return;

    const userRef = ref(db, `users/${uid}`);
    onValue(userRef, (snapshot) => {
      if (snapshot.exists()) {
        setUser(snapshot.val());
      }
    });

    const ordersRef = ref(db, 'orders');
    onValue(ordersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.entries(data)
          .map(([id, val]: any) => ({ id, ...val }))
          .filter(o => o.userId === uid);
        setOrders(list);
      }
    });

    const productsRef = ref(db, 'products');
    onValue(productsRef, (snapshot) => {
      const data = snapshot.val();
      if (data && user?.wishlist) {
        const list = Object.entries(data)
          .map(([id, val]: any) => ({ id, ...val }))
          .filter(p => user.wishlist.includes(p.id));
        setWishlistProducts(list);
      }
    });
  }, [uid, user?.wishlist]);

  if (!user) return <div className="p-8">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <button onClick={() => navigate(-1)} className="mb-8 flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors">
          <ArrowLeft className="w-5 h-5" /> Back to Users
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* User Profile Card */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100 text-center">
              <div className="w-32 h-32 rounded-full bg-gray-50 mx-auto mb-6 overflow-hidden border-4 border-white shadow-lg">
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`} alt="avatar" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
              <div className="mt-2 flex items-center justify-center gap-2">
                <div className={`w-2 h-2 rounded-full ${user.isOnline ? 'bg-green-500' : 'bg-gray-300'}`} />
                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {user.isOnline ? 'Online Now' : `Last seen ${format(user.lastSeen || Date.now(), 'MMM d, h:mm a')}`}
                </span>
              </div>

              <div className="mt-8 space-y-4 text-left">
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl">
                  <Mail className="w-5 h-5 text-gray-400" />
                  <span className="text-sm text-gray-600">{user.email}</span>
                </div>
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl">
                  <Phone className="w-5 h-5 text-gray-400" />
                  <span className="text-sm text-gray-600">{user.phone || 'No phone'}</span>
                </div>
                <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-2xl">
                  <MapPin className="w-5 h-5 text-gray-400 mt-1" />
                  <div className="text-sm text-gray-600">
                    <p className="font-bold">Last Location</p>
                    <p>{user.location?.address || 'No location data'}</p>
                    {user.location?.lat && (
                      <p className="text-[10px] text-gray-400 mt-1">
                        {user.location.lat.toFixed(4)}, {user.location.lng?.toFixed(4)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Health Profile */}
            <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <Shield className="w-5 h-5 text-[#002B9A]" /> Health Profile
              </h3>
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase mb-2">Allergies</p>
                  <div className="flex flex-wrap gap-2">
                    {user.profile?.allergies?.map((a, i) => (
                      <span key={i} className="px-3 py-1 bg-red-50 text-red-600 text-xs rounded-full font-medium">{a}</span>
                    )) || <span className="text-sm text-gray-400 italic">None reported</span>}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase mb-2">Existing Diseases</p>
                  <div className="flex flex-wrap gap-2">
                    {user.profile?.diseases?.map((d, i) => (
                      <span key={i} className="px-3 py-1 bg-blue-50 text-blue-600 text-xs rounded-full font-medium">{d}</span>
                    )) || <span className="text-sm text-gray-400 italic">None reported</span>}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Activity Section */}
          <div className="lg:col-span-2 space-y-8">
            {/* Orders */}
            <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Package className="w-6 h-6 text-[#002B9A]" /> Order History
                </h3>
                <span className="text-sm text-gray-500">{orders.length} Total Orders</span>
              </div>
              <div className="space-y-4">
                {orders.map(order => (
                  <div key={order.id} className="p-6 bg-gray-50 rounded-3xl flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-gray-900">Order #{order.id.slice(-8)}</p>
                      <p className="text-xs text-gray-500">{format(order.createdAt, 'MMM d, yyyy')}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-[#002B9A]">${order.total.toFixed(2)}</p>
                      <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${
                        order.status === 'delivered' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))}
                {orders.length === 0 && <p className="text-center py-10 text-gray-400 italic">No orders yet</p>}
              </div>
            </div>

            {/* Wishlist */}
            <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Heart className="w-6 h-6 text-red-500" /> Wishlist Items
                </h3>
                <span className="text-sm text-gray-500">{wishlistProducts.length} Items</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {wishlistProducts.map(product => (
                  <div key={product.id} className="p-4 bg-gray-50 rounded-3xl flex items-center gap-4">
                    <img src={product.image} alt={product.name} className="w-12 h-12 object-contain" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-900 truncate">{product.name}</p>
                      <p className="text-xs text-[#002B9A] font-bold">${product.price}</p>
                    </div>
                  </div>
                ))}
                {wishlistProducts.length === 0 && <p className="col-span-2 text-center py-10 text-gray-400 italic">Wishlist is empty</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
