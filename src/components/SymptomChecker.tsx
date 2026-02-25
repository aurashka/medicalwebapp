import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Search, Loader2, AlertCircle, Pill, ChevronRight, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ref, get } from 'firebase/database';
import { db } from '../App';
import { Product } from '../types';
import { useNavigate } from 'react-router-dom';

export default function SymptomChecker() {
  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleCheck = async () => {
    if (!symptoms.trim()) return;
    setLoading(true);
    setError('');
    setSuggestions([]);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const model = "gemini-3-flash-preview";

      // 1. Get all products from DB to match
      const productsSnapshot = await get(ref(db, 'products'));
      const allProducts: Product[] = [];
      if (productsSnapshot.exists()) {
        Object.entries(productsSnapshot.val()).forEach(([id, val]: any) => {
          allProducts.push({ id, ...val });
        });
      }

      const productList = allProducts.map(p => `${p.name} (Generic: ${p.genericName}, Category: ${p.category})`).join(', ');

      const prompt = `
        User Symptoms: "${symptoms}"
        Available Medicines: [${productList}]
        
        Task: Based on the symptoms, suggest the most relevant medicines from the available list.
        Important: 
        1. Only suggest medicines from the provided list.
        2. Provide a brief reason for each suggestion.
        3. ALWAYS include a strong medical disclaimer.
        4. Return the response in JSON format:
        {
          "suggestions": [
            { "productName": "Name", "reason": "Why this is suggested" }
          ],
          "disclaimer": "Strong medical disclaimer here"
        }
      `;

      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const result = JSON.parse(response.text || '{}');
      
      // Match suggestions with real product objects
      const matched = result.suggestions.map((s: any) => {
        const product = allProducts.find(p => p.name.toLowerCase().includes(s.productName.toLowerCase()));
        return product ? { ...product, aiReason: s.reason } : null;
      }).filter(Boolean);

      setSuggestions(matched);
      if (matched.length === 0) setError('No matching medicines found in our store for these symptoms.');
    } catch (err) {
      console.error(err);
      setError('Failed to analyze symptoms. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-8">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-[#002B9A]">
          <Sparkles className="w-5 h-5" />
          <h2 className="text-xl font-bold">AI Symptom Checker</h2>
        </div>
        <p className="text-sm text-gray-500">Describe how you're feeling, and our AI will suggest relevant medicines.</p>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <textarea
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            placeholder="e.g. I have a mild headache and a runny nose since morning..."
            className="w-full p-6 bg-white rounded-[32px] border-none shadow-xl shadow-gray-200/50 focus:ring-2 focus:ring-[#002B9A] min-h-[150px] text-gray-700 leading-relaxed"
          />
          <button
            onClick={handleCheck}
            disabled={loading || !symptoms.trim()}
            className="absolute bottom-4 right-4 bg-[#002B9A] text-white p-4 rounded-2xl shadow-lg shadow-[#002B9A]/20 hover:bg-[#001F6B] transition-all disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <ChevronRight className="w-6 h-6" />}
          </button>
        </div>

        <div className="flex items-center gap-2 p-4 bg-orange-50 rounded-2xl border border-orange-100">
          <AlertCircle className="w-5 h-5 text-orange-500 flex-shrink-0" />
          <p className="text-[10px] text-orange-700 font-medium leading-tight">
            AI suggestions are for informational purposes only. Always consult a qualified healthcare professional before taking any medication.
          </p>
        </div>
      </div>

      <AnimatePresence>
        {suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <h3 className="font-bold text-gray-900">Suggested Medicines</h3>
            <div className="space-y-4">
              {suggestions.map((product) => (
                <button
                  key={product.id}
                  onClick={() => navigate(`/product/${product.id}`)}
                  className="w-full bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 flex items-center gap-4 text-left hover:border-[#002B9A] transition-all group"
                >
                  <div className="w-16 h-16 rounded-2xl bg-gray-50 p-2 flex-shrink-0">
                    <img src={product.images?.[0] || 'https://via.placeholder.com/150'} alt={product.name} className="w-full h-full object-contain" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <h4 className="font-bold text-gray-900 group-hover:text-[#002B9A] transition-colors">{product.name}</h4>
                    <p className="text-xs text-gray-400 font-medium">{product.category}</p>
                    <p className="text-[10px] text-blue-600 font-bold bg-blue-50 px-2 py-1 rounded-md inline-block">
                      {product.aiReason}
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-[#002B9A] transition-colors" />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <div className="p-6 bg-red-50 rounded-[32px] border border-red-100 text-center">
          <p className="text-sm text-red-600 font-medium">{error}</p>
        </div>
      )}
    </div>
  );
}
