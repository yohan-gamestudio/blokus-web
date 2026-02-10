'use client';
import { createContext, useContext } from 'react';

export interface UserState {
  userId: number | null;
  userName: string | null;
  token: string | null;
  setUser: (id: number, name: string, token: string) => void;
  clearUser: () => void;
}

export const UserContext = createContext<UserState>({
  userId: null,
  userName: null,
  token: null,
  setUser: () => {},
  clearUser: () => {},
});

export function useUser() {
  return useContext(UserContext);
}
