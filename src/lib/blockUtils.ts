import { GameColor } from './types';

export function rotateCW(shape: GameColor[][]): GameColor[][] {
  const rows = shape.length;
  const cols = shape[0]?.length || 0;
  const result: GameColor[][] = [];
  for (let c = 0; c < cols; c++) {
    const newRow: GameColor[] = [];
    for (let r = rows - 1; r >= 0; r--) {
      newRow.push(shape[r][c]);
    }
    result.push(newRow);
  }
  return normalize(result);
}

export function flipHorizontal(shape: GameColor[][]): GameColor[][] {
  const result = shape.map(row => [...row].reverse());
  return normalize(result);
}

export function normalize(shape: GameColor[][]): GameColor[][] {
  if (shape.length === 0) return shape;

  let minR = shape.length, maxR = -1, minC = shape[0].length, maxC = -1;
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c] !== GameColor.NONE) {
        minR = Math.min(minR, r);
        maxR = Math.max(maxR, r);
        minC = Math.min(minC, c);
        maxC = Math.max(maxC, c);
      }
    }
  }

  if (maxR < 0) return [[GameColor.NONE]];

  const result: GameColor[][] = [];
  for (let r = minR; r <= maxR; r++) {
    result.push(shape[r].slice(minC, maxC + 1));
  }
  return result;
}

// Corner positions for each color's first piece
const STARTING_CORNERS: Record<number, [number, number]> = {
  [GameColor.BLUE]: [0, 0],
  [GameColor.YELLOW]: [0, 19],
  [GameColor.RED]: [19, 19],
  [GameColor.GREEN]: [19, 0],
};

export function canPlace(
  shape: GameColor[][],
  row: number,
  col: number,
  board: GameColor[][],
  playerColor?: GameColor
): boolean {
  const sRows = shape.length;
  const sCols = shape[0]?.length || 0;
  if (row < 0 || col < 0 || row + sRows > 20 || col + sCols > 20) return false;

  // Collect board positions where the piece would be placed
  const pieceCells: [number, number][] = [];
  for (let r = 0; r < sRows; r++) {
    for (let c = 0; c < sCols; c++) {
      if (shape[r][c] !== GameColor.NONE) {
        const br = row + r;
        const bc = col + c;
        // Check overlap with existing pieces
        if (board[br][bc] !== GameColor.NONE) return false;
        pieceCells.push([br, bc]);
      }
    }
  }

  if (!playerColor) return true; // No color info, skip Blokus rules

  // Check if this is the first piece (no same-color cells on board)
  const isFirstPiece = !board.some(boardRow =>
    boardRow.some(cell => cell === playerColor)
  );

  if (isFirstPiece) {
    // First piece must cover the player's starting corner
    const corner = STARTING_CORNERS[playerColor];
    if (!corner) return true;
    const coversCorner = pieceCells.some(([r, c]) => r === corner[0] && c === corner[1]);
    if (!coversCorner) return false;
    return true;
  }

  // Rule: no edge-adjacent same-color cells
  const edgeDirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  for (const [pr, pc] of pieceCells) {
    for (const [dr, dc] of edgeDirs) {
      const nr = pr + dr;
      const nc = pc + dc;
      if (nr >= 0 && nr < 20 && nc >= 0 && nc < 20) {
        if (board[nr][nc] === playerColor) return false;
      }
    }
  }

  // Rule: must have at least one diagonal-adjacent same-color cell
  const diagDirs = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  let hasDiagonal = false;
  for (const [pr, pc] of pieceCells) {
    for (const [dr, dc] of diagDirs) {
      const nr = pr + dr;
      const nc = pc + dc;
      if (nr >= 0 && nr < 20 && nc >= 0 && nc < 20) {
        if (board[nr][nc] === playerColor) {
          hasDiagonal = true;
          break;
        }
      }
    }
    if (hasDiagonal) break;
  }

  return hasDiagonal;
}

export function embedOnBoard(
  shape: GameColor[][],
  row: number,
  col: number,
): GameColor[][] | null {
  const result: GameColor[][] = Array.from({ length: 20 }, () =>
    Array(20).fill(GameColor.NONE)
  );

  const sRows = shape.length;
  const sCols = shape[0]?.length || 0;
  for (let r = 0; r < sRows; r++) {
    for (let c = 0; c < sCols; c++) {
      if (shape[r][c] !== GameColor.NONE) {
        if (row + r >= 20 || col + c >= 20) return null;
        result[row + r][col + c] = shape[r][c];
      }
    }
  }
  return result;
}

export function gameColorToHex(color: GameColor): string {
  switch (color) {
    case GameColor.BLUE: return '#4285F4';
    case GameColor.YELLOW: return '#FBBC05';
    case GameColor.RED: return '#EA4335';
    case GameColor.GREEN: return '#34A853';
    default: return 'transparent';
  }
}

export function gameColorToCss(color: GameColor): string {
  switch (color) {
    case GameColor.BLUE: return '#4285F4';
    case GameColor.YELLOW: return '#FBBC05';
    case GameColor.RED: return '#EA4335';
    case GameColor.GREEN: return '#34A853';
    default: return '#1a1a2e';
  }
}
