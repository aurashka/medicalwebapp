import React, { useState, useEffect } from 'react';
import { ref, onValue, set } from 'firebase/database';
import { db } from '../App';
import { useAuth } from '../context/AuthContext';
import { Message } from '../types';
import { motion } from 'motion/react';
import { ArrowLeft, Send, MessageCircle, User, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

export default function HelpSupport() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    if (user) {
      const chatRef = ref(db, `chats/${user.uid}`);
      return onValue(chatRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          setMessages(Object.values(data));
        }
      });
    }
  }, [user]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    const messageId = Date.now().toString();
    await set(ref(db, `chats/${user.uid}/${messageId}`), {
      id: messageId,
      senderId: user.uid,
      text: newMessage,
      timestamp: Date.now(),
      isAdmin: false
    });
    setNewMessage('');
  };

  return (
    <div className="min-h-screen bg-[#F5F2ED] flex flex-col">
      {/* Header */}
      <div className="p-6 flex items-center justify-between bg-white shadow-sm">
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div className="text-center">
          <h1 className="font-bold text-[#1A1A1A]">Help & Support</h1>
          <p className="text-[10px] text-green-500 font-medium">Online Support</p>
        </div>
        <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center overflow-hidden">
          <img src="https://api.dicebear.com/7.x/bottts/svg?seed=Support" alt="support" />
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        <div className="text-center py-4">
          <div className="inline-block bg-white/50 px-4 py-2 rounded-full text-[10px] text-gray-500 font-medium">
            Today, {format(Date.now(), 'MMM d')}
          </div>
        </div>

        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.isAdmin ? 'justify-start' : 'justify-end'}`}>
            <div className={`max-w-[80%] p-4 rounded-[24px] ${
              msg.isAdmin
                ? 'bg-white text-gray-800 rounded-tl-none shadow-sm'
                : 'bg-[#002B9A] text-white rounded-tr-none'
            }`}>
              <p className="text-sm">{msg.text}</p>
              <p className={`text-[10px] mt-1 ${msg.isAdmin ? 'text-gray-400' : 'text-white/60'}`}>
                {format(msg.timestamp, 'h:mm a')}
              </p>
            </div>
          </div>
        ))}

        {messages.length === 0 && (
          <div className="text-center py-20 opacity-40">
            <MessageCircle className="w-16 h-16 mx-auto mb-4" />
            <p className="font-medium">How can we help you today?</p>
            <p className="text-xs">Our team is here to support you</p>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-6 bg-white rounded-t-[40px] shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
        <form onSubmit={sendMessage} className="flex gap-3">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Describe your issue..."
            className="flex-1 px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-[#002B9A]"
          />
          <button type="submit" className="bg-[#002B9A] text-white p-4 rounded-2xl shadow-lg shadow-[#002B9A]/20">
            <Send className="w-6 h-6" />
          </button>
        </form>
      </div>
    </div>
  );
}
