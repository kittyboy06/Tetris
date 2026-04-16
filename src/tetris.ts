// ═══════════════════════════════════════════════
// Tetris Constants & Types
// ═══════════════════════════════════════════════

export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;

export type PieceType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

export type Cell = PieceType | null;

export type Board = Cell[][];

export interface Position {
  x: number;
  y: number;
}

export interface Piece {
  type: PieceType;
  shape: number[][];
  pos: Position;
}

// Standard SRS shapes (row, col from top-left)
export const SHAPES: Record<PieceType, number[][][]> = {
  I: [
    [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],
    [[0,0,1,0],[0,0,1,0],[0,0,1,0],[0,0,1,0]],
    [[0,0,0,0],[0,0,0,0],[1,1,1,1],[0,0,0,0]],
    [[0,1,0,0],[0,1,0,0],[0,1,0,0],[0,1,0,0]],
  ],
  O: [
    [[1,1],[1,1]],
  ],
  T: [
    [[0,1,0],[1,1,1],[0,0,0]],
    [[0,1,0],[0,1,1],[0,1,0]],
    [[0,0,0],[1,1,1],[0,1,0]],
    [[0,1,0],[1,1,0],[0,1,0]],
  ],
  S: [
    [[0,1,1],[1,1,0],[0,0,0]],
    [[0,1,0],[0,1,1],[0,0,1]],
    [[0,0,0],[0,1,1],[1,1,0]],
    [[1,0,0],[1,1,0],[0,1,0]],
  ],
  Z: [
    [[1,1,0],[0,1,1],[0,0,0]],
    [[0,0,1],[0,1,1],[0,1,0]],
    [[0,0,0],[1,1,0],[0,1,1]],
    [[0,1,0],[1,1,0],[1,0,0]],
  ],
  J: [
    [[1,0,0],[1,1,1],[0,0,0]],
    [[0,1,1],[0,1,0],[0,1,0]],
    [[0,0,0],[1,1,1],[0,0,1]],
    [[0,1,0],[0,1,0],[1,1,0]],
  ],
  L: [
    [[0,0,1],[1,1,1],[0,0,0]],
    [[0,1,0],[0,1,0],[0,1,1]],
    [[0,0,0],[1,1,1],[1,0,0]],
    [[1,1,0],[0,1,0],[0,1,0]],
  ],
};

// SRS wall-kick data (JLSTZ)
const WALL_KICKS_JLSTZ: Record<string, Position[]> = {
  '0>1': [{x:0,y:0},{x:-1,y:0},{x:-1,y:-1},{x:0,y:2},{x:-1,y:2}],
  '1>0': [{x:0,y:0},{x:1,y:0},{x:1,y:1},{x:0,y:-2},{x:1,y:-2}],
  '1>2': [{x:0,y:0},{x:1,y:0},{x:1,y:1},{x:0,y:-2},{x:1,y:-2}],
  '2>1': [{x:0,y:0},{x:-1,y:0},{x:-1,y:-1},{x:0,y:2},{x:-1,y:2}],
  '2>3': [{x:0,y:0},{x:1,y:0},{x:1,y:-1},{x:0,y:2},{x:1,y:2}],
  '3>2': [{x:0,y:0},{x:-1,y:0},{x:-1,y:1},{x:0,y:-2},{x:-1,y:-2}],
  '3>0': [{x:0,y:0},{x:-1,y:0},{x:-1,y:1},{x:0,y:-2},{x:-1,y:-2}],
  '0>3': [{x:0,y:0},{x:1,y:0},{x:1,y:-1},{x:0,y:2},{x:1,y:2}],
};

// SRS wall-kick data (I piece)
const WALL_KICKS_I: Record<string, Position[]> = {
  '0>1': [{x:0,y:0},{x:-2,y:0},{x:1,y:0},{x:-2,y:1},{x:1,y:-2}],
  '1>0': [{x:0,y:0},{x:2,y:0},{x:-1,y:0},{x:2,y:-1},{x:-1,y:2}],
  '1>2': [{x:0,y:0},{x:-1,y:0},{x:2,y:0},{x:-1,y:-2},{x:2,y:1}],
  '2>1': [{x:0,y:0},{x:1,y:0},{x:-2,y:0},{x:1,y:2},{x:-2,y:-1}],
  '2>3': [{x:0,y:0},{x:2,y:0},{x:-1,y:0},{x:2,y:-1},{x:-1,y:2}],
  '3>2': [{x:0,y:0},{x:-2,y:0},{x:1,y:0},{x:-2,y:1},{x:1,y:-2}],
  '3>0': [{x:0,y:0},{x:1,y:0},{x:-2,y:0},{x:1,y:2},{x:-2,y:-1}],
  '0>3': [{x:0,y:0},{x:-1,y:0},{x:2,y:0},{x:-1,y:-2},{x:2,y:1}],
};

