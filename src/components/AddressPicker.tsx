import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Search, X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AddressPickerProps {
  onSelect: (address: {
    address: string;
    city: string;
    state: string;
    pincode: string;
    lat?: number;
    lng?: number;
  }) => void;
  onClose: () => void;
}

export default function AddressPicker({ onSelect, onClose }: AddressPickerProps) {
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedAddress, setSelectedAddress] = useState<string>('');

  useEffect(() => {
    // Get current location on mount
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCurrentLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          fetchAddress(pos.coords.latitude, pos.coords.longitude);
        },
        (err) => console.error(err)
      );
    }
  }, []);

  const fetchAddress = async (lat: number, lng: number) => {
    setLoading(true);
    try {
      // Using a free reverse geocoding API (Nominatim)
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      const data = await res.json();
      setSelectedAddress(data.display_name);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = () => {
    // Parse address parts (simplified)
    const parts = selectedAddress.split(', ');
    onSelect({
      address: selectedAddress,
      city: parts[parts.length - 4] || '',
      state: parts[parts.length - 3] || '',
      pincode: parts[parts.length - 2] || '',
      lat: currentLocation?.lat,
      lng: currentLocation?.lng
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center"
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        className="bg-white w-full max-w-lg rounded-t-[40px] sm:rounded-[40px] overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-6 border-b flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Select Delivery Location</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X className="w-6 h-6 text-gray-400" />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search for area, street name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-[#002B9A]"
            />
          </div>

          {/* Current Location Button */}
          <button
            onClick={() => {
              if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition((pos) => {
                  setCurrentLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
                  fetchAddress(pos.coords.latitude, pos.coords.longitude);
                });
              }
            }}
            className="w-full flex items-center gap-4 p-4 rounded-2xl border border-[#002B9A]/10 bg-[#002B9A]/5 text-[#002B9A] hover:bg-[#002B9A]/10 transition-colors"
          >
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
              <Navigation className="w-5 h-5" />
            </div>
            <div className="text-left">
              <p className="font-bold text-sm">Use Current Location</p>
              <p className="text-xs opacity-70">Using GPS for better accuracy</p>
            </div>
          </button>

          {/* Map Placeholder (Visual only for now) */}
          <div className="aspect-video bg-gray-100 rounded-3xl relative overflow-hidden border border-gray-200">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative">
                <MapPin className="w-10 h-10 text-red-500 fill-red-500/20 animate-bounce" />
                <div className="w-4 h-1 bg-black/10 rounded-full blur-[2px] mx-auto mt-1" />
              </div>
            </div>
            <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur p-3 rounded-xl text-[10px] text-gray-500 font-medium border border-white/50">
              Interactive map would load here with Google Maps/Leaflet
            </div>
          </div>

          {/* Selected Address */}
          {selectedAddress && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Selected Address</p>
              <div className="flex gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <MapPin className="w-5 h-5 text-[#002B9A] flex-shrink-0" />
                <p className="text-sm text-gray-700 leading-relaxed">{selectedAddress}</p>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 bg-gray-50 border-t">
          <button
            onClick={handleConfirm}
            disabled={!selectedAddress || loading}
            className="w-full bg-[#002B9A] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-[#002B9A]/20 hover:bg-[#001F6B] transition-all disabled:opacity-50"
          >
            {loading ? 'Fetching Address...' : 'Confirm Location'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
