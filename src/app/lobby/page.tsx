'use client';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useUser } from '@/lib/store';
import { RoomSummary, ChatEvent } from '@/lib/types';

export default function LobbyPage() {
  const [rooms, setRooms] = useState<RoomSummary[]>([]);
  const [roomName, setRoomName] = useState('');
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [chatMessages, setChatMessages] = useState<{ sender: string; message: string }[]>([]);
  const [chatInput, setChatInput] = useState('');
  const wsRef = useRef<WebSocket | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { userName, token } = useUser();

  useEffect(() => {
    if (!token) {
      router.push('/');
      return;
    }
    fetchRooms();
    const interval = setInterval(fetchRooms, 5000);
    return () => clearInterval(interval);
  }, [token, router]);

  // Lobby chat WebSocket
  useEffect(() => {
    if (!token) return;
    const ws = new WebSocket(`ws://localhost:8080/chat?token=${token}`);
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
  }, [token]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const fetchRooms = async () => {
    try {
      const data = await api.getRooms();
      setRooms(data);
    } catch {
      // ignore
    }
  };

  const handleCreate = async () => {
    if (!roomName.trim()) return;
    setCreating(true);
    try {
      const res = await api.createRoom({ name: roomName.trim() });
      router.push(`/room/${res.id}`);
    } catch {
      alert('Failed to create room');
    } finally {
      setCreating(false);
    }
  };

  const handleJoin = async (gameId: number) => {
    setLoading(true);
    try {
      await api.joinGame(gameId);
      router.push(`/room/${gameId}`);
    } catch {
      alert('Failed to join room');
    } finally {
      setLoading(false);
    }
  };

  const handleSendChat = () => {
    if (!chatInput.trim() || !wsRef.current) return;
    wsRef.current.send(chatInput.trim());
    setChatInput('');
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Lobby</h1>
        <span className="text-gray-400">Playing as {userName}</span>
      </div>

      {/* Create Room */}
      <div className="bg-gray-800 rounded-lg p-4 mb-6 flex gap-3">
        <input
          type="text"
          value={roomName}
          onChange={(e) => setRoomName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
          placeholder="Room name"
          className="flex-1 px-4 py-2 bg-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={handleCreate}
          disabled={creating || !roomName.trim()}
          className="px-6 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 rounded-lg font-medium"
        >
          {creating ? 'Creating...' : 'Create Room'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Room List */}
        <div className="md:col-span-2 space-y-2">
          {rooms.length === 0 && (
            <p className="text-gray-500 text-center py-8">No rooms available</p>
          )}
          {rooms.map((room) => (
            <div
              key={room.id}
              className="bg-gray-800 rounded-lg p-4 flex items-center justify-between hover:bg-gray-750 transition-colors"
            >
              <div>
                <div className="font-medium">{room.name}</div>
                <div className="text-sm text-gray-400">
                  {room.currentPlayerCount}/{room.maxPlayerCount} players
                  <span className="mx-2">|</span>
                  Owner: {room.owner.name}
                  <span className="mx-2">|</span>
                  <span
                    className={
                      room.state === 'WAITING' ? 'text-green-400' : 'text-yellow-400'
                    }
                  >
                    {room.state}
                  </span>
                </div>
              </div>
              <button
                onClick={() => handleJoin(room.id)}
                disabled={loading || room.state !== 'WAITING'}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg text-sm font-medium"
              >
                Join
              </button>
            </div>
          ))}
        </div>

        {/* Lobby Chat */}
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
