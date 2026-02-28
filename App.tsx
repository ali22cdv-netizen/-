import React, { useState, useEffect } from 'react';
import { Megaphone, Sparkles, Loader2, Wand2, History, Mic, Info, Globe, ChevronRight, ChevronLeft, Languages, Music, Share2, MapPin, FileText, Trash2, Upload } from 'lucide-react';
import { VOICES, TRANSLATIONS } from './constants';
import { HistoryItem, Voice, AppLanguage, SrtSegment } from './types';
import { enhanceTextWithGemini, generateSpeechWithGemini } from './services/geminiService';
import { parseSrt } from './utils/srtParser';
import { VoiceButton } from './components/VoiceButton';
import { AudioCard } from './components/AudioCard';

export default function App() {
  const [appLang, setAppLang] = useState<AppLanguage>('ar');
  const [text, setText] = useState('');
  const [dialect, setDialect] = useState('msa'); // msa, egypt, saudi
  
  // Update default voice selection to EHAP (Nat Geo)
  const [selectedVoice, setSelectedVoice] = useState<Voice>(VOICES.find(v => v.name === 'EHAP (Nat Geo)') || VOICES[0]); 
  const [isLoading, setIsLoading] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [srtSegments, setSrtSegments] = useState<SrtSegment[]>([]);
  const [isBatchGenerating, setIsBatchGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const t = TRANSLATIONS[appLang];
  const isRTL = appLang === 'ar';

  useEffect(() => {
    const placeholders = [
      "مرحباً بك في استوديو التعليق الصوتي. اكتب النص هنا لتحويله إلى صوت احترافي...",
      "Welcome to Voice Over Studio. Type your text here to convert it into professional audio..."
    ];
    
    if (!text || placeholders.includes(text)) {
        setText(appLang === 'ar' 
            ? placeholders[0]
            : placeholders[1]);
    }
  }, [appLang]);

  const toggleAppLanguage = () => {
    setAppLang(prev => prev === 'en' ? 'ar' : 'en');
  };

  const handleEnhanceText = async () => {
    if (!text.trim()) return;
    setIsEnhancing(true);
    setError(null);

    try {
      const enhancedText = await enhanceTextWithGemini(text, selectedVoice.style, appLang, dialect);
      if (enhancedText) {
        setText(enhancedText.slice(0, 8000));
      } else {
        throw new Error('Failed to process text.');
      }
    } catch (err: any) {
      console.error(err);
      setError(appLang === 'ar' ? 'فشل تحسين النص.' : 'Failed to optimize text.');
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const segments = parseSrt(content);
      setSrtSegments(segments);
      if (segments.length > 0) {
        setText(segments[0].text);
      }
    };
    reader.readAsText(file);
  };

  const handleGenerateSegment = async (segment: SrtSegment, isBatch = false) => {
    if (!isBatch) setIsLoading(true);
    setError(null);

    try {
      if (!segment.text.trim()) return;

      const audioBlob = await generateSpeechWithGemini(segment.text, selectedVoice.id);
      const audioUrl = URL.createObjectURL(audioBlob);
      
      const newEntry: HistoryItem = {
        id: Date.now() + Math.random(), // Ensure unique ID even in fast batch
        text: segment.text,
        audioUrl: audioUrl,
        blob: audioBlob,
        voice: selectedVoice.name,
        date: new Date().toLocaleTimeString(appLang === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' }),
        label: `${appLang === 'ar' ? 'فقرة' : 'Segment'} #${segment.id}`
      };

      setHistory(prev => [newEntry, ...prev]);
    } catch (err: any) {
      console.error("Segment Generate Error:", err);
      setError(appLang === 'ar' ? `فشل إنشاء الصوت للفقرة #${segment.id}` : `Failed to generate audio for segment #${segment.id}`);
    } finally {
      if (!isBatch) setIsLoading(false);
    }
  };

  const handleGenerateAll = async () => {
    if (srtSegments.length === 0) return;
    setIsBatchGenerating(true);
    setError(null);

    try {
      for (const segment of srtSegments) {
        await handleGenerateSegment(segment, true);
        // Small delay to avoid rate limits
        await new Promise(resolve => setTimeout(resolve, 300));
      }
    } catch (err: any) {
      console.error("Batch Generate Error:", err);
      setError(appLang === 'ar' ? 'فشل الإنتاج الجماعي.' : 'Failed batch generation.');
    } finally {
      setIsBatchGenerating(false);
    }
  };

  const handleGenerate = async () => {
    const trimmedText = text.trim();
    if (!trimmedText) return;
    setIsLoading(true);
    setError(null);

    try {
      const audioBlob = await generateSpeechWithGemini(trimmedText, selectedVoice.id);
      const audioUrl = URL.createObjectURL(audioBlob);
      
      const newEntry: HistoryItem = {
        id: Date.now(),
        text: text,
        audioUrl: audioUrl,
        blob: audioBlob,
        voice: selectedVoice.name,
        date: new Date().toLocaleTimeString(appLang === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' })
      };

      setHistory(prev => [newEntry, ...prev]);

    } catch (err: any) {
      console.error("Generate Error:", err);
      setError(appLang === 'ar' ? 'فشل إنشاء الصوت.' : 'Failed to generate audio.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = (id: number) => {
    setHistory(prev => {
        // Find the item to be deleted
        const itemToDelete = prev.find(item => item.id === id);
        // Revoke the object URL to free up memory
        if (itemToDelete && itemToDelete.audioUrl) {
            URL.revokeObjectURL(itemToDelete.audioUrl);
        }
        return prev.filter(item => item.id !== id);
    });
  };

  const explainerVoices = VOICES.filter(v => v.category === 'Explainer');
  const marketingVoices = VOICES.filter(v => v.category === 'Marketing');
  const narrativeVoices = VOICES.filter(v => v.category === 'Narration');

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className={`min-h-screen bg-[#020408] text-white selection:bg-blue-500/30 ${isRTL ? 'font-cairo' : 'font-sans'}`}>
      
      {/* Immersive Background */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
         <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[150px] rounded-full animate-pulse-slow"></div>
         <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/10 blur-[150px] rounded-full animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03]"></div>
      </div>

      {/* Ultra-Modern Header */}
      <header className="sticky top-0 z-50 backdrop-blur-2xl bg-black/40 border-b border-white/5">
        <div className="max-w-[1600px] mx-auto px-8 h-24 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="relative group">
                <div className="absolute inset-0 bg-blue-500 blur-2xl opacity-20 group-hover:opacity-40 transition-opacity duration-700"></div>
                <div className="relative bg-white/5 p-3.5 rounded-2xl text-white border border-white/10 backdrop-blur-md">
                    <Mic size={28} className="text-blue-400" />
                </div>
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tighter text-white leading-none flex items-center gap-3">
                {t.app_title} <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">{t.app_subtitle}</span>
              </h1>
              <p className="text-[11px] font-bold tracking-[0.3em] uppercase text-slate-500 mt-2">{t.created_by}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="hidden lg:flex items-center gap-8 text-xs font-bold text-slate-400 tracking-widest uppercase">
                <span className="hover:text-white cursor-pointer transition-colors">{t.online}</span>
            </div>
            <button 
                onClick={toggleAppLanguage}
                className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all text-xs font-bold text-slate-200"
            >
                <Languages size={16} />
                <span>{appLang === 'en' ? t.switch_to_arabic : t.switch_to_english}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-8 py-12 grid grid-cols-1 xl:grid-cols-12 gap-12 relative z-10">
        
        {/* Left Panel: Steps 1 & 2 */}
        <div className="xl:col-span-4 space-y-8 order-1">
           {/* Step 1: Voice Selection */}
           <div className="bg-white/[0.02] backdrop-blur-3xl rounded-[40px] p-10 border border-white/5 shadow-3xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl -translate-y-1/2 translate-x-1/2"></div>
              <div className="flex items-center justify-between mb-10">
                <h3 className="text-lg font-black text-white flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/20 text-white font-black">
                    01
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-blue-400 font-black uppercase tracking-widest mb-1">STEP ONE</span>
                    {t.select_voice_title}
                  </div>
                </h3>
              </div>
              
              <div className="space-y-10 max-h-[60vh] overflow-y-auto pr-4 custom-scrollbar">
                <VoiceCategory title={t.cat_natgeo} voices={narrativeVoices} selectedVoice={selectedVoice} onSelect={setSelectedVoice} isRTL={isRTL} />
                <VoiceCategory title={t.cat_explainer} voices={explainerVoices} selectedVoice={selectedVoice} onSelect={setSelectedVoice} isRTL={isRTL} />
                <VoiceCategory title={t.cat_marketing} voices={marketingVoices} selectedVoice={selectedVoice} onSelect={setSelectedVoice} isRTL={isRTL} />
              </div>
           </div>

           {/* Step 2: SRT / Script Segments */}
           <div className="bg-white/[0.02] backdrop-blur-3xl rounded-[40px] p-10 border border-white/5 shadow-3xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl -translate-y-1/2 translate-x-1/2"></div>
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-lg font-black text-white flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 text-white font-black">
                    02
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-indigo-400 font-black uppercase tracking-widest mb-1">STEP TWO</span>
                    {t.srt_segments}
                  </div>
                </h3>
              </div>
              
              {srtSegments.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex gap-3 mb-6">
                    <button 
                      onClick={handleGenerateAll}
                      disabled={isBatchGenerating || isLoading}
                      className="flex-1 flex items-center justify-center gap-3 py-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-black uppercase tracking-widest hover:bg-emerald-500/20 transition-all disabled:opacity-50"
                    >
                      {isBatchGenerating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                      {t.generate_all}
                    </button>
                    <button 
                      onClick={() => setSrtSegments([])}
                      className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <div className="max-h-[300px] overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                    {srtSegments.map((seg) => (
                      <button
                        key={seg.id}
                        onClick={() => setText(seg.text)}
                        className={`w-full text-right p-5 rounded-3xl transition-all border ${text === seg.text ? 'bg-blue-500/10 border-blue-500/30' : 'bg-white/5 border-transparent hover:border-white/10'}`}
                      >
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-[10px] text-slate-500 font-black">{seg.startTime}</span>
                          <span className="text-[10px] text-blue-400 font-black">#{seg.id}</span>
                        </div>
                        <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed" dir={isRTL ? 'rtl' : 'ltr'}>
                          {seg.text}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="py-12 text-center border-2 border-dashed border-white/5 rounded-[32px] bg-white/[0.01] group-hover:border-indigo-500/20 transition-colors">
                    <FileText size={32} className="mx-auto text-slate-800 mb-4 group-hover:text-indigo-500/40 transition-colors" />
                    <p className="text-xs text-slate-500 font-bold mb-6">{t.import_srt}</p>
                    <label className="inline-flex items-center gap-3 px-6 py-3 rounded-xl bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest cursor-pointer hover:bg-indigo-400 transition-all shadow-lg shadow-indigo-500/20">
                      <Upload size={14} />
                      {t.import_srt}
                      <input type="file" accept=".srt" className="hidden" onChange={handleFileUpload} />
                    </label>
                  </div>
                </div>
              )}
           </div>
        </div>

        {/* Center Panel: Steps 3 & 4 */}
        <div className="xl:col-span-8 space-y-12 order-2">
          
          <div className="relative group">
            {/* Glow Effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-[50px] blur opacity-10 group-hover:opacity-20 transition duration-1000"></div>
            
            <div className="relative bg-[#0B0F19] rounded-[48px] p-10 shadow-4xl border border-white/10">
              
              {/* Step 3 Header */}
              <div className="flex items-center gap-4 mb-10">
                <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white font-black">
                  03
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">STEP THREE</span>
                  <h3 className="text-lg font-black text-white">{appLang === 'ar' ? 'محرر النص الذكي' : 'Smart Script Editor'}</h3>
                </div>
              </div>

              {/* Editor Toolbar */}
              <div className="flex flex-wrap items-center justify-between mb-10 gap-6">
                <div className="flex items-center gap-4">
                  {appLang === 'ar' && (
                    <div className="flex items-center gap-2 bg-white/5 p-1.5 rounded-2xl border border-white/10">
                        <DialectButton active={dialect === 'msa'} onClick={() => setDialect('msa')} label={t.dialect_msa} />
                        <DialectButton active={dialect === 'egypt'} onClick={() => setDialect('egypt')} label={t.dialect_egypt} />
                        <DialectButton active={dialect === 'saudi'} onClick={() => setDialect('saudi')} label={t.dialect_saudi} />
                    </div>
                  )}
                </div>

                <button
                    onClick={handleEnhanceText}
                    disabled={isEnhancing || !text.trim()}
                    className="flex items-center gap-3 px-8 py-4 rounded-2xl bg-blue-500 text-white text-xs font-black uppercase tracking-widest hover:bg-blue-400 transition-all disabled:opacity-50 shadow-lg shadow-blue-500/20"
                >
                    {isEnhancing ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
                    {t.magic_writer}
                </button>
              </div>
              
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={8000}
                placeholder={t.placeholder}
                className="w-full h-[500px] bg-transparent text-2xl md:text-3xl font-medium leading-[1.6] resize-none focus:outline-none text-slate-100 placeholder-slate-800 custom-scrollbar"
                spellCheck={false}
                dir={isRTL ? 'rtl' : 'ltr'}
              />
              
              <div className="flex items-center justify-between mt-10 pt-10 border-t border-white/5">
                <div className="text-xs font-black text-slate-600 tracking-widest uppercase">
                  {text.length} / 8000 CHARS
                </div>
                
                <div className="flex items-center gap-6">
                  {error && (
                    <div className="text-red-400 text-[11px] font-black uppercase tracking-wider flex items-center gap-2">
                      <Info size={14} /> {error}
                    </div>
                  )}
                  
                  <button
                    onClick={handleGenerate}
                    disabled={isLoading || !text.trim()}
                    className={`relative group px-12 py-6 rounded-[32px] transition-all duration-500 ${isLoading || !text.trim() ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.02] active:scale-[0.98]'}`}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-[32px] shadow-2xl shadow-blue-500/40"></div>
                    <div className="relative flex items-center gap-4 font-black text-white uppercase tracking-[0.2em] text-sm">
                      {isLoading ? (
                        <Loader2 className="animate-spin" size={24} />
                      ) : (
                        <Megaphone size={24} />
                      )}
                      {isLoading ? t.processing : t.generate_btn}
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Step 4: Archive */}
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black text-white flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white font-black">
                  04
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">STEP FOUR</span>
                  {t.history_title}
                </div>
              </h2>
              {history.length > 0 && (
                <button onClick={() => setHistory([])} className="text-[11px] font-black text-slate-500 hover:text-red-400 uppercase tracking-widest transition-colors">
                  CLEAR ALL
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="bg-white/[0.01] border border-white/5 rounded-[40px] py-24 text-center">
                <Music size={48} className="mx-auto text-slate-800 mb-6" />
                <p className="text-slate-500 font-bold text-sm">{t.no_history}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {history.map((item) => (
                  <AudioCard key={item.id} item={item} onDelete={handleDelete} isRTL={isRTL} labels={{download: t.download, delete: t.delete}} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

const DialectButton = ({ active, onClick, label }: any) => (
    <button
        onClick={onClick}
        className={`px-6 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all ${
            active 
            ? 'bg-white text-black shadow-xl' 
            : 'text-slate-500 hover:text-white hover:bg-white/5'
        }`}
    >
        {label}
    </button>
);

const VoiceCategory = ({ title, voices, selectedVoice, onSelect, isRTL }: any) => (
    <div className="space-y-6">
        <span className="text-[11px] text-slate-600 font-black uppercase tracking-[0.3em] block px-2">{title}</span>
        <div className="grid grid-cols-1 gap-3">
            {voices.map((voice: any) => (
            <VoiceButton 
                key={voice.id + voice.name} 
                voice={voice} 
                selected={selectedVoice.name === voice.name} 
                onClick={() => onSelect(voice)}
                isRTL={isRTL}
            />
            ))}
        </div>
    </div>
);