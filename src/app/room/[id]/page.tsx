'use client';
import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { api, getToken } from '@/lib/api';
import { useUser } from '@/lib/store';
import { RoomDetail, ChatEvent } from '@/lib/types';

export default function RoomPage() {
  const params = useParams();
  const gameId = Number(params.id);
  const router = useRouter();
  const { userId, userName, token } = useUser();

  const [room, setRoom] = useState<RoomDetail | null>(null);
  const [chatMessages, setChatMessages] = useState<{ sender: string; message: string }[]>([]);
  const [chatInput, setChatInput] = useState('');
  const wsRef = useRef<WebSocket | null>(null);
  const gameWsRef = useRef<WebSocket | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!token) {
      router.push('/');
      return;
    }
    fetchRoom();
    const interval = setInterval(fetchRoom, 3000);
    return () => clearInterval(interval);
  }, [token, router]);

  // Chat WebSocket
  useEffect(() => {
    if (!token) return;
    const ws = new WebSocket(`ws://localhost:8080/games/${gameId}/chat?token=${token}`);
    wsRef.current = ws;
    ws.onmessage = (e) => {
      try {
        const data: ChatEvent = JSON.parse(e.data);
        if (data.payload?.message) {
          setChatMessages((prev) => [
            ...prev.slice(-99),
            { sender: data.payload.userName || data.type, message: data.payload.message },
          ]);
        }
      } catch {}
    };
    return () => ws.close();
  }, [token, gameId]);

  // Game room WebSocket (for GAME_START event)
  useEffect(() => {
    if (!token) return;
    const ws = new WebSocket(`ws://localhost:8080/games/${gameId}/room?token=${token}`);
    gameWsRef.current = ws;
    ws.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data.type === 'GAME_START' || data.type === 'GAME_STATE_UPDATED') {
          router.push(`/game/${gameId}`);
        }
      } catch {}
    };
    return () => ws.close();
  }, [token, gameId, router]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const fetchRoom = async () => {
    try {
      const data = await api.getRoomDetail(gameId);
      setRoom(data);
    } catch {}
  };

  const handleReady = async () => {
    const me = room?.players.find((p) => p.id === userId);
    try {
      if (me?.isReady) {
        await api.unreadyGame(gameId);
      } else {
        await api.readyGame(gameId);
      }
      fetchRoom();
    } catch {}
  };

  const handleStart = async () => {
    try {
      await api.startGame(gameId);
    } catch {}
  };

  const handleExit = async () => {
    try {
      await api.exitRoom(gameId);
      router.push('/lobby');
    } catch {}
  };

  const handleSendChat = () => {
    if (!chatInput.trim() || !wsRef.current) return;
    wsRef.current.send(chatInput.trim());
    setChatInput('');
  };

  const isOwner = room?.owner.id === userId;
  const myPlayer = room?.players.find((p) => p.id === userId);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">{room?.name || 'Loading...'}</h1>
        <button
          onClick={handleExit}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm font-medium"
        >
          Exit Room
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Players */}
        <div className="bg-gray-800 rounded-lg p-4">
          <h2 className="text-lg font-semibold mb-3">
            Players ({room?.players.length || 0}/{room?.maxPlayerCount || 4})
          </h2>
          <div className="space-y-2">
            {room?.players.map((player) => (
              <div
                key={player.id}
                className="flex items-center justify-between bg-gray-700 rounded-lg px-4 py-3"
              >
                <div className="flex items-center gap-2">
                  <span className="font-medium">{player.name}</span>
                  {room.owner.id === player.id && (
                    <span className="text-xs bg-yellow-600 px-2 py-0.5 rounded">Owner</span>
                  )}
                </div>
                <span
                  className={`text-sm font-medium ${
                    player.isReady ? 'text-green-400' : 'text-gray-400'
                  }`}
                >
                  {player.isReady ? 'Ready' : 'Not Ready'}
                </span>
              </div>
            ))}
          </div>

          <div className="flex gap-3 mt-4">
            <button
              onClick={handleReady}
              className={`flex-1 py-2 rounded-lg font-medium ${
                myPlayer?.isReady
                  ? 'bg-gray-600 hover:bg-gray-500'
                  : 'bg-green-600 hover:bg-green-700'
              }`}
            >
              {myPlayer?.isReady ? 'Unready' : 'Ready'}
            </button>
            {isOwner && (
              <button
                onClick={handleStart}
                className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium"
              >
                Start Game
              </button>
            )}
          </div>
        </div>

        {/* Chat */}
        <div className="bg-gray-800 rounded-lg p-4 flex flex-col" style={{ height: 400 }}>
          <h2 className="text-lg font-semibold mb-3">Chat</h2>
          <div className="flex-1 overflow-y-auto space-y-1 mb-3 text-sm">
            {chatMessages.map((msg, i) => (
              <div key={i}>
                <span className="text-blue-400 font-medium">{msg.sender}: </span>
                <span className="text-gray-300">{msg.message}</span>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
              placeholder="Type a message..."
              className="flex-1 px-3 py-2 bg-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
            <button
              onClick={handleSendChat}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
