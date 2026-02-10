'use client';
import { GamePlayer, GameColor } from '@/lib/types';
import { gameColorToHex } from '@/lib/blockUtils';

interface GameResultProps {
  players: GamePlayer[];
  onClose: () => void;
}

export default function GameResult({ players, onClose }: GameResultProps) {
  const ranked = [...players]
    .map((p) => {
      const score = p.blocks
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
      return { ...p, score };
    })
    .sort((a, b) => a.score - b.score);

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-xl p-6 w-96 max-w-[90vw]">
        <h2 className="text-2xl font-bold text-center mb-4">Game Over</h2>
        <div className="space-y-3">
          {ranked.map((p, i) => (
            <div
              key={p.id}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg ${
                i === 0 ? 'bg-yellow-900/40 ring-1 ring-yellow-500' : 'bg-gray-700'
              }`}
            >
              <span className="text-lg font-bold w-6">{i + 1}</span>
              <div
                className="w-5 h-5 rounded-full"
                style={{ backgroundColor: gameColorToHex(p.colorCode) }}
              />
              <span className="flex-1 font-medium">{p.name}</span>
              <span className="text-gray-300">{p.score} penalty</span>
            </div>
          ))}
        </div>
        <button
          onClick={onClose}
          className="mt-4 w-full py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium"
        >
          Back to Lobby
        </button>
      </div>
    </div>
  );
}
