import React from 'react';
import { ChessPiece } from './ChessPieces';
import { MoveHistoryItem, CapturedPieces } from '../types';
import { PieceSymbol } from 'chess.js';

interface GameStatusPanelProps {
  turn: 'w' | 'b';
  isCheck: boolean;
  isGameOver: boolean;
  gameResult: string | null;
  moveHistory: MoveHistoryItem[];
  capturedPieces: CapturedPieces;
  onNewGame: () => void;
  onUndo: () => void;
  onFlipBoard: () => void;
  onAskCoach: () => void;
  isCoachLoading?: boolean;
}

export const GameStatusPanel: React.FC<GameStatusPanelProps> = ({
  turn,
  isCheck,
  isGameOver,
  gameResult,
  moveHistory,
  capturedPieces,
  onNewGame,
  onUndo,
  onFlipBoard,
  onAskCoach,
  isCoachLoading,
}) => {
  // Calculate material balance
  const pieceValues: { [key: string]: number } = { p: 1, n: 3, b: 3, r: 5, q: 9 };
  let whiteMaterial = 0;
  let blackMaterial = 0;

  Object.entries(capturedPieces.w).forEach(([piece, count]) => {
    const qty = Number(count) || 0;
    whiteMaterial += (pieceValues[piece] || 0) * qty;
  });

  Object.entries(capturedPieces.b).forEach(([piece, count]) => {
    const qty = Number(count) || 0;
    blackMaterial += (pieceValues[piece] || 0) * qty;
  });

  const materialDiff = whiteMaterial - blackMaterial;

  return (
    <div className="flex flex-col gap-5 bg-white border border-[#EAEAEA] rounded-sm p-6 text-[#121212] shadow-sm w-full max-w-md">
      {/* Current Turn & Status Header */}
      <div className="flex items-center justify-between bg-[#F9F9F9] p-4 rounded-md border border-[#EEEEEE]">
        <div className="flex items-center gap-3">
          <div className="relative w-8 h-8 rounded-sm bg-white flex items-center justify-center p-1 border border-[#DDD]">
            <ChessPiece color={turn} type="k" />
            <span className="absolute -bottom-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#779556] animate-pulse" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-[0.15em] text-[#888888] font-bold">Current Turn</div>
            <div className="text-sm font-semibold text-[#312E2B]">
              {turn === 'w' ? 'WHITE TO MOVE' : 'BLACK TO MOVE'}
            </div>
          </div>
        </div>

        {isCheck && !isGameOver && (
          <span className="px-3 py-1 bg-red-50 text-red-700 border border-red-200 rounded-full text-[10px] font-bold tracking-wider uppercase animate-bounce">
            CHECK!
          </span>
        )}
      </div>

      {/* Game Over Banner */}
      {isGameOver && (
        <div className="bg-[#F9F9F9] border border-[#312E2B] rounded-sm p-4 text-center">
          <div className="text-[10px] uppercase tracking-widest text-[#666666] font-bold mb-1">Game Over</div>
          <div className="text-base font-bold text-[#121212] mb-3">{gameResult}</div>
          <button
            id="new-game-banner-btn"
            onClick={onNewGame}
            className="w-full py-2.5 bg-[#312E2B] hover:bg-black text-white font-bold text-xs uppercase tracking-widest rounded-sm transition"
          >
            Start New Match
          </button>
        </div>
      )}

      {/* Captured Pieces & Material Balance */}
      <div className="grid grid-cols-2 gap-3 bg-[#FAFAFA] p-3 rounded-md border border-[#EAEAEA]">
        {/* White Captured */}
        <div>
          <div className="text-[10px] text-[#888888] font-bold uppercase tracking-wider mb-1 flex items-center justify-between">
            <span>White Captures</span>
            {materialDiff > 0 && <span className="text-[#779556] font-bold">+{materialDiff}</span>}
          </div>
          <div className="flex flex-wrap gap-1 min-h-[28px] items-center">
            {Object.entries(capturedPieces.w).map(([piece, count]) =>
              Array.from({ length: Number(count) || 0 }).map((_, i) => (
                <div key={`w-${piece}-${i}`} className="w-5 h-5 opacity-90">
                  <ChessPiece color="b" type={piece as PieceSymbol} />
                </div>
              ))
            )}
          </div>
        </div>

        {/* Black Captured */}
        <div>
          <div className="text-[10px] text-[#888888] font-bold uppercase tracking-wider mb-1 flex items-center justify-between">
            <span>Black Captures</span>
            {materialDiff < 0 && <span className="text-[#779556] font-bold">+{Math.abs(materialDiff)}</span>}
          </div>
          <div className="flex flex-wrap gap-1 min-h-[28px] items-center">
            {Object.entries(capturedPieces.b).map(([piece, count]) =>
              Array.from({ length: Number(count) || 0 }).map((_, i) => (
                <div key={`b-${piece}-${i}`} className="w-5 h-5 opacity-90">
                  <ChessPiece color="w" type={piece as PieceSymbol} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Move History Log */}
      <div className="flex-1 min-h-[160px] max-h-[220px] bg-white rounded-md border border-[#EAEAEA] p-3 flex flex-col">
        <div className="text-[11px] font-bold text-[#888888] uppercase tracking-widest mb-2 flex justify-between items-center border-b border-[#F0F0F0] pb-2">
          <span>Move History</span>
          <span className="text-[10px] text-[#AAA]">{moveHistory.length} turns</span>
        </div>
        <div className="flex-1 overflow-y-auto pr-1 text-xs space-y-1 font-mono">
          {moveHistory.length === 0 ? (
            <div className="text-[#999] text-center py-6 italic text-xs">No moves recorded</div>
          ) : (
            moveHistory.map((item) => (
              <div key={item.moveNumber} className="grid grid-cols-12 py-1 px-2 border-b border-[#F9F9F9] hover:bg-[#F9F9F9]">
                <span className="col-span-2 text-[#CCC] font-bold">{item.moveNumber}.</span>
                <span className="col-span-5 text-[#312E2B] font-semibold">{item.white?.san || ''}</span>
                <span className="col-span-5 text-[#779556] font-semibold">{item.black?.san || ''}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Quick Game Action Buttons */}
      <div className="grid grid-cols-2 gap-2">
        <button
          id="btn-undo-move"
          onClick={onUndo}
          disabled={moveHistory.length === 0 || isGameOver}
          className="py-2.5 px-3 bg-white hover:bg-[#F5F5F5] disabled:opacity-40 disabled:cursor-not-allowed border border-[#312E2B] text-[#312E2B] text-[11px] font-bold uppercase tracking-wider rounded-sm transition flex items-center justify-center gap-2"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
          </svg>
          Undo Move
        </button>

        <button
          id="btn-flip-board"
          onClick={onFlipBoard}
          className="py-2.5 px-3 bg-white hover:bg-[#F5F5F5] border border-[#312E2B] text-[#312E2B] text-[11px] font-bold uppercase tracking-wider rounded-sm transition flex items-center justify-center gap-2"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
          </svg>
          Flip Board
        </button>
      </div>

      {/* Gemini AI Coach Button */}
      <button
        id="btn-gemini-coach"
        onClick={onAskCoach}
        disabled={isCoachLoading}
        className="w-full py-3 bg-[#312E2B] hover:bg-black text-white font-bold text-[11px] uppercase tracking-widest rounded-sm shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {isCoachLoading ? (
          <>
            <svg className="w-4 h-4 animate-spin text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Consulting AI Coach...
          </>
        ) : (
          <>
            <svg className="w-4 h-4 text-[#779556]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Ask AI Coach Strategy
          </>
        )}
      </button>
    </div>
  );
};
