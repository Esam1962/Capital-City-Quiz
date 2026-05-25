
import React from 'react';

interface ScoreboardProps {
  score: number;
  wrong: number;
  seen: number;
  total: number;
  level: number;
  t: any;
  isDayMode: boolean;
}

const Scoreboard: React.FC<ScoreboardProps> = ({ score, wrong, seen, total, level, t, isDayMode }) => {
  const bgClass = isDayMode ? 'bg-white/70 border-white/40 shadow-lg' : 'bg-white/[0.005] border-white/5';
  const labelColorClass = isDayMode ? 'text-slate-500' : 'text-slate-500';
  const mainTextColorClass = isDayMode ? 'text-slate-900' : 'text-white';
  const dividerClass = isDayMode ? 'bg-slate-300/30' : 'bg-white/5';

  return (
    <div className={`${bgClass} border rounded-xl md:rounded-2xl p-2 md:p-3 flex flex-wrap justify-around items-center text-center gap-1 md:gap-4 transition-all backdrop-blur-2xl shadow-sm relative z-30`}>
      <div className="flex flex-col items-center min-w-[50px] md:min-w-[80px]">
        <span className={`text-[9px] md:text-xs font-black ${labelColorClass} uppercase tracking-widest mb-0`}>{t.correctLabel}</span>
        <span className={`text-xl md:text-3xl font-black ${isDayMode ? 'text-green-700' : 'text-green-400 drop-shadow-[0_0_10px_rgba(74,222,128,0.3)]'}`}>{score}</span>
      </div>
      <div className={`hidden sm:block w-px h-6 ${dividerClass}`}></div>
      <div className="flex flex-col items-center min-w-[50px] md:min-w-[80px]">
        <span className={`text-[9px] md:text-xs font-black ${labelColorClass} uppercase tracking-widest mb-0`}>{t.incorrectLabel}</span>
        <span className={`text-xl md:text-3xl font-black ${isDayMode ? 'text-red-700' : 'text-red-400 drop-shadow-[0_0_10px_rgba(248,113,113,0.3)]'}`}>{wrong}</span>
      </div>
      <div className={`hidden sm:block w-px h-6 ${dividerClass}`}></div>
      <div className="flex flex-col items-center min-w-[50px] md:min-w-[80px]">
        <span className={`text-[9px] md:text-xs font-black ${labelColorClass} uppercase tracking-widest mb-0`}>{t.level}</span>
        <span className={`text-xl md:text-3xl font-black ${isDayMode ? 'text-sky-700' : 'text-sky-400 drop-shadow-[0_0_10px_rgba(56,189,248,0.3)]'}`}>{level}</span>
      </div>
      <div className={`hidden sm:block w-px h-6 ${dividerClass}`}></div>
      <div className="flex flex-col items-center min-w-[50px] md:min-w-[80px]">
        <span className={`text-[9px] md:text-xs font-black ${labelColorClass} uppercase tracking-widest mb-0`}>{t.progress}</span>
        <span className={`text-xl md:text-3xl font-black ${mainTextColorClass}`}>{seen}/{total}</span>
      </div>
    </div>
  );
};

export default Scoreboard;
