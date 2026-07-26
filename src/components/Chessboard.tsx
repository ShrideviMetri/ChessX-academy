import React, { useState } from 'react';
import { Chess, Square, PieceSymbol, Color } from 'chess.js';
import { ChessPiece } from './ChessPieces';
import { BoardTheme, PlayerColor } from '../types';

interface ChessboardProps {
  game: Chess;
  boardOrientation: PlayerColor;
  onMove: (from: string, to: string, promotion?: string) => boolean;
  isInteractive?: boolean;
  boardTheme?: BoardTheme;
  lastMove?: { from: string; to: string } | null;
  highlightSquares?: string[];
  suggestedMove?: { from: string; to: string } | null;
}

export const Chessboard: React.FC<ChessboardProps> = ({
  game,
  boardOrientation,
  onMove,
  isInteractive = true,
  boardTheme = 'emerald',
  lastMove,
  highlightSquares = [],
  suggestedMove,
}) => {
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [possibleMoves, setPossibleMoves] = useState<Square[]>([]);
  const [pendingPromotion, setPendingPromotion] = useState<{ from: Square; to: Square } | null>(null);

  // Theme color maps
  const themeColors = {
    wood: {
      light: 'bg-[#f0d9b5] text-[#b58863]',
      dark: 'bg-[#b58863] text-[#f0d9b5]',
      select: 'bg-amber-300/80',
      lastMove: 'bg-yellow-400/50',
    },
    emerald: {
      light: 'bg-[#EBECD0] text-[#779556]',
      dark: 'bg-[#779556] text-[#EBECD0]',
      select: 'bg-yellow-200/90',
      lastMove: 'bg-yellow-300/60',
    },
    slate: {
      light: 'bg-slate-200 text-slate-600',
      dark: 'bg-slate-500 text-slate-200',
      select: 'bg-sky-200/90',
      lastMove: 'bg-amber-200/60',
    },
    ocean: {
      light: 'bg-[#e0f2fe] text-[#0284c7]',
      dark: 'bg-[#0284c7] text-[#e0f2fe]',
      select: 'bg-cyan-200/90',
      lastMove: 'bg-teal-200/60',
    },
    midnight: {
      light: 'bg-slate-300 text-slate-700',
      dark: 'bg-slate-800 text-slate-300',
      select: 'bg-indigo-300/80',
      lastMove: 'bg-purple-300/60',
    },
  }[boardTheme];

  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];

  const displayFiles = boardOrientation === 'w' ? files : [...files].reverse();
  const displayRanks = boardOrientation === 'w' ? ranks : [...ranks].reverse();

  // Find King in check
  let checkSquare: string | null = null;
  if (game.inCheck()) {
    const turn = game.turn();
    const board = game.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c];
        if (piece && piece.type === 'k' && piece.color === turn) {
          checkSquare = `${files[c]}${ranks[r]}`;
          break;
        }
      }
    }
  }

  const handleSquareClick = (sq: Square) => {
    if (!isInteractive) return;

    // If click on selected square, deselect
    if (selectedSquare === sq) {
      setSelectedSquare(null);
      setPossibleMoves([]);
      return;
    }

    // If already selected a square, try to move
    if (selectedSquare) {
      const piece = game.get(selectedSquare);
      // Check if this move requires pawn promotion
      if (
        piece &&
        piece.type === 'p' &&
        ((piece.color === 'w' && sq.endsWith('8')) || (piece.color === 'b' && sq.endsWith('1')))
      ) {
        // Validate if legal move
        const moves = game.moves({ square: selectedSquare, verbose: true });
        const legal = moves.some((m) => m.to === sq);
        if (legal) {
          setPendingPromotion({ from: selectedSquare, to: sq });
          return;
        }
      }

      const success = onMove(selectedSquare, sq);
      if (success) {
        setSelectedSquare(null);
        setPossibleMoves([]);
        return;
      }
    }

    // Select piece if it belongs to current player turn
    const clickedPiece = game.get(sq);
    if (clickedPiece && clickedPiece.color === game.turn()) {
      setSelectedSquare(sq);
      const moves = game.moves({ square: sq, verbose: true });
      setPossibleMoves(moves.map((m) => m.to as Square));
    } else {
      setSelectedSquare(null);
      setPossibleMoves([]);
    }
  };

  const handlePromotionChoice = (type: string) => {
    if (pendingPromotion) {
      onMove(pendingPromotion.from, pendingPromotion.to, type);
      setPendingPromotion(null);
      setSelectedSquare(null);
      setPossibleMoves([]);
    }
  };

  return (
    <div className="relative w-full max-w-[560px] aspect-square select-none shadow-xl rounded-sm overflow-hidden border-4 border-[#312E2B] bg-white p-1 sm:p-2">
      {/* Chess Grid */}
      <div className="grid grid-cols-8 grid-rows-8 w-full h-full relative">
        {displayRanks.map((rank, rankIdx) =>
          displayFiles.map((file, fileIdx) => {
            const square = `${file}${rank}` as Square;
            const isLight = (files.indexOf(file) + ranks.indexOf(rank)) % 2 === 0;
            const piece = game.get(square);

            const isSelected = selectedSquare === square;
            const isPossibleMove = possibleMoves.includes(square);
            const isLastMove = lastMove?.from === square || lastMove?.to === square;
            const isCheck = checkSquare === square;
            const isHighlighted = highlightSquares.includes(square);
            const isSuggestedFrom = suggestedMove?.from === square;
            const isSuggestedTo = suggestedMove?.to === square;

            return (
              <div
                key={square}
                id={`square-${square}`}
                onClick={() => handleSquareClick(square)}
                className={`relative flex items-center justify-center cursor-pointer transition-colors duration-150 ${
                  isLight ? themeColors.light : themeColors.dark
                } ${isSelected ? themeColors.select : ''} ${
                  isLastMove ? themeColors.lastMove : ''
                } ${isCheck ? 'bg-red-500/80 animate-pulse' : ''} ${
                  isHighlighted ? 'ring-4 ring-yellow-400 ring-inset' : ''
                }`}
              >
                {/* Coordinates labels */}
                {fileIdx === 0 && (
                  <span
                    className={`absolute top-0.5 left-1 text-[10px] sm:text-xs font-semibold opacity-70 pointer-events-none`}
                  >
                    {rank}
                  </span>
                )}
                {rankIdx === 7 && (
                  <span
                    className={`absolute bottom-0.5 right-1 text-[10px] sm:text-xs font-semibold opacity-70 pointer-events-none`}
                  >
                    {file}
                  </span>
                )}

                {/* Suggested AI Move Highlight */}
                {(isSuggestedFrom || isSuggestedTo) && (
                  <div className="absolute inset-0 bg-blue-500/30 animate-pulse border-2 border-blue-600" />
                )}

                {/* Piece SVG */}
                {piece && (
                  <div className="w-full h-full p-0.5 sm:p-1 z-10 transition-transform hover:scale-105 active:scale-95">
                    <ChessPiece color={piece.color} type={piece.type} />
                  </div>
                )}

                {/* Possible move dot (if square is empty) or ring (if capture) */}
                {isPossibleMove && !piece && (
                  <div className="absolute w-3 h-3 sm:w-4 sm:h-4 bg-[#779556] opacity-80 rounded-full z-20 shadow-sm" />
                )}
                {isPossibleMove && piece && (
                  <div className="absolute inset-0 border-4 border-[#779556] rounded-full z-20 animate-ping" />
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Promotion Choice Modal Overlay */}
      {pendingPromotion && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs z-50 flex flex-col items-center justify-center p-4 rounded-sm">
          <div className="bg-white border border-[#DDD] p-6 rounded-md text-center shadow-2xl max-w-xs w-full text-[#121212]">
            <h3 className="text-base font-bold mb-1 uppercase tracking-wider text-[#312E2B]">Promote Pawn</h3>
            <p className="text-xs text-[#666] mb-4">Select promotion piece</p>
            <div className="grid grid-cols-4 gap-2">
              {[
                { type: 'q', name: 'Queen' },
                { type: 'r', name: 'Rook' },
                { type: 'b', name: 'Bishop' },
                { type: 'n', name: 'Knight' },
              ].map((p) => (
                <button
                  key={p.type}
                  id={`promote-${p.type}`}
                  onClick={() => handlePromotionChoice(p.type)}
                  className="flex flex-col items-center justify-center p-2 rounded-sm bg-[#F9F9F9] hover:bg-[#F0F0F0] border border-[#EAEAEA] hover:border-[#312E2B] transition"
                >
                  <div className="w-10 h-10">
                    <ChessPiece color={game.turn()} type={p.type as PieceSymbol} />
                  </div>
                  <span className="text-[10px] text-[#444] mt-1 font-medium">{p.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
