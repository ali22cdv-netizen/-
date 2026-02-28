import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, Download, Trash2, Share2 } from 'lucide-react';
import { HistoryItem } from '../types';

interface AudioCardProps {
  item: HistoryItem;
  onDelete: (id: number) => void;
  isRTL: boolean;
  labels: { download: string, delete: string };
}

export const AudioCard: React.FC<AudioCardProps> = ({ item, onDelete, isRTL, labels }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => setIsPlaying(false);

    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
    };
  }, []);

  const handleDownload = () => {
    // Determine extension based on blob type.
    // If it's audio/mpeg, it's MP3. If audio/wav, it's WAV.
    const isMp3 = item.blob?.type === 'audio/mpeg' || item.blob?.type === 'audio/mp3';
    const extension = isMp3 ? 'mp3' : 'wav';
    const fileName = item.label ? `${item.label}.${extension}` : `ehap-voice-${item.id}.${extension}`;
    
    const a = document.createElement('a');
    a.href = item.audioUrl;
    a.download = fileName;
    a.target = "_blank"; // Helper for some mobile browsers
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleShare = async () => {
    if (navigator.share && item.blob) {
      try {
        const isMp3 = item.blob?.type === 'audio/mpeg' || item.blob?.type === 'audio/mp3';
        const extension = isMp3 ? 'mp3' : 'wav';
        const file = new File([item.blob], `ehap-voice-${item.id}.${extension}`, { type: item.blob.type });
        await navigator.share({
          files: [file],
          title: 'EHAP Voice Studio Audio',
        });
      } catch (err) {
        console.log('Sharing cancelled');
      }
    }
  };

  return (
    <div className="bg-white/5 border border-white/5 rounded-2xl p-4 hover:border-blue-500/30 hover:bg-white/10 transition-all group">
      <div className="flex justify-between items-start mb-3">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 bg-blue-500/10 px-2 py-1 rounded border border-blue-500/20 w-fit">
            {item.voice}
          </span>
          {item.label && (
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 w-fit">
              {item.label}
            </span>
          )}
        </div>
        <span className="text-[10px] text-slate-500 font-bold font-mono">{item.date}</span>
      </div>
      
      <p className={`text-xs text-slate-400 mb-4 line-clamp-2 leading-relaxed font-medium ${isRTL ? 'border-r-2 pr-3 border-white/10' : 'border-l-2 pl-3 border-white/10'}`}>
        "{item.text}"
      </p>

      <audio ref={audioRef} src={item.audioUrl} className="hidden" />

      <div className="flex items-center justify-between mt-auto pt-3 border-t border-white/5">
        <button 
          onClick={togglePlay}
          className="w-8 h-8 rounded-lg bg-white text-black flex items-center justify-center transition-all hover:scale-105 active:scale-95 hover:bg-blue-400"
        >
          {isPlaying ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" className={isRTL ? "mr-0.5" : "ml-0.5"} />}
        </button>

        <div className="flex gap-2">
           {/* Share Button (Mobile mostly) */}
           {typeof navigator.share !== 'undefined' && (
             <button 
              onClick={handleShare}
              className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
              title="Share"
            >
              <Share2 size={16} />
            </button>
           )}

          {/* Direct Download Button */}
          <button 
            onClick={handleDownload}
            className="p-2 text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors"
            title={labels.download}
          >
            <Download size={16} />
          </button>
          
          <button 
            onClick={() => onDelete(item.id)}
            className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
            title={labels.delete}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};