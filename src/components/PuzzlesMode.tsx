import React, { useState } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from './Chessboard';
import { PUZZLES } from '../data/puzzles';
import { Puzzle, BoardTheme } from '../types';
import { soundManager } from '../utils/audio';
import confetti from 'canvas-confetti';

interface PuzzlesModeProps {
  boardTheme: BoardTheme;
}

export const PuzzlesMode: React.FC<PuzzlesModeProps> = ({ boardTheme }) => {
  const [activePuzzleIndex, setActivePuzzleIndex] = useState<number>(0);
  const currentPuzzle: Puzzle = PUZZLES[activePuzzleIndex];

  const [puzzleGame, setPuzzleGame] = useState<Chess>(() => new Chess(currentPuzzle.fen));
  const [isSolved, setIsSolved] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadPuzzle = (idx: number) => {
    setActivePuzzleIndex(idx);
    const p = PUZZLES[idx];
    setPuzzleGame(new Chess(p.fen));
    setIsSolved(false);
    setShowHint(false);
    setFeedback(null);
  };

  const handlePuzzleMove = (from: string, to: string, promotion?: string): boolean => {
    const gameCopy = new Chess(puzzleGame.fen());
    const move = gameCopy.move({ from, to, promotion: promotion || 'q' });

    if (!move) return false;

    setPuzzleGame(gameCopy);
    soundManager.playMove();

    // Check against expected solution move
    const expectedMove = currentPuzzle.solutionMoves[0];
    if (from === expectedMove.from && to === expectedMove.to) {
      setIsSolved(true);
      setFeedback('🎉 Puzzle Solved! Outstanding tactical vision!');
      soundManager.playGameEnd();
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
    } else {
      setFeedback('❌ Incorrect move. Try again!');
    }

    return true;
  };

  const resetPuzzle = () => {
    setPuzzleGame(new Chess(currentPuzzle.fen));
    setIsSolved(false);
    setShowHint(false);
    setFeedback(null);
  };

  return (
    <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start p-2 sm:p-4">
      {/* Sidebar: Puzzle List */}
      <div className="lg:col-span-4 bg-white border border-[#EAEAEA] rounded-sm p-5 text-[#121212] shadow-sm space-y-4">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#888888]">Tactics</h2>
          <h3 className="text-xl font-light text-[#121212] tracking-tight">Chess Puzzles</h3>
        </div>
        <p className="text-xs text-[#666666] leading-relaxed">
          Sharpen your calculation skills with real checkmate and tactical combinations.
        </p>

        <div className="space-y-2">
          {PUZZLES.map((puzzle, idx) => {
            const isActive = idx === activePuzzleIndex;
            return (
              <button
                key={puzzle.id}
                id={`puzzle-item-${idx}`}
                onClick={() => loadPuzzle(idx)}
                className={`w-full text-left p-3 rounded-md border transition ${
                  isActive
                    ? 'bg-[#F2F2F2] border-[#312E2B] text-[#312E2B] font-bold'
                    : 'bg-[#FAFAFA] hover:bg-[#F5F5F5] border-[#EAEAEA] text-[#444444]'
                }`}
              >
                <div className="flex justify-between items-center text-xs font-semibold">
                  <span>{puzzle.title}</span>
                  <span
                    className={`text-[9px] px-2 py-0.5 rounded-full uppercase font-bold tracking-wider ${
                      puzzle.difficulty === 'easy'
                        ? 'bg-emerald-50 text-[#779556] border border-emerald-200'
                        : puzzle.difficulty === 'medium'
                        ? 'bg-amber-50 text-amber-800 border border-amber-200'
                        : 'bg-rose-50 text-rose-800 border border-rose-200'
                    }`}
                  >
                    {puzzle.difficulty}
                  </span>
                </div>
                <div className="text-[10px] text-[#777777] mt-0.5">{puzzle.category}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Puzzle Board */}
      <div className="lg:col-span-8 flex flex-col items-center gap-5 bg-white border border-[#EAEAEA] rounded-sm p-6 shadow-sm text-[#121212]">
        <div className="w-full text-left border-b border-[#F0F0F0] pb-4 flex justify-between items-center">
          <div>
            <h3 className="text-2xl font-light tracking-tight text-[#121212]">{currentPuzzle.title}</h3>
            <p className="text-xs text-[#666666] mt-0.5">
              Playing as: <strong className="text-[#779556] uppercase font-bold">{currentPuzzle.playerColor === 'w' ? 'White' : 'Black'}</strong>
            </p>
          </div>

          <div className="flex gap-2">
            <button
              id="btn-show-hint"
              onClick={() => setShowHint(true)}
              className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-xs font-bold uppercase tracking-wider text-blue-800 rounded-sm transition"
            >
              💡 Hint
            </button>
            <button
              id="btn-reset-puzzle"
              onClick={resetPuzzle}
              className="px-3 py-1.5 bg-white hover:bg-[#F5F5F5] border border-[#312E2B] text-xs font-bold uppercase tracking-wider text-[#312E2B] rounded-sm transition"
            >
              Retry
            </button>
          </div>
        </div>

        {/* Board */}
        <Chessboard
          game={puzzleGame}
          boardOrientation={currentPuzzle.playerColor}
          onMove={handlePuzzleMove}
          isInteractive={!isSolved}
          boardTheme={boardTheme}
        />

        {/* Hints & Feedback */}
        <div className="w-full max-w-[560px] bg-[#F9F9F9] p-4 rounded-md border border-[#EAEAEA] space-y-3">
          {showHint && (
            <div className="p-3 bg-blue-50 border border-blue-100 text-blue-900 text-xs rounded-sm flex items-start gap-2">
              <span className="font-bold">💡 Hint:</span>
              <span>{currentPuzzle.hint}</span>
            </div>
          )}

          {feedback && (
            <div
              className={`p-3 rounded-md text-xs font-bold ${
                isSolved
                  ? 'bg-emerald-50 border border-emerald-200 text-[#779556]'
                  : 'bg-rose-50 border border-rose-200 text-rose-800'
              }`}
            >
              {feedback}
            </div>
          )}

          {isSolved && (
            <div className="pt-3 flex justify-between items-center border-t border-[#EAEAEA]">
              <p className="text-xs text-[#444444]">{currentPuzzle.explanation}</p>
              {activePuzzleIndex < PUZZLES.length - 1 && (
                <button
                  id="btn-next-puzzle"
                  onClick={() => loadPuzzle(activePuzzleIndex + 1)}
                  className="px-4 py-2 bg-[#312E2B] hover:bg-black text-white font-bold text-xs uppercase tracking-widest rounded-sm transition shadow-sm"
                >
                  Next Puzzle →
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
