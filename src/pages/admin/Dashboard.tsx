import React, { useEffect, useState } from 'react';
import { ref, onValue } from 'firebase/database';
import { db } from '../../App';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Package, ShoppingBag, Users, MessageSquare, ArrowUpRight, TrendingUp, Ticket, LayoutGrid } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    products: 0,
    orders: 0,
    users: 0,
    revenue: 0,
    reviews: 0,
    messages: 0
  });

  useEffect(() => {
    const productsRef = ref(db, 'products');
    const ordersRef = ref(db, 'orders');
    const usersRef = ref(db, 'users');
    const reviewsRef = ref(db, 'reviews');
    const messagesRef = ref(db, 'messages');

    onValue(productsRef, (s) => setStats(prev => ({ ...prev, products: s.exists() ? Object.keys(s.val()).length : 0 })));
    onValue(usersRef, (s) => setStats(prev => ({ ...prev, users: s.exists() ? Object.keys(s.val()).length : 0 })));
    
    onValue(reviewsRef, (s) => {
      if (s.exists()) {
        let count = 0;
        Object.values(s.val()).forEach((p: any) => count += Object.keys(p).length);
        setStats(prev => ({ ...prev, reviews: count }));
      }
    });

    onValue(messagesRef, (s) => {
      if (s.exists()) {
        let count = 0;
        Object.values(s.val()).forEach((u: any) => count += Object.keys(u).length);
        setStats(prev => ({ ...prev, messages: count }));
      }
    });
    onValue(ordersRef, (s) => {
      if (s.exists()) {
        const orders = Object.values(s.val()) as any[];
        const revenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
        setStats(prev => ({ ...prev, orders: orders.length, revenue }));
      }
    });
  }, []);

  const cards = [
    { label: 'Total Products', value: stats.products, icon: Package, color: 'bg-blue-500', link: '/admin/products' },
    { label: 'Total Orders', value: stats.orders, icon: ShoppingBag, color: 'bg-emerald-500', link: '/admin/orders' },
    { label: 'Total Users', value: stats.users, icon: Users, color: 'bg-violet-500', link: '/admin/users' },
    { label: 'Promo Codes', value: 'Active', icon: Ticket, color: 'bg-pink-500', link: '/admin/coupons' },
    { label: 'Categories', value: stats.products > 0 ? 'Managed' : 'None', icon: LayoutGrid, color: 'bg-amber-500', link: '/admin/categories' },
    { label: 'Feedback', value: stats.reviews, icon: MessageSquare, color: 'bg-indigo-500', link: '/admin/feedback', notify: stats.reviews > 0 },
    { label: 'Total Revenue', value: `$${stats.revenue.toFixed(2)}`, icon: TrendingUp, color: 'bg-orange-500', link: '/admin/orders' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-500">Welcome back, Admin</p>
          </div>
          <Link to="/" className="text-[#002B9A] font-semibold flex items-center gap-2 hover:underline">
            View Store <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {cards.map((card, i) => (
            <Link key={i} to={card.link}>
              <motion.div
                whileHover={{ y: -5 }}
                className="bg-white p-6 rounded-[32px] shadow-sm flex items-center gap-4 relative"
              >
                {card.notify && (
                  <span className="absolute top-4 right-4 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                )}
                <div className={`${card.color} p-4 rounded-2xl text-white`}>
                  <card.icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">{card.label}</p>
                  <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Quick Actions */}
          <div className="bg-white p-8 rounded-[40px] shadow-sm">
            <h2 className="text-xl font-bold mb-6">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-4">
              <Link to="/admin/products" className="p-4 bg-gray-50 rounded-2xl flex flex-col items-center gap-2 hover:bg-gray-100 transition-colors">
                <Package className="w-6 h-6 text-[#002B9A]" />
                <span className="text-sm font-medium">Add Product</span>
              </Link>
              <Link to="/admin/orders" className="p-4 bg-gray-50 rounded-2xl flex flex-col items-center gap-2 hover:bg-gray-100 transition-colors">
                <ShoppingBag className="w-6 h-6 text-emerald-500" />
                <span className="text-sm font-medium">View Orders</span>
              </Link>
              <Link to="/admin/users" className="p-4 bg-gray-50 rounded-2xl flex flex-col items-center gap-2 hover:bg-gray-100 transition-colors">
                <Users className="w-6 h-6 text-violet-500" />
                <span className="text-sm font-medium">Manage Users</span>
              </Link>
              <Link to="/admin/users" className="p-4 bg-gray-50 rounded-2xl flex flex-col items-center gap-2 hover:bg-gray-100 transition-colors relative">
                {stats.messages > 0 && (
                  <span className="absolute top-2 right-2 bg-red-500 text-white text-[8px] px-1.5 py-0.5 rounded-full font-bold">
                    {stats.messages}
                  </span>
                )}
                <MessageSquare className="w-6 h-6 text-orange-500" />
                <span className="text-sm font-medium">Support Chat</span>
              </Link>
            </div>
          </div>

          {/* Recent Activity Placeholder */}
          <div className="bg-white p-8 rounded-[40px] shadow-sm">
            <h2 className="text-xl font-bold mb-6">System Status</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-2xl">
                <span className="text-green-700 font-medium">Database</span>
                <span className="text-green-600 text-sm">Connected</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-2xl">
                <span className="text-green-700 font-medium">Auth Service</span>
                <span className="text-green-600 text-sm">Active</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-2xl">
                <span className="text-blue-700 font-medium">Storage</span>
                <span className="text-blue-600 text-sm">92% Free</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
