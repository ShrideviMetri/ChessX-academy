import React from 'react';
import { CoachAdvice } from '../types';

interface AICoachPanelProps {
  advice: CoachAdvice | null;
  isLoading: boolean;
  onAskAdvice: (promptText?: string) => void;
  onApplySuggestedMove?: () => void;
}

export const AICoachPanel: React.FC<AICoachPanelProps> = ({
  advice,
  isLoading,
  onAskAdvice,
  onApplySuggestedMove,
}) => {
  return (
    <div className="bg-white border border-[#EAEAEA] rounded-sm p-6 text-[#121212] shadow-sm w-full max-w-md relative overflow-hidden">
      <div className="flex items-center justify-between mb-4 border-b border-[#F0F0F0] pb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-sm bg-[#F2F2F2] border border-[#DDD] flex items-center justify-center text-[#312E2B] font-bold text-sm">
            ♔
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-[#888888]">Grandmaster AI</h3>
            <p className="text-sm font-semibold text-[#121212]">Strategy & Move Analysis</p>
          </div>
        </div>

        <button
          id="btn-refresh-coach"
          onClick={() => onAskAdvice()}
          disabled={isLoading}
          className="p-1.5 bg-white hover:bg-[#F5F5F5] text-[#312E2B] rounded-sm text-xs font-bold border border-[#312E2B] transition"
          title="Refresh Analysis"
        >
          ↻
        </button>
      </div>

      {isLoading ? (
        <div className="py-8 flex flex-col items-center justify-center gap-3">
          <div className="w-6 h-6 border-2 border-[#312E2B] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-[#666666] animate-pulse font-medium">
            Evaluating pawn structure & tactical motifs...
          </p>
        </div>
      ) : advice ? (
        <div className="space-y-3">
          {/* Position Evaluation */}
          <div className="bg-[#F9F9F9] p-3 rounded-md border border-[#EEEEEE]">
            <span className="text-[10px] uppercase tracking-widest text-[#888888] font-bold block mb-1">
              Position Evaluation
            </span>
            <p className="text-xs text-[#312E2B] leading-relaxed">{advice.evaluation}</p>
          </div>

          {/* Suggested Best Move */}
          {advice.bestMoveSan && (
            <div className="bg-blue-50 p-4 rounded-md border border-blue-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-blue-600 font-bold block">
                  Recommended Move
                </span>
                <span className="text-base font-extrabold text-blue-900 font-mono">
                  {advice.bestMoveSan}
                </span>
              </div>
              {onApplySuggestedMove && advice.bestMoveFromTo && (
                <button
                  id="btn-apply-suggested-move"
                  onClick={onApplySuggestedMove}
                  className="px-3 py-1.5 bg-[#312E2B] hover:bg-black text-white font-bold text-xs uppercase tracking-wider rounded-sm shadow-sm transition"
                >
                  Play Move
                </button>
              )}
            </div>
          )}

          {/* Strategic Explanation */}
          <div className="bg-[#F9F9F9] p-3 rounded-md border border-[#EEEEEE]">
            <span className="text-[10px] uppercase tracking-widest text-[#779556] font-bold block mb-1">
              Coach Explanation
            </span>
            <p className="text-xs text-[#444444] leading-relaxed">{advice.explanation}</p>
          </div>

          {/* Tactical Tip */}
          {advice.tacticalNote && (
            <div className="bg-blue-50/80 border border-blue-100 p-3 rounded-md text-xs text-blue-900 flex items-start gap-2">
              <span className="text-blue-600 font-bold text-sm">💡</span>
              <span className="leading-relaxed">{advice.tacticalNote}</span>
            </div>
          )}
        </div>
      ) : (
        <div className="py-6 text-center space-y-4">
          <p className="text-xs text-[#666666] leading-relaxed">
            Need tactical guidance or a position breakdown? Ask the AI Coach for strategic insights.
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            <button
              id="coach-quick-hint"
              onClick={() => onAskAdvice('What is the best strategic move here?')}
              className="px-3 py-1.5 bg-white hover:bg-[#F5F5F5] text-xs text-[#312E2B] font-semibold border border-[#DDD] rounded-sm transition"
            >
              Get Best Move Hint
            </button>
            <button
              id="coach-quick-eval"
              onClick={() => onAskAdvice('Who has the positional advantage right now?')}
              className="px-3 py-1.5 bg-white hover:bg-[#F5F5F5] text-xs text-[#312E2B] font-semibold border border-[#DDD] rounded-sm transition"
            >
              Evaluate Position
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
