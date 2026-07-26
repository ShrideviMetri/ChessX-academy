import React from 'react';

interface PieceProps {
  color: 'w' | 'b';
  type: 'p' | 'r' | 'n' | 'b' | 'q' | 'k';
  className?: string;
}

export const ChessPiece: React.FC<PieceProps> = ({ color, type, className = "w-full h-full p-1" }) => {
  const isWhite = color === 'w';
  const fill = isWhite ? "#FFFFFF" : "#1F2937";
  const stroke = isWhite ? "#1E293B" : "#000000";
  const detailStroke = isWhite ? "#475569" : "#D1D5DB";

  switch (type) {
    case 'p': // Pawn
      return (
        <svg viewBox="0 0 45 45" className={className} xmlns="http://www.w3.org/2000/svg">
          <path
            d="M 22.5,9 A 4,4 0 1,1 22.5,17 A 4,4 0 1,1 22.5,9 Z M 22.5,18 C 19.5,18 18,21 18,24 C 18,27 20,29 20,31 L 25,31 C 25,29 27,27 27,24 C 27,21 25.5,18 22.5,18 Z M 15,35 L 30,35 L 30,32 L 15,32 Z M 13,38 L 32,38 L 32,36 L 13,36 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'r': // Rook
      return (
        <svg viewBox="0 0 45 45" className={className} xmlns="http://www.w3.org/2000/svg">
          <g fill={fill} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round">
            <path d="M 9,39 L 36,39 L 36,36 L 9,36 Z" />
            <path d="M 12,36 L 12,32 L 33,32 L 33,36 Z" />
            <path d="M 11,14 L 11,9 L 15,9 L 15,11 L 20,11 L 20,9 L 25,9 L 25,11 L 30,11 L 30,9 L 34,9 L 34,14 Z" />
            <path d="M 12,14 L 33,14 L 31,32 L 14,32 Z" />
          </g>
        </svg>
      );

    case 'n': // Knight
      return (
        <svg viewBox="0 0 45 45" className={className} xmlns="http://www.w3.org/2000/svg">
          <g fill={fill} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round">
            <path d="M 22,10 C 22,10 21,8 14,12 C 7,16 6,24 10,29 C 14,34 18,34 20,34 L 12,37 L 12,39 L 33,39 L 33,37 L 27,33 C 33,33 36,27 36,21 C 36,15 32,10 22,10 Z" />
            <path d="M 24,18 A 1.5,1.5 0 1,1 24,15 A 1.5,1.5 0 1,1 24,18 Z" fill={detailStroke} stroke="none" />
          </g>
        </svg>
      );

    case 'b': // Bishop
      return (
        <svg viewBox="0 0 45 45" className={className} xmlns="http://www.w3.org/2000/svg">
          <g fill={fill} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round">
            <circle cx="22.5" cy="8" r="2.5" />
            <path d="M 9,39 L 36,39 L 36,36 L 9,36 Z" />
            <path d="M 15,32 L 30,32 L 32,36 L 13,36 Z" />
            <path d="M 14,32 C 14,23 18,13 22.5,13 C 27,13 31,23 31,32 Z" />
            <path d="M 17.5,26 L 27.5,26 M 22.5,21 L 22.5,31" stroke={detailStroke} strokeWidth="1.5" />
          </g>
        </svg>
      );

    case 'q': // Queen
      return (
        <svg viewBox="0 0 45 45" className={className} xmlns="http://www.w3.org/2000/svg">
          <g fill={fill} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round">
            <circle cx="6" cy="12" r="2" />
            <circle cx="14" cy="9" r="2" />
            <circle cx="22.5" cy="8" r="2" />
            <circle cx="31" cy="9" r="2" />
            <circle cx="39" cy="12" r="2" />
            <path d="M 9,39 L 36,39 L 36,36 L 9,36 Z" />
            <path d="M 12,36 L 33,36 L 31,32 L 14,32 Z" />
            <path d="M 6,13.5 L 13,32 L 32,32 L 39,13.5 L 31.5,23 L 22.5,10.5 L 13.5,23 Z" />
          </g>
        </svg>
      );

    case 'k': // King
      return (
        <svg viewBox="0 0 45 45" className={className} xmlns="http://www.w3.org/2000/svg">
          <g fill={fill} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round">
            <path d="M 22.5,6 L 22.5,11 M 20,8.5 L 25,8.5" stroke={stroke} strokeWidth="1.8" />
            <path d="M 9,39 L 36,39 L 36,36 L 9,36 Z" />
            <path d="M 12,36 L 33,36 L 31,32 L 14,32 Z" />
            <path d="M 11.5,32 C 10,21 16,13 22.5,13 C 29,13 35,21 33.5,32 Z" />
            <path d="M 16,24 C 20,21 25,21 29,24" fill="none" stroke={detailStroke} strokeWidth="1.5" />
          </g>
        </svg>
      );

    default:
      return null;
  }
};
