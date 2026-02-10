'use client';
import './globals.css';
import { useState } from 'react';
import { UserContext } from '@/lib/store';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [userId, setUserId] = useState<number | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const setUser = (id: number, name: string, t: string) => {
    setUserId(id);
    setUserName(name);
    setToken(t);
  };
  const clearUser = () => {
    setUserId(null);
    setUserName(null);
    setToken(null);
  };

  return (
    <html lang="en">
      <body className="bg-gray-900 text-white min-h-screen">
        <UserContext.Provider value={{ userId, userName, token, setUser, clearUser }}>
          {children}
        </UserContext.Provider>
      </body>
    </html>
  );
}
