'use client';
import { GamePlayer, GameColor } from '@/lib/types';
import { gameColorToHex } from '@/lib/blockUtils';

interface PlayerInfoProps {
  players: GamePlayer[];
  currentTurnUserId: number;
}

export default function PlayerInfo({ players, currentTurnUserId }: PlayerInfoProps) {
  return (
    <div className="flex gap-2 flex-wrap">
      {players.map((player) => {
        const isTurn = player.id === currentTurnUserId;
        const remainingBlocks = player.blocks.filter((b) => !b.isUsed).length;
        const score = player.blocks
          .filter((b) => !b.isUsed)
          .reduce((sum, b) => {
            let count = 0;
            for (const row of b.shape) {
              for (const cell of row) {
                if (cell !== GameColor.NONE) count++;
              }
            }
            return sum + count;
          }, 0);

        return (
          <div
            key={player.id}
            className={`flex items-center gap-2 px-3 py-2 rounded ${
              isTurn ? 'ring-2 ring-white bg-gray-700' : 'bg-gray-800'
            }`}
          >
            <div
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: gameColorToHex(player.colorCode) }}
            />
            <div>
              <div className="text-sm font-medium">{player.name}</div>
              <div className="text-xs text-gray-400">
                {remainingBlocks} blocks / -{score} pts
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
