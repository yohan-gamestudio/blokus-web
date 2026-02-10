import { LoginRequest, LoginResponse, RoomSummary, RoomDetail, CreateRoomRequest, CreateRoomResponse, PlaceBlockRequest } from './types';

const API_BASE = '';

function getWsBase() {
  if (typeof window === 'undefined') return 'ws://localhost:8080';
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}`;
}

export const WS_BASE = typeof window !== 'undefined' ? getWsBase() : 'ws://localhost:8080';

let authToken: string | null = null;

export function setToken(t: string) {
  authToken = t;
}

export function getToken() {
  return authToken;
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { ...headers, ...(options.headers as Record<string, string>) },
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const text = await res.text();
  if (!text) return {} as T;
  return JSON.parse(text) as T;
}

export const api = {
  login: (req: LoginRequest) =>
    apiFetch<LoginResponse>('/users', { method: 'POST', body: JSON.stringify(req) }),

  getRooms: () =>
    apiFetch<RoomSummary[]>('/games/public-lobby-view'),

  createRoom: (req: CreateRoomRequest) =>
    apiFetch<CreateRoomResponse>('/games', { method: 'POST', body: JSON.stringify(req) }),

  joinGame: (gameId: number) =>
    apiFetch<void>(`/games/${gameId}/join`, { method: 'POST' }),

  exitRoom: (gameId: number) =>
    apiFetch<void>(`/games/${gameId}/exit`, { method: 'POST' }),

  readyGame: (gameId: number) =>
    apiFetch<void>(`/games/${gameId}/ready`, { method: 'POST' }),

  unreadyGame: (gameId: number) =>
    apiFetch<void>(`/games/${gameId}/unready`, { method: 'POST' }),

  startGame: (gameId: number) =>
    apiFetch<void>(`/games/${gameId}/start`, { method: 'POST' }),

  getRoomDetail: (gameId: number) =>
    apiFetch<RoomDetail>(`/games/${gameId}/game-room-view`),

  placeBlock: (gameId: number, req: PlaceBlockRequest) =>
    apiFetch<void>(`/games/${gameId}/place-piece`, { method: 'POST', body: JSON.stringify(req) }),

  getGameView: (gameId: number) =>
    apiFetch<import('./types').GameView>(`/games/${gameId}/in-game-view`),
};
