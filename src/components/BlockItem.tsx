'use client';
import { GameColor } from '@/lib/types';
import { gameColorToCss } from '@/lib/blockUtils';

interface BlockItemProps {
  shape: GameColor[][];
  isUsed: boolean;
  isSelected: boolean;
  onClick: () => void;
}

export default function BlockItem({ shape, isUsed, isSelected, onClick }: BlockItemProps) {
  const rows = shape.length;
  const cols = shape[0]?.length || 0;

  return (
    <button
      onClick={onClick}
      disabled={isUsed}
      className={`p-1 rounded transition-all ${
        isUsed
          ? 'opacity-25 cursor-not-allowed'
          : isSelected
          ? 'ring-2 ring-white bg-gray-600 scale-105'
          : 'hover:bg-gray-600 bg-gray-700'
      }`}
      style={{ width: 76, height: 76 }}
    >
      <div
        className="grid gap-px mx-auto"
        style={{
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          width: `${cols * 12}px`,
          height: `${rows * 12}px`,
        }}
      >
        {shape.map((row, r) =>
          row.map((cell, c) => (
            <div
              key={`${r}-${c}`}
              style={{
                width: 11,
                height: 11,
                backgroundColor:
                  cell !== GameColor.NONE ? gameColorToCss(cell) : 'transparent',
                borderRadius: 1,
              }}
            />
          ))
        )}
      </div>
    </button>
  );
}
