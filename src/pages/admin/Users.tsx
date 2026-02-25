import React, { useEffect, useState } from 'react';
import { ref, onValue, set } from 'firebase/database';
import { db } from '../../App';
import { User, Message } from '../../types';
import { motion, AnimatePresence } from 'motion/react';
import { Search, MapPin, Phone, Mail, MessageSquare, X, Send, Loader2, User as UserIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

export default function AdminUsers() {
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const usersRef = ref(db, 'users');
    return onValue(usersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setUsers(Object.values(data));
      }
    });
  }, []);

  useEffect(() => {
    if (selectedUser) {
      const chatRef = ref(db, `chats/${selectedUser.uid}`);
      return onValue(chatRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          setMessages(Object.values(data));
        } else {
          setMessages([]);
        }
      });
    }
  }, [selectedUser]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;

    const chatRef = ref(db, `chats/${selectedUser.uid}`);
    const messageId = Date.now().toString();
    await set(ref(db, `chats/${selectedUser.uid}/${messageId}`), {
      id: messageId,
      senderId: 'admin',
      text: newMessage,
      timestamp: Date.now(),
      isAdmin: true
    });
    setNewMessage('');
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
          <div className="relative w-72">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search Users"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white rounded-2xl shadow-sm border-none focus:ring-2 focus:ring-[#002B9A]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUsers.map((user) => (
            <motion.div
              layout
              key={user.uid}
              className="bg-white p-6 rounded-[32px] shadow-sm space-y-4 border border-gray-100"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center overflow-hidden">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`} alt="avatar" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">{user.name}</h3>
                  <p className="text-xs text-gray-400 capitalize">{user.role}</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Mail className="w-4 h-4 text-gray-400" /> {user.email}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone className="w-4 h-4 text-gray-400" /> {user.phone || 'No phone'}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4 text-gray-400" /> {user.location?.address || 'No location'}
                </div>
              </div>

              <button
                onClick={() => setSelectedUser(user)}
                className="w-full bg-[#002B9A] text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#001F6B] transition-colors"
              >
                <MessageSquare className="w-4 h-4" /> Support Chat
              </button>
              <button
                onClick={() => navigate(`/admin/user/${user.uid}`)}
                className="w-full bg-gray-50 text-gray-600 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-100 transition-colors"
              >
                <UserIcon className="w-4 h-4" /> View Full Profile
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Chat Modal */}
      <AnimatePresence>
        {selectedUser && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white rounded-[40px] w-full max-w-lg h-[600px] flex flex-col overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-bottom bg-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center overflow-hidden">
                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedUser.name}`} alt="avatar" />
                  </div>
                  <div>
                    <h3 className="font-bold">{selectedUser.name}</h3>
                    <p className="text-xs text-green-500 font-medium">Support Session</p>
                  </div>
                </div>
                <button onClick={() => setSelectedUser(null)} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.isAdmin ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-4 rounded-[24px] ${
                      msg.isAdmin
                        ? 'bg-[#002B9A] text-white rounded-tr-none'
                        : 'bg-white text-gray-800 rounded-tl-none shadow-sm'
                    }`}>
                      <p className="text-sm">{msg.text}</p>
                      <p className={`text-[10px] mt-1 ${msg.isAdmin ? 'text-white/60' : 'text-gray-400'}`}>
                        {format(msg.timestamp, 'h:mm a')}
                      </p>
                    </div>
                  </div>
                ))}
                {messages.length === 0 && (
                  <div className="text-center py-10 opacity-40">
                    <MessageSquare className="w-12 h-12 mx-auto mb-2" />
                    <p>No messages yet</p>
                  </div>
                )}
              </div>

              <form onSubmit={sendMessage} className="p-6 bg-white border-t flex gap-3">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 px-6 py-3 bg-gray-100 border-none rounded-2xl focus:ring-2 focus:ring-[#002B9A]"
                />
                <button type="submit" className="bg-[#002B9A] text-white p-3 rounded-2xl hover:bg-[#001F6B] transition-colors">
                  <Send className="w-6 h-6" />
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
