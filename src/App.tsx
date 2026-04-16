import React, { useEffect, useCallback } from 'react';
import { useTetris } from './useTetris';
import { SHAPES, getGhostPosition, BOARD_WIDTH, BOARD_HEIGHT } from './tetris';
import type { PieceType, Board, Piece } from './tetris';

/* ─── Small components ─── */

function PiecePreview({ type, label, locked }: { type: PieceType | null; label: string; locked?: boolean }) {
  const shape = type ? SHAPES[type][0] : null;
  const cells: React.ReactElement[] = [];

  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const filled = shape && r < shape.length && c < shape[r].length && shape[r][c];
      const prefix = label === 'Hold' ? 'hold' : 'preview';
      cells.push(
        <div
          key={`${r}-${c}`}
          className={`${prefix}-cell ${filled ? `${prefix}-cell--filled cell--${type}` : ''}`}
        />
      );
    }
  }

  return (
    <div className={`panel-card ${locked ? 'hold--locked' : ''}`}>
      <div className="panel-card__label">{label}</div>
      <div className={`${label === 'Hold' ? 'hold' : 'preview'}-grid`}>{cells}</div>
    </div>
  );
}

function StatCard({ label, value, modifier }: { label: string; value: string | number; modifier?: string }) {
  return (
    <div className="panel-card">
      <div className="panel-card__label">{label}</div>
      <div className={`panel-card__value ${modifier ? `panel-card__value--${modifier}` : ''}`}>
        {value}
      </div>
    </div>
  );
}

/* ─── Render the board grid ─── */

function renderBoard(board: Board, currentPiece: Piece | null, clearingRows: number[]) {
  // Merge ghost + current piece onto display board
  const display: (PieceType | 'ghost')[][] = board.map(row =>
    row.map(cell => cell as (PieceType | 'ghost'))
  );

  if (currentPiece) {
    // Ghost
    const ghostPos = getGhostPosition(board, currentPiece);
    for (let r = 0; r < currentPiece.shape.length; r++) {
      for (let c = 0; c < currentPiece.shape[r].length; c++) {
        if (currentPiece.shape[r][c]) {
          const gy = ghostPos.y + r;
          const gx = ghostPos.x + c;
          if (gy >= 0 && gy < BOARD_HEIGHT && gx >= 0 && gx < BOARD_WIDTH && !display[gy][gx]) {
            display[gy][gx] = 'ghost';
          }
        }
      }
    }

    // Current piece
    for (let r = 0; r < currentPiece.shape.length; r++) {
      for (let c = 0; c < currentPiece.shape[r].length; c++) {
        if (currentPiece.shape[r][c]) {
          const py = currentPiece.pos.y + r;
          const px = currentPiece.pos.x + c;
          if (py >= 0 && py < BOARD_HEIGHT && px >= 0 && px < BOARD_WIDTH) {
            display[py][px] = currentPiece.type;
          }
        }
      }
    }
  }

  const cells: React.ReactElement[] = [];
  for (let row = 0; row < BOARD_HEIGHT; row++) {
    for (let col = 0; col < BOARD_WIDTH; col++) {
      const val = display[row][col];
      const isClearing = clearingRows.includes(row);
      let className = 'cell';

      if (isClearing) {
        className += ' cell--clearing';
      } else if (val === 'ghost') {
        className += ` cell--ghost cell--${currentPiece?.type}`;
      } else if (val) {
        className += ` cell--filled cell--${val}`;
      } else {
        className += ' cell--empty';
      }

      cells.push(<div key={`${row}-${col}`} className={className} />);
    }
  }

  return cells;
}

/* ─── Main App ─── */

