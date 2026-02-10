'use client';
import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useUser } from '@/lib/store';
import { api } from '@/lib/api';
import { GameColor, GameView, GameEvent, PlayerBlock } from '@/lib/types';
import { canPlace, embedOnBoard, normalize } from '@/lib/blockUtils';
import Board from '@/components/Board';
import BlockSelector from '@/components/BlockSelector';
import PlayerInfo from '@/components/PlayerInfo';
import GameResult from '@/components/GameResult';

export default function GamePage() {
  const params = useParams();
  const gameId = Number(params.id);
  const router = useRouter();
  const { userId, token } = useUser();

  const [gameView, setGameView] = useState<GameView | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [selectedShape, setSelectedShape] = useState<GameColor[][] | null>(null);
  const [showResult, setShowResult] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  // Connect WebSocket
  useEffect(() => {
    if (!token) {
      router.push('/');
      return;
    }

    const ws = new WebSocket(`ws://localhost:8080/games/${gameId}/room?token=${token}`);
    wsRef.current = ws;

    ws.onmessage = (e) => {
      try {
        const event: GameEvent = JSON.parse(e.data);
        if (event.type === 'CONNECT' || event.type === 'GAME_STATE_UPDATED' || event.type === 'GAME_START') {
          setGameView(event.payload.game);
        } else if (event.type === 'GAME_STATE_END' || event.type === 'GAME_END') {
          setGameView(event.payload.game);
          setShowResult(true);
        }
      } catch {}
    };

    ws.onerror = () => {};
    ws.onclose = () => {};

    // Fallback: fetch initial state via REST
    api.getGameView(gameId).then((data) => {
      setGameView((prev) => prev ?? data);
    }).catch(() => {});

    return () => ws.close();
  }, [token, gameId, router]);

  const isMyTurn = gameView?.currentTurnPlayerUserId === userId;

  // Find display player: me first, fallback to current turn player, fallback to first player
  const myPlayer = gameView?.players.find((p) => p.id === userId);
  const turnPlayer = gameView?.players.find((p) => p.id === gameView?.currentTurnPlayerUserId);
  const displayPlayer = myPlayer || turnPlayer || gameView?.players[0];

  const displayBlocks: PlayerBlock[] = displayPlayer?.blocks || [];
  const displayColor: GameColor = displayPlayer?.colorCode || GameColor.BLUE;

  const handleShapeChange = useCallback((index: number, shape: GameColor[][]) => {
    setSelectedIndex(index);
    setSelectedShape(shape);
  }, []);

  const handleDeselect = useCallback(() => {
    setSelectedIndex(-1);
    setSelectedShape(null);
  }, []);

  const handleCellClick = useCallback(
    async (startRow: number, startCol: number) => {
      if (!isMyTurn || !selectedShape || !gameView) return;

      if (!canPlace(selectedShape, startRow, startCol, gameView.board, displayColor)) return;

      const embedded = embedOnBoard(selectedShape, startRow, startCol);
      if (!embedded) return;

      try {
        await api.placeBlock(gameId, { index: selectedIndex, gamePiece: embedded });
        setSelectedIndex(-1);
        setSelectedShape(null);
      } catch {
        // ignore
      }
    },
    [isMyTurn, selectedShape, gameView, gameId, selectedIndex, displayColor]
  );

  const statusText = isMyTurn
    ? 'Your Turn!'
    : turnPlayer
    ? `${turnPlayer.name}'s Turn`
    : 'Waiting...';

  if (!gameView) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-400">Waiting for game data...</div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col p-4 overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center justify-between mb-3">
        <PlayerInfo players={gameView.players} currentTurnUserId={gameView.currentTurnPlayerUserId} />
        <div className="text-lg font-bold" style={{ color: turnPlayer ? undefined : '#fff' }}>
          {statusText}
        </div>
      </div>

      {/* Main game area */}
      <div className="flex-1 flex gap-4 min-h-0">
        {/* Board */}
        <div className="flex-shrink-0" style={{ width: 'min(65vh, 65vw)' }}>
          <Board
            board={gameView.board}
            selectedShape={selectedShape}
            onCellClick={handleCellClick}
            currentBoard={gameView.board}
            playerColor={displayColor}
          />
        </div>

        {/* Side panel */}
        <div className="flex-1 min-w-[240px] flex flex-col min-h-0">
          <BlockSelector
            blocks={displayBlocks}
            playerColor={displayColor}
            isMyTurn={isMyTurn}
            onShapeChange={handleShapeChange}
            onDeselect={handleDeselect}
          />
        </div>
      </div>

      {/* Game result overlay */}
      {showResult && gameView && (
        <GameResult
          players={gameView.players}
          onClose={() => router.push('/lobby')}
        />
      )}
    </div>
  );
}