export function getWallKicks(type: PieceType, fromRot: number, toRot: number): Position[] {
  const key = `${fromRot}>${toRot}`;
  if (type === 'I') return WALL_KICKS_I[key] || [{x:0,y:0}];
  if (type === 'O') return [{x:0,y:0}];
  return WALL_KICKS_JLSTZ[key] || [{x:0,y:0}];
}

// Scoring (NES-style)
export const LINE_POINTS = [0, 100, 300, 500, 800];

// Speed per level (milliseconds)
export function getDropInterval(level: number): number {
  const speeds = [800,720,630,550,470,380,300,220,140,100,80,80,80,70,70,70,50,50,50,30];
  return speeds[Math.min(level, speeds.length - 1)];
}

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_HEIGHT }, () =>
    Array.from({ length: BOARD_WIDTH }, () => null)
  );
}

// 7-bag randomizer
export function createBag(): PieceType[] {
  const pieces: PieceType[] = ['I','O','T','S','Z','J','L'];
  for (let i = pieces.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pieces[i], pieces[j]] = [pieces[j], pieces[i]];
  }
  return pieces;
}

export function createPiece(type: PieceType): Piece {
  return {
    type,
    shape: SHAPES[type][0],
    pos: { x: Math.floor((BOARD_WIDTH - SHAPES[type][0][0].length) / 2), y: 0 },
  };
}

export function getRotationIndex(type: PieceType, shape: number[][]): number {
  const rotations = SHAPES[type];
  for (let i = 0; i < rotations.length; i++) {
    if (JSON.stringify(rotations[i]) === JSON.stringify(shape)) return i;
  }
  return 0;
}

export function isValidPosition(board: Board, shape: number[][], pos: Position): boolean {
  for (let row = 0; row < shape.length; row++) {
    for (let col = 0; col < shape[row].length; col++) {
      if (shape[row][col]) {
        const newX = pos.x + col;
        const newY = pos.y + row;
        if (newX < 0 || newX >= BOARD_WIDTH || newY >= BOARD_HEIGHT) return false;
        if (newY < 0) continue;
        if (board[newY][newX] !== null) return false;
      }
    }
  }
  return true;
}

export function rotatePiece(piece: Piece, board: Board, direction: 1 | -1 = 1): Piece | null {
  const { type, shape, pos } = piece;
  const rotations = SHAPES[type];
  const currentRot = getRotationIndex(type, shape);
  const newRot = ((currentRot + direction) % rotations.length + rotations.length) % rotations.length;
  const newShape = rotations[newRot];
  const kicks = getWallKicks(type, currentRot, newRot);

  for (const kick of kicks) {
    const newPos = { x: pos.x + kick.x, y: pos.y - kick.y };
    if (isValidPosition(board, newShape, newPos)) {
      return { type, shape: newShape, pos: newPos };
    }
  }
  return null;
}

export function getGhostPosition(board: Board, piece: Piece): Position {
  let ghostY = piece.pos.y;
  while (isValidPosition(board, piece.shape, { x: piece.pos.x, y: ghostY + 1 })) {
    ghostY++;
  }
  return { x: piece.pos.x, y: ghostY };
}

export function placePiece(board: Board, piece: Piece): Board {
  const newBoard = board.map(row => [...row]);
  for (let row = 0; row < piece.shape.length; row++) {
    for (let col = 0; col < piece.shape[row].length; col++) {
      if (piece.shape[row][col]) {
        const y = piece.pos.y + row;
        const x = piece.pos.x + col;
        if (y >= 0 && y < BOARD_HEIGHT && x >= 0 && x < BOARD_WIDTH) {
          newBoard[y][x] = piece.type;
        }
      }
    }
  }
  return newBoard;
}

export function clearLines(board: Board): { newBoard: Board; linesCleared: number; clearedRows: number[] } {
  const clearedRows: number[] = [];
  const remaining: Cell[][] = [];

  for (let row = 0; row < BOARD_HEIGHT; row++) {
    if (board[row].every(cell => cell !== null)) {
      clearedRows.push(row);
    } else {
      remaining.push([...board[row]]);
    }
  }

  const linesCleared = clearedRows.length;
  while (remaining.length < BOARD_HEIGHT) {
    remaining.unshift(Array.from({ length: BOARD_WIDTH }, () => null));
  }

  return { newBoard: remaining, linesCleared, clearedRows };
}
