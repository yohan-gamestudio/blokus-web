'use client';
import { useCallback, useState } from 'react';
import { GameColor } from '@/lib/types';
import { gameColorToCss, canPlace } from '@/lib/blockUtils';

interface BoardProps {
  board: GameColor[][];
  selectedShape: GameColor[][] | null;
  onCellClick: (row: number, col: number) => void;
  currentBoard: GameColor[][];
  playerColor?: GameColor;
}

export default function Board({ board, selectedShape, onCellClick, currentBoard, playerColor }: BoardProps) {
  const [hoverCell, setHoverCell] = useState<{ row: number; col: number } | null>(null);

  const getPreviewCells = useCallback((): Map<string, boolean> => {
    const map = new Map<string, boolean>();
    if (!selectedShape || !hoverCell) return map;

    const sRows = selectedShape.length;
    const sCols = selectedShape[0]?.length || 0;
    const startRow = hoverCell.row - Math.floor(sRows / 2);
    const startCol = hoverCell.col - Math.floor(sCols / 2);
    const valid = canPlace(selectedShape, startRow, startCol, currentBoard, playerColor);

    for (let r = 0; r < sRows; r++) {
      for (let c = 0; c < sCols; c++) {
        if (selectedShape[r][c] !== GameColor.NONE) {
          const br = startRow + r;
          const bc = startCol + c;
          if (br >= 0 && br < 20 && bc >= 0 && bc < 20) {
            map.set(`${br},${bc}`, valid);
          }
        }
      }
    }
    return map;
  }, [selectedShape, hoverCell, currentBoard, playerColor]);

  const previewCells = getPreviewCells();

  const handleClick = (row: number, col: number) => {
    if (!selectedShape) return;
    const sRows = selectedShape.length;
    const sCols = selectedShape[0]?.length || 0;
    const startRow = row - Math.floor(sRows / 2);
    const startCol = col - Math.floor(sCols / 2);
    onCellClick(startRow, startCol);
  };

  return (
    <div
      className="grid gap-0 aspect-square w-full"
      style={{ gridTemplateColumns: 'repeat(20, 1fr)' }}
      onMouseLeave={() => setHoverCell(null)}
    >
      {board.map((row, r) =>
        row.map((cell, c) => {
          const key = `${r},${c}`;
          const isPreview = previewCells.has(key);
          const isValid = previewCells.get(key);
          const isEmpty = cell === GameColor.NONE;

          let bgColor = gameColorToCss(cell);
          let opacity = '1';
          let border = '1px solid #333';

          if (isPreview) {
            if (isEmpty) {
              bgColor = isValid ? '#34A853' : '#EA4335';
              opacity = '0.6';
            }
            border = isValid ? '1px solid #34A853' : '1px solid #EA4335';
          }

          return (
            <div
              key={key}
              className="cursor-pointer transition-colors duration-75"
              style={{
                backgroundColor: bgColor,
                opacity,
                border,
                aspectRatio: '1',
              }}
              onMouseEnter={() => setHoverCell({ row: r, col: c })}
              onClick={() => handleClick(r, c)}
            />
          );
        })
      )}
    </div>
  );
}
