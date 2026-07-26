import React from 'react';
import { BoardTheme, AIDifficulty } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  boardTheme: BoardTheme;
  onSelectTheme: (theme: BoardTheme) => void;
  aiDifficulty: AIDifficulty;
  onSelectDifficulty: (diff: AIDifficulty) => void;
  soundEnabled: boolean;
  onToggleSound: (enabled: boolean) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  boardTheme,
  onSelectTheme,
  aiDifficulty,
  onSelectDifficulty,
  soundEnabled,
  onToggleSound,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white border border-[#EAEAEA] rounded-sm max-w-md w-full p-6 shadow-2xl text-[#121212] relative space-y-6">
        <div className="flex justify-between items-center border-b border-[#F0F0F0] pb-3">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#888888]">Preferences</h2>
            <h3 className="text-xl font-light text-[#121212] tracking-tight">Game Settings</h3>
          </div>
          <button
            id="btn-close-settings"
            onClick={onClose}
            className="text-[#888888] hover:text-[#121212] p-1 text-lg font-bold"
          >
            ✕
          </button>
        </div>

        {/* Board Theme Selection */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase tracking-widest text-[#888888] block">
            Board Visual Theme
          </label>
          <div className="grid grid-cols-5 gap-2">
            {[
              { id: 'emerald', label: 'Classic', color: 'bg-[#779556]' },
              { id: 'wood', label: 'Wood', color: 'bg-amber-700' },
              { id: 'slate', label: 'Slate', color: 'bg-slate-500' },
              { id: 'ocean', label: 'Ocean', color: 'bg-sky-600' },
              { id: 'midnight', label: 'Dark', color: 'bg-slate-800' },
            ].map((t) => (
              <button
                key={t.id}
                id={`theme-opt-${t.id}`}
                onClick={() => onSelectTheme(t.id as BoardTheme)}
                className={`flex flex-col items-center gap-1.5 p-2 rounded-sm border transition ${
                  boardTheme === t.id
                    ? 'border-[#312E2B] bg-[#F2F2F2] font-bold'
                    : 'border-[#EAEAEA] bg-[#FAFAFA] hover:bg-[#F5F5F5]'
                }`}
              >
                <div className={`w-5 h-5 rounded-full ${t.color} border border-black/10`} />
                <span className="text-[10px] text-[#312E2B]">{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Engine Difficulty */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase tracking-widest text-[#888888] block">
            AI Engine Level
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'beginner', label: 'Beginner', desc: '~800 ELO' },
              { id: 'novice', label: 'Novice', desc: '~1200 ELO' },
              { id: 'intermediate', label: 'Intermediate', desc: '~1600 ELO' },
              { id: 'advanced', label: 'Advanced', desc: '~2000 ELO' },
              { id: 'master', label: 'Master', desc: '~2400 ELO' },
            ].map((d) => (
              <button
                key={d.id}
                id={`diff-opt-${d.id}`}
                onClick={() => onSelectDifficulty(d.id as AIDifficulty)}
                className={`p-2.5 rounded-sm border text-left transition ${
                  aiDifficulty === d.id
                    ? 'border-[#312E2B] bg-[#F2F2F2]'
                    : 'border-[#EAEAEA] bg-[#FAFAFA] hover:bg-[#F5F5F5]'
                }`}
              >
                <div className="text-xs font-bold text-[#121212]">{d.label}</div>
                <div className="text-[10px] text-[#666666] mt-0.5">{d.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Audio Effects Toggle */}
        <div className="flex items-center justify-between p-3 bg-[#FAFAFA] rounded-sm border border-[#EAEAEA]">
          <div>
            <div className="text-xs font-bold text-[#312E2B]">Sound Effects</div>
            <div className="text-[10px] text-[#666666]">Piece clicks, captures and checks</div>
          </div>
          <button
            id="btn-toggle-sound"
            onClick={() => onToggleSound(!soundEnabled)}
            className={`w-12 h-6 rounded-full p-1 transition-colors ${
              soundEnabled ? 'bg-[#312E2B]' : 'bg-[#DDD]'
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-white transition-transform ${
                soundEnabled ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <button
          id="btn-save-settings"
          onClick={onClose}
          className="w-full py-3 bg-[#312E2B] hover:bg-black text-white font-bold text-xs uppercase tracking-widest rounded-sm transition shadow-sm"
        >
          Save & Close
        </button>
      </div>
    </div>
  );
};
