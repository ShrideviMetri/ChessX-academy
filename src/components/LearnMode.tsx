import React, { useState } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from './Chessboard';
import { LESSONS } from '../data/lessons';
import { LessonStep, BoardTheme } from '../types';
import { soundManager } from '../utils/audio';

interface LearnModeProps {
  boardTheme: BoardTheme;
}

export const LearnMode: React.FC<LearnModeProps> = ({ boardTheme }) => {
  const [activeLessonIndex, setActiveLessonIndex] = useState<number>(0);
  const currentLesson: LessonStep = LESSONS[activeLessonIndex];

  const [lessonGame, setLessonGame] = useState<Chess>(() => new Chess(currentLesson.setupFen));
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadLesson = (idx: number) => {
    setActiveLessonIndex(idx);
    const newLesson = LESSONS[idx];
    setLessonGame(new Chess(newLesson.setupFen));
    setIsCompleted(false);
    setFeedback(null);
  };

  const handleLessonMove = (from: string, to: string, promotion?: string): boolean => {
    const gameCopy = new Chess(lessonGame.fen());
    const move = gameCopy.move({ from, to, promotion: promotion || 'q' });

    if (!move) return false;

    setLessonGame(gameCopy);
    soundManager.playMove();

    // Check if move matches target move or solution
    if (currentLesson.targetMove) {
      if (from === currentLesson.targetMove.from && to === currentLesson.targetMove.to) {
        setIsCompleted(true);
        setFeedback('✨ Brilliant move! Lesson completed!');
        soundManager.playGameEnd();
      } else {
        setFeedback('Almost! Try moving to the suggested target square.');
      }
    } else {
      setIsCompleted(true);
      setFeedback('Great execution!');
      soundManager.playGameEnd();
    }

    return true;
  };

  const resetLesson = () => {
    setLessonGame(new Chess(currentLesson.setupFen));
    setIsCompleted(false);
    setFeedback(null);
  };

  return (
    <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start p-2 sm:p-4">
      {/* Sidebar: Lesson List */}
      <div className="lg:col-span-4 bg-white border border-[#EAEAEA] rounded-sm p-5 text-[#121212] shadow-sm space-y-4">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#888888]">Curriculum</h2>
          <h3 className="text-xl font-light text-[#121212] tracking-tight">Chess Lessons</h3>
        </div>
        <p className="text-xs text-[#666666] leading-relaxed">
          Master piece movements, special rules like castling, and key tactical themes.
        </p>

        <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
          {LESSONS.map((lesson, idx) => {
            const isActive = idx === activeLessonIndex;
            return (
              <button
                key={lesson.id}
                id={`lesson-item-${idx}`}
                onClick={() => loadLesson(idx)}
                className={`w-full text-left p-3 rounded-md border transition ${
                  isActive
                    ? 'bg-[#F2F2F2] border-[#312E2B] text-[#312E2B] font-bold'
                    : 'bg-[#FAFAFA] hover:bg-[#F5F5F5] border-[#EAEAEA] text-[#444444]'
                }`}
              >
                <div className="text-xs font-semibold">{lesson.title}</div>
                <div className="text-[10px] text-[#777777] truncate mt-0.5">{lesson.description}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Board & Lesson Detail */}
      <div className="lg:col-span-8 flex flex-col items-center gap-5 bg-white border border-[#EAEAEA] rounded-sm p-6 shadow-sm text-[#121212]">
        <div className="w-full text-left border-b border-[#F0F0F0] pb-4 flex justify-between items-center">
          <div>
            <h3 className="text-2xl font-light tracking-tight text-[#121212]">{currentLesson.title}</h3>
            <p className="text-xs text-[#666666] mt-0.5">{currentLesson.description}</p>
          </div>
          <button
            id="btn-reset-lesson"
            onClick={resetLesson}
            className="px-3 py-1.5 bg-white hover:bg-[#F5F5F5] border border-[#312E2B] text-xs font-bold uppercase tracking-wider text-[#312E2B] rounded-sm transition"
          >
            Reset Board
          </button>
        </div>

        {/* Board */}
        <Chessboard
          game={lessonGame}
          boardOrientation="w"
          onMove={handleLessonMove}
          isInteractive={!isCompleted}
          boardTheme={boardTheme}
        />

        {/* Lesson Instructions & Feedback */}
        <div className="w-full max-w-[560px] bg-[#F9F9F9] p-4 rounded-md border border-[#EAEAEA] space-y-3">
          <div className="text-[10px] font-bold uppercase tracking-widest text-[#888888]">Instructions:</div>
          <p className="text-xs text-[#312E2B] leading-relaxed">{currentLesson.instruction}</p>

          {feedback && (
            <div
              className={`p-3 rounded-md text-xs font-bold ${
                isCompleted
                  ? 'bg-emerald-50 border border-emerald-200 text-[#779556]'
                  : 'bg-amber-50 border border-amber-200 text-amber-900'
              }`}
            >
              {feedback}
            </div>
          )}

          {isCompleted && (
            <div className="pt-3 flex justify-between items-center border-t border-[#EAEAEA]">
              <span className="text-xs text-[#444444]">{currentLesson.explanation}</span>
              {activeLessonIndex < LESSONS.length - 1 && (
                <button
                  id="btn-next-lesson"
                  onClick={() => loadLesson(activeLessonIndex + 1)}
                  className="px-4 py-2 bg-[#312E2B] hover:bg-black text-white font-bold text-xs uppercase tracking-widest rounded-sm transition shadow-sm"
                >
                  Next Lesson →
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
