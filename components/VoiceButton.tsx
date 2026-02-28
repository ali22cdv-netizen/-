
import React from 'react';
import { Voice } from '../types';
import { Check } from 'lucide-react';

interface VoiceButtonProps {
  voice: Voice;
  selected: boolean;
  onClick: () => void;
  isRTL: boolean;
}

export const VoiceButton: React.FC<VoiceButtonProps> = ({ voice, selected, onClick, isRTL }) => {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 p-3 rounded-xl border transition-all duration-200 w-full group
        ${selected
          ? 'bg-blue-600/10 border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.15)]'
          : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10'
      }
      ${isRTL ? 'text-right flex-row-reverse' : 'text-left flex-row'}
      `}
    >
      <div className={`
        w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-[10px] font-black transition-all duration-300
        ${selected 
          ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/40' 
          : 'bg-[#1F2937] text-slate-500 group-hover:text-slate-300'
        }
      `}>
        {voice.gender === 'Male' ? 'M' : 'F'}
      </div>
      
      <div className={`min-w-0 flex-1 flex flex-col ${isRTL ? 'items-end' : 'items-start'}`}>
        <div className={`font-bold truncate text-sm ${selected ? 'text-blue-400' : 'text-slate-300'}`}>
          {isRTL ? voice.name_ar : voice.name}
        </div>
        <div className="text-[10px] truncate font-medium text-slate-500">
          {isRTL ? voice.style_ar : voice.style}
        </div>
      </div>

      {selected && (
         <Check size={14} className="text-blue-500" />
      )}
    </button>
  );
};
