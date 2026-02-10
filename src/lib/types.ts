export enum GameColor {
  NONE = 0,
  BLUE = 1,
  YELLOW = 2,
  RED = 3,
  GREEN = 4,
}

export interface LoginRequest {
  name: string;
}

export interface LoginResponse {
  id: number;
  name: string;
  token: string;
}

export interface RoomSummary {
  id: number;
  name: string;
  maxPlayerCount: number;
  currentPlayerCount: number;
  state: string;
  owner: { id: number; name: string };
}

export interface RoomDetail {
  id: number;
  name: string;
  maxPlayerCount: number;
  players: RoomPlayer[];
  state: string;
  owner: { id: number; name: string };
}

export interface RoomPlayer {
  id: number;
  name: string;
  isReady: boolean;
}

export interface CreateRoomRequest {
  name: string;
}

export interface CreateRoomResponse {
  id: number;
  name: string;
}

export interface PlayerBlock {
  shape: GameColor[][];
  isUsed: boolean;
}

export interface GamePlayer {
  id: number;
  name: string;
  colorCode: GameColor;
  blocks: PlayerBlock[];
}

export interface GameView {
  id: number;
  name: string;
  state: string;
  currentTurnPlayerUserId: number;
  board: GameColor[][];
  players: GamePlayer[];
}

export interface GameEvent {
  type: string;
  payload: {
    game: GameView;
  };
}

export interface PlaceBlockRequest {
  index: number;
  gamePiece: GameColor[][];
}

export interface ChatEvent {
  type: string;
  payload: {
    userId?: number;
    userName?: string;
    message: string;
    timestamp: string;
  };
}
