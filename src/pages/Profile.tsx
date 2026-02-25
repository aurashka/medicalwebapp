import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { auth, db } from '../App';
import { signOut } from 'firebase/auth';
import { ref, update } from 'firebase/database';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, LogOut, MapPin, Phone, Mail, User, Shield, ChevronRight, Loader2, Heart, Activity, AlertTriangle } from 'lucide-react';
import AddressPicker from '../components/AddressPicker';

export default function Profile() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showAddressPicker, setShowAddressPicker] = useState(false);
  const [editingHealth, setEditingHealth] = useState(false);
  const [healthData, setHealthData] = useState({
    age: user?.healthProfile?.age || '',
    weight: user?.healthProfile?.weight || '',
    allergies: user?.healthProfile?.allergies?.join(', ') || '',
    diseases: user?.healthProfile?.diseases?.join(', ') || ''
  });

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  const handleAddressSelect = async (address: any) => {
    setLoading(true);
    try {
      await update(ref(db, `users/${user?.uid}`), { location: address });
      setShowAddressPicker(false);
    } catch (err) {
      alert('Failed to update address');
    } finally {
      setLoading(false);
    }
  };

  const saveHealthProfile = async () => {
    setLoading(true);
    try {
      await update(ref(db, `users/${user?.uid}/healthProfile`), {
        age: parseInt(healthData.age as string),
        weight: parseFloat(healthData.weight as string),
        allergies: healthData.allergies.split(',').map(s => s.trim()).filter(Boolean),
        diseases: healthData.diseases.split(',').map(s => s.trim()).filter(Boolean)
      });
      setEditingHealth(false);
    } catch (err) {
      alert('Failed to update health profile');
    } finally {
      setLoading(false);
    }
  };

  const menuItems = [
    { icon: User, label: 'Personal Info', color: 'text-blue-500' },
    { icon: MapPin, label: 'My Addresses', color: 'text-emerald-500', action: () => setShowAddressPicker(true) },
    { icon: Heart, label: 'My Wishlist', color: 'text-red-500', action: () => navigate('/wishlist') },
    { icon: Shield, label: 'Security', color: 'text-violet-500' },
  ];

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      {/* Header */}
      <div className="bg-[#002B9A] pt-12 pb-24 px-6 rounded-b-[64px] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl" />
        <div className="flex items-center justify-between relative z-10">
          <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-white font-bold">Profile</h1>
          <button onClick={handleLogout} className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white">
            <LogOut className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-8 flex flex-col items-center relative z-10">
          <div className="w-24 h-24 rounded-full bg-white p-1 shadow-2xl">
            <img
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`}
              alt="avatar"
              className="w-full h-full rounded-full"
            />
          </div>
          <h2 className="text-white text-2xl font-bold mt-4">{user.name}</h2>
          <p className="text-white/60 text-sm">{user.email}</p>
        </div>
      </div>

      <div className="px-6 -mt-12 relative z-20 space-y-6">
        {/* Stats */}
        <div className="bg-white rounded-[40px] p-8 shadow-xl grid grid-cols-2 gap-8">
          <div className="text-center border-r border-gray-100">
            <p className="text-2xl font-bold text-[#1A1A1A]">12</p>
            <p className="text-xs text-gray-400">Total Orders</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-[#1A1A1A]">4</p>
            <p className="text-xs text-gray-400">Reviews</p>
          </div>
        </div>

        {/* Health Profile */}
        <div className="bg-white rounded-[40px] p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                <Activity className="w-5 h-5 text-red-500" />
              </div>
              <h3 className="font-bold text-gray-900">Health Profile</h3>
            </div>
            <button
              onClick={() => editingHealth ? saveHealthProfile() : setEditingHealth(true)}
              className="text-sm font-bold text-[#002B9A]"
            >
              {editingHealth ? 'Save' : 'Edit'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase">Age</label>
              {editingHealth ? (
                <input
                  type="number"
                  value={healthData.age}
                  onChange={e => setHealthData(p => ({ ...p, age: e.target.value }))}
                  className="w-full px-3 py-2 bg-gray-50 rounded-lg border-none text-sm"
                />
              ) : (
                <p className="text-sm font-bold text-gray-700">{user.healthProfile?.age || 'N/A'}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase">Weight (kg)</label>
              {editingHealth ? (
                <input
                  type="number"
                  value={healthData.weight}
                  onChange={e => setHealthData(p => ({ ...p, weight: e.target.value }))}
                  className="w-full px-3 py-2 bg-gray-50 rounded-lg border-none text-sm"
                />
              ) : (
                <p className="text-sm font-bold text-gray-700">{user.healthProfile?.weight || 'N/A'}</p>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase">Allergies</label>
              {editingHealth ? (
                <input
                  type="text"
                  placeholder="Peanuts, Penicillin..."
                  value={healthData.allergies}
                  onChange={e => setHealthData(p => ({ ...p, allergies: e.target.value }))}
                  className="w-full px-3 py-2 bg-gray-50 rounded-lg border-none text-sm"
                />
              ) : (
                <div className="flex flex-wrap gap-2">
                  {user.healthProfile?.allergies?.map((a, i) => (
                    <span key={i} className="px-2 py-1 bg-red-50 text-red-600 text-[10px] font-bold rounded-md">{a}</span>
                  )) || <p className="text-sm text-gray-400">None added</p>}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Menu */}
        <div className="space-y-4">
          {isAdmin && (
            <button
              onClick={() => navigate('/admin')}
              className="w-full bg-orange-50 p-6 rounded-[32px] flex items-center justify-between group hover:bg-orange-100 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-orange-500 text-white flex items-center justify-center">
                  <Shield className="w-6 h-6" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-orange-900">Admin Panel</p>
                  <p className="text-xs text-orange-700">Manage store & users</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-orange-400 group-hover:translate-x-1 transition-transform" />
            </button>
          )}

          <div className="bg-white rounded-[40px] overflow-hidden shadow-sm">
            {menuItems.map((item, i) => (
              <button
                key={i}
                onClick={item.action}
                className={`w-full p-6 flex items-center justify-between hover:bg-gray-50 transition-colors ${
                  i !== menuItems.length - 1 ? 'border-b border-gray-50' : ''
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-2xl bg-gray-50 ${item.color} flex items-center justify-center`}>
                    <item.icon className="w-6 h-6" />
                  </div>
                  <span className="font-bold text-[#1A1A1A]">{item.label}</span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-300" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showAddressPicker && (
          <AddressPicker
            onSelect={handleAddressSelect}
            onClose={() => setShowAddressPicker(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
