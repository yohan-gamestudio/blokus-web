'use client';
import { useState, useCallback, useEffect } from 'react';
import { GameColor, PlayerBlock } from '@/lib/types';
import { normalize, rotateCW, flipHorizontal } from '@/lib/blockUtils';
import BlockItem from './BlockItem';

interface BlockSelectorProps {
  blocks: PlayerBlock[];
  playerColor: GameColor;
  isMyTurn: boolean;
  onShapeChange: (index: number, shape: GameColor[][]) => void;
  onDeselect: () => void;
}

export default function BlockSelector({
  blocks,
  playerColor,
  isMyTurn,
  onShapeChange,
  onDeselect,
}: BlockSelectorProps) {
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const [workingShape, setWorkingShape] = useState<GameColor[][] | null>(null);

  const handleSelect = useCallback(
    (index: number) => {
      if (!isMyTurn) return;
      if (selectedIndex === index) {
        setSelectedIndex(-1);
        setWorkingShape(null);
        onDeselect();
        return;
      }
      setSelectedIndex(index);
      const shape = normalize(blocks[index].shape);
      setWorkingShape(shape);
      onShapeChange(index, shape);
    },
    [isMyTurn, selectedIndex, blocks, onShapeChange, onDeselect]
  );

  const handleRotate = useCallback(() => {
    if (!workingShape || selectedIndex < 0) return;
    const rotated = rotateCW(workingShape);
    setWorkingShape(rotated);
    onShapeChange(selectedIndex, rotated);
  }, [workingShape, selectedIndex, onShapeChange]);

  const handleFlip = useCallback(() => {
    if (!workingShape || selectedIndex < 0) return;
    const flipped = flipHorizontal(workingShape);
    setWorkingShape(flipped);
    onShapeChange(selectedIndex, flipped);
  }, [workingShape, selectedIndex, onShapeChange]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!isMyTurn) return;
      if (e.key === 'r' || e.key === 'R') handleRotate();
      else if (e.key === 'f' || e.key === 'F') handleFlip();
      else if (e.key === 'Escape') {
        setSelectedIndex(-1);
        setWorkingShape(null);
        onDeselect();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isMyTurn, handleRotate, handleFlip, onDeselect]);

  // Reset selection when blocks update
  useEffect(() => {
    if (selectedIndex >= 0 && selectedIndex < blocks.length && !blocks[selectedIndex].isUsed) {
      // Keep selection
    } else {
      setSelectedIndex(-1);
      setWorkingShape(null);
    }
  }, [blocks, selectedIndex]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex gap-2 mb-2">
        <button
          onClick={handleRotate}
          disabled={!isMyTurn || selectedIndex < 0}
          className="flex-1 px-3 py-1.5 bg-gray-700 hover:bg-gray-600 disabled:opacity-40 rounded text-sm font-medium"
        >
          Rotate (R)
        </button>
        <button
          onClick={handleFlip}
          disabled={!isMyTurn || selectedIndex < 0}
          className="flex-1 px-3 py-1.5 bg-gray-700 hover:bg-gray-600 disabled:opacity-40 rounded text-sm font-medium"
        >
          Flip (F)
        </button>
      </div>
      <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-3 gap-1">
          {blocks.map((block, i) => (
            <BlockItem
              key={i}
              shape={normalize(block.shape)}
              isUsed={block.isUsed}
              isSelected={selectedIndex === i}
              onClick={() => handleSelect(i)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
