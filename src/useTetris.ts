import { useState, useCallback, useRef, useEffect } from 'react';
import {
  Board, Piece, PieceType,
  createEmptyBoard, createBag, createPiece,
  isValidPosition, rotatePiece, getGhostPosition,
  placePiece, clearLines, getDropInterval, LINE_POINTS,
} from './tetris';

export type GameStatus = 'idle' | 'playing' | 'paused' | 'gameover';

export interface GameState {
  board: Board;
  currentPiece: Piece | null;
  nextPiece: PieceType;
  holdPiece: PieceType | null;
  holdLocked: boolean;
  score: number;
  level: number;
  lines: number;
  status: GameStatus;
  clearingRows: number[];
  highScore: number;
}

function loadHighScore(): number {
  try {
    return parseInt(localStorage.getItem('tetris-highscore') || '0', 10);
  } catch {
    return 0;
  }
}

function saveHighScore(score: number) {
  try {
    localStorage.setItem('tetris-highscore', String(score));
  } catch { /* noop */ }
}

export function useTetris() {
  const bagRef = useRef<PieceType[]>([]);
  const dropTimerRef = useRef<number | null>(null);
  const lockTimerRef = useRef<number | null>(null);
  const clearTimerRef = useRef<number | null>(null);

  const popFromBag = useCallback((): PieceType => {
    if (bagRef.current.length === 0) {
      bagRef.current = createBag();
    }
    return bagRef.current.pop()!;
  }, []);

  const [state, setState] = useState<GameState>(() => ({
    board: createEmptyBoard(),
    currentPiece: null,
    nextPiece: 'T',
    holdPiece: null,
    holdLocked: false,
    score: 0,
    level: 0,
    lines: 0,
    status: 'idle',
    clearingRows: [],
    highScore: loadHighScore(),
  }));

  const stateRef = useRef(state);
  stateRef.current = state;

  /* ─── Clear timers ─── */
  const clearAllTimers = useCallback(() => {
    if (dropTimerRef.current) { clearInterval(dropTimerRef.current); dropTimerRef.current = null; }
    if (lockTimerRef.current) { clearTimeout(lockTimerRef.current); lockTimerRef.current = null; }
    if (clearTimerRef.current) { clearTimeout(clearTimerRef.current); clearTimerRef.current = null; }
  }, []);

  /* ─── Start the drop timer ─── */
  const startDropTimer = useCallback(() => {
    if (dropTimerRef.current) clearInterval(dropTimerRef.current);
    const interval = getDropInterval(stateRef.current.level);
    dropTimerRef.current = window.setInterval(() => {
      moveDown();
    }, interval);
  }, []);

  /* ─── Lock the piece and check for clears ─── */
  const lockPiece = useCallback(() => {
    const s = stateRef.current;
    if (!s.currentPiece || s.status !== 'playing') return;

    let newBoard = placePiece(s.board, s.currentPiece);
    const { newBoard: clearedBoard, linesCleared, clearedRows } = clearLines(newBoard);

    if (linesCleared > 0) {
      // Show clearing animation
      setState(prev => ({ ...prev, board: newBoard, clearingRows: clearedRows, currentPiece: null }));

      clearTimerRef.current = window.setTimeout(() => {
        const pts = LINE_POINTS[linesCleared] * (stateRef.current.level + 1);
        const newLines = stateRef.current.lines + linesCleared;
        const newLevel = Math.floor(newLines / 10);
        const newScore = stateRef.current.score + pts;
        const newHighScore = Math.max(newScore, stateRef.current.highScore);
        saveHighScore(newHighScore);

        const nextType = popFromBag();
        const next = createPiece(stateRef.current.nextPiece);

        if (!isValidPosition(clearedBoard, next.shape, next.pos)) {
          clearAllTimers();
          setState(prev => ({
            ...prev,
            board: clearedBoard,
            currentPiece: null,
            score: newScore,
            level: newLevel,
            lines: newLines,
            highScore: newHighScore,
            status: 'gameover',
            clearingRows: [],
          }));
          return;
        }

        setState(prev => ({
          ...prev,
          board: clearedBoard,
          currentPiece: next,
          nextPiece: nextType,
          score: newScore,
          level: newLevel,
          lines: newLines,
          holdLocked: false,
          highScore: newHighScore,
          clearingRows: [],
        }));
        startDropTimer();
      }, 400);
    } else {
      const nextType = popFromBag();
      const next = createPiece(s.nextPiece);

      if (!isValidPosition(newBoard, next.shape, next.pos)) {
        clearAllTimers();
        const newHighScore = Math.max(s.score, s.highScore);
        saveHighScore(newHighScore);
        setState(prev => ({
          ...prev,
          board: newBoard,
          currentPiece: null,
          status: 'gameover',
          highScore: newHighScore,
        }));
        return;
      }

      setState(prev => ({
        ...prev,
        board: newBoard,
        currentPiece: next,
        nextPiece: nextType,
        holdLocked: false,
      }));
      startDropTimer();
    }
  }, [popFromBag, clearAllTimers, startDropTimer]);

  /* ─── Gravity ─── */
  const moveDown = useCallback(() => {
    const s = stateRef.current;
    if (!s.currentPiece || s.status !== 'playing') return;

    const newPos = { x: s.currentPiece.pos.x, y: s.currentPiece.pos.y + 1 };
    if (isValidPosition(s.board, s.currentPiece.shape, newPos)) {
      setState(prev => ({
        ...prev,
        currentPiece: prev.currentPiece ? { ...prev.currentPiece, pos: newPos } : null,
      }));
    } else {
      lockPiece();
    }
  }, [lockPiece]);

  /* ─── Player actions ─── */
  const moveLeft = useCallback(() => {
    const s = stateRef.current;
    if (!s.currentPiece || s.status !== 'playing') return;
    const newPos = { x: s.currentPiece.pos.x - 1, y: s.currentPiece.pos.y };
    if (isValidPosition(s.board, s.currentPiece.shape, newPos)) {
      setState(prev => ({
        ...prev,
        currentPiece: prev.currentPiece ? { ...prev.currentPiece, pos: newPos } : null,
      }));
    }
  }, []);

  const moveRight = useCallback(() => {
    const s = stateRef.current;
    if (!s.currentPiece || s.status !== 'playing') return;
    const newPos = { x: s.currentPiece.pos.x + 1, y: s.currentPiece.pos.y };
    if (isValidPosition(s.board, s.currentPiece.shape, newPos)) {
      setState(prev => ({
        ...prev,
        currentPiece: prev.currentPiece ? { ...prev.currentPiece, pos: newPos } : null,
      }));
    }
  }, []);

  const rotate = useCallback((dir: 1 | -1 = 1) => {
    const s = stateRef.current;
    if (!s.currentPiece || s.status !== 'playing') return;
    const rotated = rotatePiece(s.currentPiece, s.board, dir);
    if (rotated) {
      setState(prev => ({ ...prev, currentPiece: rotated }));
    }
  }, []);

  const hardDrop = useCallback(() => {
    const s = stateRef.current;
    if (!s.currentPiece || s.status !== 'playing') return;
    const ghost = getGhostPosition(s.board, s.currentPiece);
    const dropDist = ghost.y - s.currentPiece.pos.y;
    setState(prev => ({
      ...prev,
      currentPiece: prev.currentPiece ? { ...prev.currentPiece, pos: ghost } : null,
      score: prev.score + dropDist * 2,
    }));
    // use setTimeout to ensure state is committed before locking
    setTimeout(() => lockPiece(), 0);
  }, [lockPiece]);

  const softDrop = useCallback(() => {
    const s = stateRef.current;
    if (!s.currentPiece || s.status !== 'playing') return;
    const newPos = { x: s.currentPiece.pos.x, y: s.currentPiece.pos.y + 1 };
    if (isValidPosition(s.board, s.currentPiece.shape, newPos)) {
      setState(prev => ({
        ...prev,
        currentPiece: prev.currentPiece ? { ...prev.currentPiece, pos: newPos } : null,
        score: prev.score + 1,
      }));
    }
  }, []);

  const hold = useCallback(() => {
    const s = stateRef.current;
    if (!s.currentPiece || s.status !== 'playing' || s.holdLocked) return;

    if (s.holdPiece) {
      const swapped = createPiece(s.holdPiece);
      setState(prev => ({
        ...prev,
        currentPiece: swapped,
        holdPiece: prev.currentPiece!.type,
        holdLocked: true,
      }));
    } else {
      const next = createPiece(s.nextPiece);
      const nextType = popFromBag();
      setState(prev => ({
        ...prev,
        currentPiece: next,
        holdPiece: prev.currentPiece!.type,
        nextPiece: nextType,
        holdLocked: true,
      }));
    }
  }, [popFromBag]);

  /* ─── Game lifecycle ─── */
  const startGame = useCallback(() => {
    clearAllTimers();
    bagRef.current = createBag();
    const firstType = popFromBag();
    const secondType = popFromBag();
    const first = createPiece(firstType);

    setState(prev => ({
      board: createEmptyBoard(),
      currentPiece: first,
      nextPiece: secondType,
      holdPiece: null,
      holdLocked: false,
      score: 0,
      level: 0,
      lines: 0,
      status: 'playing',
      clearingRows: [],
      highScore: prev.highScore,
    }));

    // Drop timer will start on next render via effect
  }, [clearAllTimers, popFromBag]);

  const togglePause = useCallback(() => {
    const s = stateRef.current;
    if (s.status === 'playing') {
      clearAllTimers();
      setState(prev => ({ ...prev, status: 'paused' }));
    } else if (s.status === 'paused') {
      setState(prev => ({ ...prev, status: 'playing' }));
    }
  }, [clearAllTimers]);

  // Start/restart drop timer when status becomes playing or level changes
  useEffect(() => {
    if (state.status === 'playing' && state.currentPiece) {
      startDropTimer();
    }
    return () => {
      if (dropTimerRef.current) clearInterval(dropTimerRef.current);
    };
  }, [state.status, state.level, startDropTimer]);

  // Cleanup on unmount
  useEffect(() => () => clearAllTimers(), [clearAllTimers]);

  return {
    state,
    actions: {
      startGame,
      togglePause,
      moveLeft,
      moveRight,
      moveDown,
      softDrop,
      hardDrop,
      rotate,
      hold,
    },
  };
}
