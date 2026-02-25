import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { ref, get, set, onDisconnect, onValue } from 'firebase/database';
import { auth, db } from '../App';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userRef = ref(db, `users/${firebaseUser.uid}`);
        
        // Set up online status
        const onlineRef = ref(db, `users/${firebaseUser.uid}/isOnline`);
        const lastSeenRef = ref(db, `users/${firebaseUser.uid}/lastSeen`);
        
        onDisconnect(onlineRef).set(false);
        onDisconnect(lastSeenRef).set(Date.now());
        
        set(onlineRef, true);

        // Listen for user data changes
        onValue(userRef, (snapshot) => {
          if (snapshot.exists()) {
            setUser(snapshot.val());
          } else if (firebaseUser.email === import.meta.env.VITE_ADMIN_EMAIL) {
            const adminData: User = {
              uid: firebaseUser.uid,
              name: 'Admin',
              email: firebaseUser.email!,
              phone: '',
              role: 'admin',
              isOnline: true,
              lastSeen: Date.now(),
              wishlist: []
            };
            setUser(adminData);
            set(userRef, adminData);
          }
          setLoading(false);
        });
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const isAdmin = user?.role === 'admin' || user?.email === import.meta.env.VITE_ADMIN_EMAIL;

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
