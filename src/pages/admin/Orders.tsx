import React, { useEffect, useState } from 'react';
import { ref, onValue, set } from 'firebase/database';
import { db } from '../../App';
import { Order } from '../../types';
import { motion } from 'motion/react';
import { Package, Clock, CheckCircle, Truck, MapPin, User } from 'lucide-react';
import { format } from 'date-fns';

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    const ordersRef = ref(db, 'orders');
    return onValue(ordersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.entries(data).map(([id, val]: any) => ({
          id,
          ...val
        })).sort((a, b) => b.createdAt - a.createdAt);
        setOrders(list);
      }
    });
  }, []);

  const updateStatus = async (orderId: string, status: string) => {
    await set(ref(db, `orders/${orderId}/status`), status);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-orange-100 text-orange-600';
      case 'processing': return 'bg-blue-100 text-blue-600';
      case 'shipped': return 'bg-indigo-100 text-indigo-600';
      case 'delivered': return 'bg-green-100 text-green-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Order Management</h1>

        <div className="space-y-6">
          {orders.map((order) => (
            <motion.div
              layout
              key={order.id}
              className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100"
            >
              <div className="flex flex-wrap items-start justify-between gap-6 mb-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Order ID</span>
                    <span className="text-sm font-mono text-gray-600">#{order.id.slice(-8)}</span>
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {order.items.length} Items • ${order.total.toFixed(2)}
                  </h2>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {format(order.createdAt, 'MMM d, h:mm a')}</span>
                    <span className="flex items-center gap-1"><User className="w-4 h-4" /> {order.userName}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <select
                    value={order.status}
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                    className={`px-4 py-2 rounded-xl border-none font-bold text-sm focus:ring-2 focus:ring-[#002B9A] ${getStatusColor(order.status)}`}
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Items</h3>
                  <div className="space-y-3">
                    {order.items.map((item, i) => (
                      <div key={i} className="flex items-center gap-3 bg-gray-50 p-3 rounded-2xl">
                        <img src={item.image} alt={item.name} className="w-12 h-12 object-contain" />
                        <div className="flex-1">
                          <p className="text-sm font-bold text-gray-900">{item.name}</p>
                          <p className="text-xs text-gray-500">Qty: {item.quantity} • ${item.price}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Delivery Details</h3>
                  <div className="bg-gray-50 p-6 rounded-2xl space-y-4">
                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-gray-400 mt-1" />
                      <div>
                        <p className="text-sm font-bold text-gray-900">Shipping Address</p>
                        <p className="text-sm text-gray-500">{order.location}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Truck className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-bold text-gray-900">Status</p>
                        <p className="text-sm text-gray-500 capitalize">{order.status}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}

          {orders.length === 0 && (
            <div className="text-center py-20 bg-white rounded-[40px] shadow-sm">
              <Package className="w-16 h-16 text-gray-200 mx-auto mb-4" />
              <p className="text-gray-500">No orders found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
