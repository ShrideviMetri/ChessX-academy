export type GameMode = 'vs-ai' | 'vs-human' | 'learn' | 'puzzles';

export type AIDifficulty = 'beginner' | 'novice' | 'intermediate' | 'advanced' | 'master';

export type PieceTheme = 'standard' | 'classic' | 'modern';

export type BoardTheme = 'wood' | 'emerald' | 'slate' | 'ocean' | 'midnight';

export type PlayerColor = 'w' | 'b';

export interface MoveHistoryItem {
  moveNumber: number;
  white?: {
    san: string;
    from: string;
    to: string;
    fen: string;
  };
  black?: {
    san: string;
    from: string;
    to: string;
    fen: string;
  };
}

export interface CapturedPieces {
  w: { [piece: string]: number };
  b: { [piece: string]: number };
}

export interface LessonStep {
  id: string;
  title: string;
  category: 'basics' | 'pieces' | 'rules' | 'tactics' | 'openings';
  description: string;
  setupFen: string;
  instruction: string;
  targetMove?: { from: string; to: string };
  solutionSan?: string[];
  explanation: string;
}

export interface Puzzle {
  id: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  fen: string;
  playerColor: PlayerColor;
  solutionMoves: { from: string; to: string }[];
  hint: string;
  explanation: string;
}

export interface CoachAdvice {
  evaluation: string;
  bestMoveSan?: string;
  bestMoveFromTo?: { from: string; to: string };
  explanation: string;
  tacticalNote?: string;
}
