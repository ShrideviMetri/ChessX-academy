import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from './components/Chessboard';
import { GameStatusPanel } from './components/GameStatusPanel';
import { AICoachPanel } from './components/AICoachPanel';
import { LearnMode } from './components/LearnMode';
import { PuzzlesMode } from './components/PuzzlesMode';
import { SettingsModal } from './components/SettingsModal';
import {
  GameMode,
  AIDifficulty,
  BoardTheme,
  PlayerColor,
  MoveHistoryItem,
  CapturedPieces,
  CoachAdvice,
} from './types';
import { getBestMove } from './utils/chessEngine';
import { soundManager } from './utils/audio';
import confetti from 'canvas-confetti';

export default function App() {
  // Navigation & Settings State
  const [activeTab, setActiveTab] = useState<'play' | 'learn' | 'puzzles'>('play');
  const [gameMode, setGameMode] = useState<GameMode>('vs-ai');
  const [aiDifficulty, setAiDifficulty] = useState<AIDifficulty>('intermediate');
  const [boardTheme, setBoardTheme] = useState<BoardTheme>('emerald');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [userColor, setUserColor] = useState<PlayerColor>('w');
  const [boardOrientation, setBoardOrientation] = useState<PlayerColor>('w');

  // Core Game State
  const [game, setGame] = useState<Chess>(() => new Chess());
  const [moveHistory, setMoveHistory] = useState<MoveHistoryItem[]>([]);
  const [capturedPieces, setCapturedPieces] = useState<CapturedPieces>({
    w: { p: 0, n: 0, b: 0, r: 0, q: 0 },
    b: { p: 0, n: 0, b: 0, r: 0, q: 0 },
  });
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);

  // Game End State
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [gameResult, setGameResult] = useState<string | null>(null);

  // Gemini AI Coach State
  const [coachAdvice, setCoachAdvice] = useState<CoachAdvice | null>(null);
  const [isCoachLoading, setIsCoachLoading] = useState<boolean>(false);

  // Audio Sync
  useEffect(() => {
    soundManager.setSoundEnabled(soundEnabled);
  }, [soundEnabled]);

  // Update captured pieces & status on move
  const updateCapturedPieces = (chessGame: Chess) => {
    const history = chessGame.history({ verbose: true });
    const newCaptured: CapturedPieces = {
      w: { p: 0, n: 0, b: 0, r: 0, q: 0 },
      b: { p: 0, n: 0, b: 0, r: 0, q: 0 },
    };

    history.forEach((m) => {
      if (m.captured) {
        const captorColor = m.color; // 'w' or 'b'
        newCaptured[captorColor][m.captured] = (newCaptured[captorColor][m.captured] || 0) + 1;
      }
    });

    setCapturedPieces(newCaptured);
  };

  // Rebuild structured move history log
  const updateMoveHistoryLog = (chessGame: Chess) => {
    const verboseHistory = chessGame.history({ verbose: true });
    const formatted: MoveHistoryItem[] = [];

    for (let i = 0; i < verboseHistory.length; i += 2) {
      const moveNum = Math.floor(i / 2) + 1;
      const wMove = verboseHistory[i];
      const bMove = verboseHistory[i + 1];

      formatted.push({
        moveNumber: moveNum,
        white: wMove
          ? { san: wMove.san, from: wMove.from, to: wMove.to, fen: wMove.after }
          : undefined,
        black: bMove
          ? { san: bMove.san, from: bMove.from, to: bMove.to, fen: bMove.after }
          : undefined,
      });
    }

    setMoveHistory(formatted);
  };

  // Check Game End status
  const checkGameOverState = useCallback((chessGame: Chess) => {
    if (chessGame.isCheckmate()) {
      setIsGameOver(true);
      const winner = chessGame.turn() === 'w' ? 'Black' : 'White';
      setGameResult(`Checkmate! ${winner} Wins 🎉`);
      soundManager.playGameEnd();
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    } else if (chessGame.isDraw()) {
      setIsGameOver(true);
      if (chessGame.isStalemate()) {
        setGameResult('Draw by Stalemate 🤝');
      } else if (chessGame.isThreefoldRepetition()) {
        setGameResult('Draw by Threefold Repetition 🤝');
      } else if (chessGame.isInsufficientMaterial()) {
        setGameResult('Draw by Insufficient Material 🤝');
      } else {
        setGameResult('Game Drawn 🤝');
      }
      soundManager.playGameEnd();
    } else if (chessGame.inCheck()) {
      soundManager.playCheck();
    }
  }, []);

  // Make Move function
  const makeMove = useCallback(
    (from: string, to: string, promotion: string = 'q'): boolean => {
      if (isGameOver || isAiThinking) return false;

      const gameCopy = new Chess(game.fen());
      try {
        const move = gameCopy.move({ from, to, promotion });
        if (!move) return false;

        // Play move or capture sound
        if (move.captured) {
          soundManager.playCapture();
        } else {
          soundManager.playMove();
        }

        setGame(gameCopy);
        setLastMove({ from, to });
        updateCapturedPieces(gameCopy);
        updateMoveHistoryLog(gameCopy);
        checkGameOverState(gameCopy);
        setCoachAdvice(null); // Reset stale coach advice

        return true;
      } catch {
        return false;
      }
    },
    [game, isGameOver, isAiThinking, checkGameOverState]
  );

  // Trigger AI Engine Move
  useEffect(() => {
    if (
      gameMode === 'vs-ai' &&
      !isGameOver &&
      game.turn() !== userColor &&
      !isAiThinking
    ) {
      setIsAiThinking(true);
      const timer = setTimeout(() => {
        const aiMove = getBestMove(game, aiDifficulty);
        if (aiMove) {
          makeMove(aiMove.from, aiMove.to, aiMove.promotion);
        }
        setIsAiThinking(false);
      }, 400); // realistic natural delay

      return () => clearTimeout(timer);
    }
  }, [game, gameMode, isGameOver, userColor, aiDifficulty, isAiThinking, makeMove]);

  // Request Gemini AI Coach Advice
  const fetchCoachAdvice = async (customQuestion?: string) => {
    setIsCoachLoading(true);
    try {
      const res = await fetch('/api/gemini/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fen: game.fen(),
          moveHistory: game.history(),
          question: customQuestion || 'What is the best tactical move and strategy here?',
        }),
      });

      const data = await res.json();
      if (data.success && data.advice) {
        setCoachAdvice(data.advice);
      } else {
        setCoachAdvice({
          evaluation: 'Position is active.',
          explanation: data.error || 'Control open files and protect key central squares.',
          tacticalNote: 'Keep your king safe and develop piece harmony!',
        });
      }
    } catch {
      setCoachAdvice({
        evaluation: 'Position balanced.',
        explanation: 'Focus on developing knights before bishops and controlling e4/d4 squares.',
        tacticalNote: 'Look for pawn weaknesses in enemy camp!',
      });
    } finally {
      setIsCoachLoading(false);
    }
  };

  // Reset Match
  const resetGame = () => {
    const newGame = new Chess();
    setGame(newGame);
    setMoveHistory([]);
    setCapturedPieces({
      w: { p: 0, n: 0, b: 0, r: 0, q: 0 },
      b: { p: 0, n: 0, b: 0, r: 0, q: 0 },
    });
    setLastMove(null);
    setIsGameOver(false);
    setGameResult(null);
    setCoachAdvice(null);
  };

  // Undo Last Turn (Undo 2 moves if VS AI, 1 move if VS Human)
  const handleUndo = () => {
    if (moveHistory.length === 0 || isGameOver) return;

    const gameCopy = new Chess(game.fen());
    gameCopy.undo();

    // If vs AI, undo AI move as well
    if (gameMode === 'vs-ai' && gameCopy.turn() !== userColor) {
      gameCopy.undo();
    }

    setGame(gameCopy);
    updateCapturedPieces(gameCopy);
    updateMoveHistoryLog(gameCopy);
    setLastMove(null);
    setIsGameOver(false);
    setGameResult(null);
    setCoachAdvice(null);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#121212] flex flex-col items-center justify-between font-sans selection:bg-[#312E2B] selection:text-white">
      {/* Top Header Navbar */}
      <header className="w-full bg-white border-b border-[#EAEAEA] sticky top-0 z-40 px-4 sm:px-8 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          {/* Logo Title */}
          <div>
            <h1 className="text-xs font-bold uppercase tracking-[0.2em] text-[#888888] mb-0.5 flex items-center gap-2">
              Grandmaster AI
              <span className="px-2 py-0.5 bg-[#F2F2F2] border border-[#DDD] text-[9px] font-bold rounded-full text-[#312E2B]">
                AI COACH
              </span>
            </h1>
            <h2 className="text-2xl sm:text-3xl font-light tracking-tight text-[#121212]">
              Simple Chess Game
            </h2>
          </div>

          {/* Tab Navigation Controls */}
          <nav className="flex items-center gap-1 bg-[#F2F2F2] p-1 rounded-sm border border-[#EAEAEA]">
            <button
              id="tab-play"
              onClick={() => setActiveTab('play')}
              className={`px-4 py-1.5 rounded-sm text-xs font-bold uppercase tracking-wider transition ${
                activeTab === 'play'
                  ? 'bg-white text-[#312E2B] shadow-xs border border-[#EAEAEA]'
                  : 'text-[#666666] hover:text-[#121212]'
              }`}
            >
              Play
            </button>
            <button
              id="tab-learn"
              onClick={() => setActiveTab('learn')}
              className={`px-4 py-1.5 rounded-sm text-xs font-bold uppercase tracking-wider transition ${
                activeTab === 'learn'
                  ? 'bg-white text-[#312E2B] shadow-xs border border-[#EAEAEA]'
                  : 'text-[#666666] hover:text-[#121212]'
              }`}
            >
              Learn
            </button>
            <button
              id="tab-puzzles"
              onClick={() => setActiveTab('puzzles')}
              className={`px-4 py-1.5 rounded-sm text-xs font-bold uppercase tracking-wider transition ${
                activeTab === 'puzzles'
                  ? 'bg-white text-[#312E2B] shadow-xs border border-[#EAEAEA]'
                  : 'text-[#666666] hover:text-[#121212]'
              }`}
            >
              Puzzles
            </button>
          </nav>

          {/* Settings Button */}
          <button
            id="btn-open-settings"
            onClick={() => setIsSettingsOpen(true)}
            className="px-3 py-2 bg-white hover:bg-[#F5F5F5] text-[#312E2B] rounded-sm border border-[#312E2B] text-xs font-bold uppercase tracking-wider transition flex items-center gap-1.5"
            title="Settings"
          >
            <span>⚙️</span>
            <span className="hidden sm:inline">Settings</span>
          </button>
        </div>
      </header>

      {/* Main App Content View Area */}
      <main className="w-full max-w-7xl mx-auto flex-1 p-3 sm:p-6 flex flex-col items-center">
        {activeTab === 'play' && (
          <div className="w-full flex flex-col gap-6">
            {/* Play Toolbar Bar */}
            <div className="w-full bg-white border border-[#EAEAEA] rounded-sm p-4 flex flex-wrap items-center justify-between gap-4 shadow-sm">
              {/* Opponent Selector */}
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-[#888888] uppercase tracking-widest">Mode:</span>
                <div className="flex bg-[#F2F2F2] p-1 rounded-sm border border-[#EAEAEA] text-xs">
                  <button
                    id="mode-vs-ai"
                    onClick={() => {
                      setGameMode('vs-ai');
                      resetGame();
                    }}
                    className={`px-3 py-1 rounded-sm font-semibold transition ${
                      gameMode === 'vs-ai' ? 'bg-[#312E2B] text-white shadow-xs' : 'text-[#666666] hover:text-[#121212]'
                    }`}
                  >
                    VS AI Engine
                  </button>
                  <button
                    id="mode-vs-human"
                    onClick={() => {
                      setGameMode('vs-human');
                      resetGame();
                    }}
                    className={`px-3 py-1 rounded-sm font-semibold transition ${
                      gameMode === 'vs-human' ? 'bg-[#312E2B] text-white shadow-xs' : 'text-[#666666] hover:text-[#121212]'
                    }`}
                  >
                    Pass & Play
                  </button>
                </div>
              </div>

              {/* AI Difficulty Selector (When VS AI) */}
              {gameMode === 'vs-ai' && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-[#888888] uppercase tracking-widest">Level:</span>
                  <select
                    id="select-ai-difficulty"
                    value={aiDifficulty}
                    onChange={(e) => setAiDifficulty(e.target.value as AIDifficulty)}
                    className="bg-white border border-[#312E2B] text-[#312E2B] font-bold text-xs rounded-sm px-3 py-1.5 focus:outline-none cursor-pointer"
                  >
                    <option value="beginner">Beginner (~800 ELO)</option>
                    <option value="novice">Novice (~1200 ELO)</option>
                    <option value="intermediate">Intermediate (~1600 ELO)</option>
                    <option value="advanced">Advanced (~2000 ELO)</option>
                    <option value="master">Master (~2400 ELO)</option>
                  </select>
                </div>
              )}

              {/* New Game Reset Button */}
              <button
                id="btn-reset-match"
                onClick={resetGame}
                className="px-4 py-2 bg-[#312E2B] hover:bg-black text-white font-bold text-xs uppercase tracking-widest rounded-sm transition shadow-sm ml-auto"
              >
                + New Match
              </button>
            </div>

            {/* Chessboard & Side Status Panel Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Chess Board Area */}
              <div className="lg:col-span-7 flex flex-col items-center gap-3">
                <Chessboard
                  game={game}
                  boardOrientation={boardOrientation}
                  onMove={makeMove}
                  isInteractive={!isGameOver && !isAiThinking}
                  boardTheme={boardTheme}
                  lastMove={lastMove}
                />

                {isAiThinking && (
                  <div className="flex items-center gap-2 bg-[#F2F2F2] border border-[#DDD] px-4 py-1.5 rounded-full text-xs text-[#312E2B] font-medium animate-pulse">
                    <div className="w-2 h-2 rounded-full bg-[#779556] animate-ping" />
                    AI Engine evaluating position...
                  </div>
                )}
              </div>

              {/* Status and Gemini Coach Side Column */}
              <div className="lg:col-span-5 flex flex-col gap-5 items-center lg:items-stretch">
                <GameStatusPanel
                  turn={game.turn()}
                  isCheck={game.inCheck()}
                  isGameOver={isGameOver}
                  gameResult={gameResult}
                  moveHistory={moveHistory}
                  capturedPieces={capturedPieces}
                  onNewGame={resetGame}
                  onUndo={handleUndo}
                  onFlipBoard={() => setBoardOrientation((prev) => (prev === 'w' ? 'b' : 'w'))}
                  onAskCoach={() => fetchCoachAdvice()}
                  isCoachLoading={isCoachLoading}
                />

                <AICoachPanel
                  advice={coachAdvice}
                  isLoading={isCoachLoading}
                  onAskAdvice={(question) => fetchCoachAdvice(question)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Learn Mode View */}
        {activeTab === 'learn' && <LearnMode boardTheme={boardTheme} />}

        {/* Puzzles Mode View */}
        {activeTab === 'puzzles' && <PuzzlesMode boardTheme={boardTheme} />}
      </main>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        boardTheme={boardTheme}
        onSelectTheme={setBoardTheme}
        aiDifficulty={aiDifficulty}
        onSelectDifficulty={setAiDifficulty}
        soundEnabled={soundEnabled}
        onToggleSound={setSoundEnabled}
      />

      {/* Footer */}
      <footer className="w-full bg-white border-t border-[#EAEAEA] py-4 text-center text-xs text-[#888888]">
        Simple Chess Game & AI Coach • Clean Minimalism Edition
      </footer>
    </div>
  );
}
