import { Puzzle } from '../types';

export const PUZZLES: Puzzle[] = [
  {
    id: 'puz-1',
    title: 'Back Rank Mate in 1',
    difficulty: 'easy',
    category: 'Checkmate',
    fen: '6kk/5ppp/8/8/8/8/5PPP/1R4K1 w - - 0 1',
    playerColor: 'w',
    solutionMoves: [{ from: 'b1', to: 'b8' }],
    hint: 'Move your Rook to the back rank where the Black King is trapped behind its own pawns.',
    explanation: 'Rook to b8 delivers Checkmate because the Black King cannot escape the back rank due to its own pawns blocking f7, g7, and h7!'
  },
  {
    id: 'puz-2',
    title: 'Queen & Bishop Battery Mate',
    difficulty: 'easy',
    category: 'Checkmate',
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 1',
    playerColor: 'w',
    solutionMoves: [{ from: 'h5', to: 'f7' }],
    hint: 'The weak f7 pawn is defended only by Black\'s King.',
    explanation: 'Scholar\'s Mate! Queen captures f7 with checkmate, protected by the Bishop on c4.'
  },
  {
    id: 'puz-3',
    title: 'Royal Knight Fork',
    difficulty: 'medium',
    category: 'Tactics',
    fen: '2r1k2r/pp3ppp/4p3/3pP3/1b1n1P2/3K4/PP1N2PP/R1B2B1R b k - 0 1',
    playerColor: 'b',
    solutionMoves: [{ from: 'd4', to: 'c2' }],
    hint: 'Look for a square where your Knight attacks both King and Rook.',
    explanation: 'Knight to c2 forks the White King and Rook on a1!'
  },
  {
    id: 'puz-4',
    title: 'Smothered Mate',
    difficulty: 'hard',
    category: 'Checkmate',
    fen: '6rk/5Npp/8/8/8/8/8/6K1 w - - 0 1',
    playerColor: 'w',
    solutionMoves: [{ from: 'f7', to: 'h6' }], // simplified demo puzzle
    hint: 'Checkmate with Knight against a trapped King.',
    explanation: 'The King is completely surrounded by its own pieces and cannot escape!'
  }
];
