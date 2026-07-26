import { LessonStep } from '../types';

export const LESSONS: LessonStep[] = [
  {
    id: 'board-setup',
    title: '1. The Board & Coordinates',
    category: 'basics',
    description: 'Chess is played on an 8x8 grid with 64 squares. Vertical columns are Files (a to h), horizontal rows are Ranks (1 to 8).',
    setupFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    instruction: 'White pieces start on Ranks 1 and 2. Black pieces start on Ranks 7 and 8. Notice the bottom-right corner square is always light!',
    explanation: 'Every square has a coordinate like e4 or c6. Click on e2 to see how pawns begin control of the center!'
  },
  {
    id: 'pawn-basics',
    title: '2. Pawn Movement & Promotion',
    category: 'pieces',
    description: 'Pawns move forward 1 square, or 2 squares on their first move. They capture diagonally forward 1 square.',
    setupFen: '8/8/8/4p3/3P4/8/8/8 w - - 0 1',
    instruction: 'Your White pawn is on d4. Capture Black\'s pawn on e5 by moving diagonally!',
    targetMove: { from: 'd4', to: 'e5' },
    solutionSan: ['dxe5'],
    explanation: 'Great job! Pawns move straight but capture diagonally. When a pawn reaches the opposite end of the board (8th rank for White), it promotes into a Queen, Rook, Bishop, or Knight!'
  },
  {
    id: 'knight-jump',
    title: '3. The Knight\'s L-Shape Jump',
    category: 'pieces',
    description: 'Knights move in an "L" shape (2 squares in one direction, 1 square perpendicular). Knights are the ONLY piece that can jump over other pieces!',
    setupFen: '8/8/8/3p4/8/4N3/8/8 w - - 0 1',
    instruction: 'Move your Knight from e3 to capture the Black pawn on d5 in an L-shape!',
    targetMove: { from: 'e3', to: 'd5' },
    solutionSan: ['Nxd5'],
    explanation: 'Excellent! Knights excel in crowded positions because no piece can block their leap.'
  },
  {
    id: 'bishop-diagonals',
    title: '4. The Bishop\'s Diagonals',
    category: 'pieces',
    description: 'Bishops move any distance diagonally. A Bishop that starts on a dark square stays on dark squares for the entire game!',
    setupFen: '8/2p5/8/8/3B4/8/8/8 w - - 0 1',
    instruction: 'Slide your Bishop from d4 along the diagonal to capture the pawn on c7!',
    targetMove: { from: 'd4', to: 'c7' },
    solutionSan: ['Bxc7'],
    explanation: 'Perfect diagonal capture! Bishops thrive on long open diagonals.'
  },
  {
    id: 'rook-straights',
    title: '5. The Rook\'s Open Lines',
    category: 'pieces',
    description: 'Rooks move horizontally or vertically any number of unblocked squares.',
    setupFen: '8/8/2p5/8/2R5/8/8/8 w - - 0 1',
    instruction: 'Move your Rook from c4 straight up to capture the pawn on c6!',
    targetMove: { from: 'c4', to: 'c6' },
    solutionSan: ['Rxc6'],
    explanation: 'Well done! Rooks are powerful end-game pieces that love open files and the 7th rank.'
  },
  {
    id: 'queen-power',
    title: '6. The Mighty Queen',
    category: 'pieces',
    description: 'The Queen combines the powers of a Rook and a Bishop! She moves in straight lines and diagonals.',
    setupFen: '8/8/5p2/8/2Q5/8/8/8 w - - 0 1',
    instruction: 'Use your Queen on c4 to capture the pawn on f7 diagonally!',
    targetMove: { from: 'c4', to: 'f7' },
    solutionSan: ['Qxf7'],
    explanation: 'Awesome move! The Queen is your most powerful piece worth 9 points.'
  },
  {
    id: 'king-castling',
    title: '7. King Safety & Castling',
    category: 'rules',
    description: 'Castling allows you to move your King 2 squares toward a Rook while the Rook hops over to the square the King crossed.',
    setupFen: 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1',
    instruction: 'Castle Kingside! Move your King from e1 to g1.',
    targetMove: { from: 'e1', to: 'g1' },
    solutionSan: ['O-O'],
    explanation: 'Castling gets your King into a safe corner while activating your Rook!'
  },
  {
    id: 'tactic-fork',
    title: '8. Tactical Vision: The Knight Fork',
    category: 'tactics',
    description: 'A Fork occurs when a single piece attacks two or more enemy pieces simultaneously!',
    setupFen: '4k3/8/4q3/8/5N2/8/8/4K3 w - - 0 1',
    instruction: 'Play Knight from f4 to e6 to fork the Black King and Queen!',
    targetMove: { from: 'f4', to: 'e6' },
    solutionSan: ['Ne6+'],
    explanation: 'Boom! The Knight attacks both King and Queen at the same time. Since the King is in check, Black MUST save the King, allowing you to win the Queen next move!'
  }
];
