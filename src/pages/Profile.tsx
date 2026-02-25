import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { auth, db } from '../App';
import { signOut } from 'firebase/auth';
import { ref, update } from 'firebase/database';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, LogOut, MapPin, Phone, Mail, User, Shield, ChevronRight, Loader2, Heart, Activity, AlertTriangle, X, Save } from 'lucide-react';
import AddressPicker from '../components/AddressPicker';

export default function Profile() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showAddressPicker, setShowAddressPicker] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<any>(null);
  const [addressFormData, setAddressFormData] = useState({
    address: '',
    city: '',
    state: '',
    pincode: '',
    landmark: '',
    type: 'Home' as 'Home' | 'Work' | 'Other',
    isPrimary: false
  });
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

  const handleAddressSelect = (address: any) => {
    setAddressFormData(prev => ({
      ...prev,
      address: address.address,
      city: address.city,
      state: address.state,
      pincode: address.pincode
    }));
    setShowAddressPicker(false);
    setShowAddressForm(true);
  };

  const saveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const addresses = user?.addresses || [];
      let newAddresses;
      
      if (editingAddress) {
        newAddresses = addresses.map((a: any) => 
          a.id === editingAddress.id ? { ...a, ...addressFormData } : a
        );
      } else {
        const newAddress = {
          id: Date.now().toString(),
          ...addressFormData
        };
        newAddresses = [...addresses, newAddress];
      }

      // If this is primary, unset others
      if (addressFormData.isPrimary) {
        newAddresses = newAddresses.map((a: any) => ({
          ...a,
          isPrimary: a.id === (editingAddress?.id || newAddresses[newAddresses.length-1].id)
        }));
      }

      await update(ref(db, `users/${user?.uid}`), { 
        addresses: newAddresses,
        // Also update primary location for backward compatibility
        location: newAddresses.find((a: any) => a.isPrimary) || newAddresses[0]
      });
      
      setShowAddressForm(false);
      setEditingAddress(null);
      setAddressFormData({
        address: '', city: '', state: '', pincode: '', landmark: '', type: 'Home', isPrimary: false
      });
    } catch (err) {
      alert('Failed to save address');
    } finally {
      setLoading(false);
    }
  };

  const deleteAddress = async (id: string) => {
    if (window.confirm('Delete this address?')) {
      const newAddresses = (user?.addresses || []).filter((a: any) => a.id !== id);
      await update(ref(db, `users/${user?.uid}`), { addresses: newAddresses });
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
          <Link to="/admin/feedback" className="text-center">
            <p className="text-2xl font-bold text-[#1A1A1A]">4</p>
            <p className="text-xs text-gray-400">Reviews</p>
          </Link>
        </div>

        {/* Addresses Section */}
        <div className="bg-white rounded-[40px] p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-emerald-500" />
              </div>
              <h3 className="font-bold text-gray-900">Delivery Addresses</h3>
            </div>
            <button
              onClick={() => {
                setEditingAddress(null);
                setAddressFormData({ address: '', city: '', state: '', pincode: '', landmark: '', type: 'Home', isPrimary: false });
                setShowAddressPicker(true);
              }}
              className="text-sm font-bold text-[#002B9A]"
            >
              Add New
            </button>
          </div>

          <div className="space-y-4">
            {user.addresses?.map((addr: any) => (
              <div key={addr.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 space-y-2 relative group">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-white text-[10px] font-bold text-gray-500 rounded-md border border-gray-100 uppercase">
                      {addr.type}
                    </span>
                    {addr.isPrimary && (
                      <span className="px-2 py-0.5 bg-[#002B9A] text-white text-[10px] font-bold rounded-md">PRIMARY</span>
                    )}
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => {
                        setEditingAddress(addr);
                        setAddressFormData({ ...addr });
                        setShowAddressForm(true);
                      }}
                      className="text-[#002B9A] text-xs font-bold"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => deleteAddress(addr.id)}
                      className="text-red-500 text-xs font-bold"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <p className="text-sm text-gray-700 font-medium leading-relaxed">{addr.address}</p>
                <p className="text-xs text-gray-400">{addr.city}, {addr.state} - {addr.pincode}</p>
                {addr.landmark && <p className="text-[10px] text-gray-400">Landmark: {addr.landmark}</p>}
              </div>
            ))}
            {(!user.addresses || user.addresses.length === 0) && (
              <p className="text-center py-4 text-gray-400 text-sm italic">No addresses added yet.</p>
            )}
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

        {showAddressForm && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddressForm(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-[40px] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b flex items-center justify-between bg-gray-50/50">
                <h2 className="text-2xl font-bold text-gray-900">Address Details</h2>
                <button onClick={() => setShowAddressForm(false)} className="p-2 hover:bg-white rounded-full transition-colors">
                  <X className="w-6 h-6 text-gray-400" />
                </button>
              </div>

              <form onSubmit={saveAddress} className="p-8 space-y-4 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase">Type</label>
                    <select
                      value={addressFormData.type}
                      onChange={e => setAddressFormData(p => ({ ...p, type: e.target.value as any }))}
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A]"
                    >
                      <option value="Home">Home</option>
                      <option value="Work">Work</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2 pt-6">
                    <input
                      type="checkbox"
                      id="isPrimary"
                      checked={addressFormData.isPrimary}
                      onChange={e => setAddressFormData(p => ({ ...p, isPrimary: e.target.checked }))}
                      className="w-5 h-5 rounded border-gray-300 text-[#002B9A] focus:ring-[#002B9A]"
                    />
                    <label htmlFor="isPrimary" className="text-xs font-bold text-gray-700">Primary</label>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Full Address</label>
                  <textarea
                    required
                    value={addressFormData.address}
                    onChange={e => setAddressFormData(p => ({ ...p, address: e.target.value }))}
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A] h-20"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase">City</label>
                    <input
                      required
                      type="text"
                      value={addressFormData.city}
                      onChange={e => setAddressFormData(p => ({ ...p, city: e.target.value }))}
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase">Pincode</label>
                    <input
                      required
                      type="text"
                      value={addressFormData.pincode}
                      onChange={e => setAddressFormData(p => ({ ...p, pincode: e.target.value }))}
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Landmark (Optional)</label>
                  <input
                    type="text"
                    value={addressFormData.landmark}
                    onChange={e => setAddressFormData(p => ({ ...p, landmark: e.target.value }))}
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-[#002B9A]"
                  />
                </div>

                <button
                  disabled={loading}
                  type="submit"
                  className="w-full bg-[#002B9A] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-[#002B9A]/20 hover:bg-[#001F6B] transition-all disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                  Save Address
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