export default function App() {
  const { state, actions } = useTetris();
  const { board, currentPiece, nextPiece, holdPiece, holdLocked, score, level, lines, status, clearingRows, highScore } = state;

  /* ─── Keyboard handler ─── */
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (status === 'idle') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        actions.startGame();
      }
      return;
    }

    if (status === 'gameover') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        actions.startGame();
      }
      return;
    }

    if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
      e.preventDefault();
      actions.togglePause();
      return;
    }

    if (status !== 'playing') return;

    switch (e.key) {
      case 'ArrowLeft':
      case 'a':
      case 'A':
        e.preventDefault();
        actions.moveLeft();
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        e.preventDefault();
        actions.moveRight();
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        e.preventDefault();
        actions.softDrop();
        break;
      case 'ArrowUp':
      case 'w':
      case 'W':
        e.preventDefault();
        actions.rotate(1);
        break;
      case 'z':
      case 'Z':
        e.preventDefault();
        actions.rotate(-1);
        break;
      case ' ':
        e.preventDefault();
        actions.hardDrop();
        break;
      case 'c':
      case 'C':
      case 'Shift':
        e.preventDefault();
        actions.hold();
        break;
    }
  }, [status, actions]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  /* ─── Render ─── */
  return (
    <div className="app-wrapper">
      {/* Background effects */}
      <div className="bg-grid" />
      <div className="bg-glow bg-glow--cyan" />
      <div className="bg-glow bg-glow--magenta" />

      {status === 'idle' ? (
        /* ─── Start Screen ─── */
        <div className="start-screen">
          <div>
            <h1 className="game-title">TETRIS</h1>
            <p className="game-subtitle">Classic Block Puzzle</p>
          </div>

          {highScore > 0 && (
            <div className="high-score-display">HIGH SCORE: {highScore.toLocaleString()}</div>
          )}

          <button className="start-btn" onClick={actions.startGame} id="start-button">
            Press Start
          </button>

          <div className="start-controls">
            <div className="start-controls__item"><kbd>←→</kbd> Move</div>
            <div className="start-controls__item"><kbd>↑</kbd> Rotate</div>
            <div className="start-controls__item"><kbd>↓</kbd> Soft Drop</div>
            <div className="start-controls__item"><kbd>Space</kbd> Hard Drop</div>
            <div className="start-controls__item"><kbd>C</kbd> Hold</div>
            <div className="start-controls__item"><kbd>P</kbd> Pause</div>
          </div>
        </div>
      ) : (
        /* ─── Game Screen ─── */
        <>
          <div className="game-header">
            <h1 className="game-title">TETRIS</h1>
          </div>

          <div className="game-container">
            {/* Left panel */}
            <div className="side-panel side-panel--left">
              <PiecePreview type={holdPiece} label="Hold" locked={holdLocked} />
              <StatCard label="Score" value={score.toLocaleString()} />
              <StatCard label="Level" value={level} modifier="level" />
            </div>

            {/* Board */}
            <div className="board-wrapper">
              <div className="board" id="game-board">
                {renderBoard(board, currentPiece, clearingRows)}
              </div>

              {/* Overlays */}
              {status === 'paused' && (
                <div className="overlay">
                  <div className="overlay__title">PAUSED</div>
                  <button className="overlay__btn" onClick={actions.togglePause} id="resume-button">
                    Resume
                  </button>
                </div>
              )}

              {status === 'gameover' && (
                <div className="overlay">
                  <div className="overlay__title">GAME OVER</div>
                  <div className="overlay__score">
                    Score: {score.toLocaleString()}
                    {score >= highScore && score > 0 && ' 🏆 NEW HIGH SCORE!'}
                  </div>
                  <button className="overlay__btn" onClick={actions.startGame} id="restart-button">
                    Play Again
                  </button>
                </div>
              )}
            </div>

            {/* Right panel */}
            <div className="side-panel">
              <PiecePreview type={nextPiece} label="Next" />
              <StatCard label="Lines" value={lines} modifier="lines" />

              <div className="panel-card controls-card">
                <div className="panel-card__label">Controls</div>
                <div className="controls-row"><kbd>←→</kbd> Move</div>
                <div className="controls-row"><kbd>↑</kbd> Rotate</div>
                <div className="controls-row"><kbd>↓</kbd> Soft Drop</div>
                <div className="controls-row"><kbd>Space</kbd> Hard Drop</div>
                <div className="controls-row"><kbd>C</kbd> Hold</div>
                <div className="controls-row"><kbd>P</kbd> Pause</div>
              </div>
            </div>
          </div>

          {/* Mobile controls */}
          <div className="mobile-controls">
            <div className="mobile-controls-grid">
              <div className="mobile-row">
                <button className="mobile-btn" onTouchStart={(e) => { e.preventDefault(); actions.rotate(1); }} aria-label="Rotate">⟳</button>
                <button className="mobile-btn" onTouchStart={(e) => { e.preventDefault(); actions.hold(); }} aria-label="Hold">⬡</button>
              </div>
              <div className="mobile-row">
                <button className="mobile-btn" onTouchStart={(e) => { e.preventDefault(); actions.moveLeft(); }} aria-label="Left">◀</button>
                <button className="mobile-btn" onTouchStart={(e) => { e.preventDefault(); actions.softDrop(); }} aria-label="Down">▼</button>
                <button className="mobile-btn" onTouchStart={(e) => { e.preventDefault(); actions.moveRight(); }} aria-label="Right">▶</button>
              </div>
              <div className="mobile-row">
                <button className="mobile-btn mobile-btn--drop" onTouchStart={(e) => { e.preventDefault(); actions.hardDrop(); }} aria-label="Hard Drop">DROP</button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
