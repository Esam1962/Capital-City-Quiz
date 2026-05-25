
import React from 'react';
import { Language, languages } from '../services/i18n';
import type { GameState } from '../App';

const ShareIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12s-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
  </svg>
);

const MaximizeIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5v-4m0 4h-4m4 0l-5-5" />
  </svg>
);

const MinimizeIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 4v5m0 0H4m5 0L4 4m11 0v5m0 0h5m-5 0l5-5M9 20v-5m0 0H4m5 0l-5 5m11 0v-5m0 0h5m-5 0l5 5" />
  </svg>
);

const VolumeIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
  </svg>
);

const MuteIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
  </svg>
);

const Equalizer: React.FC<{ isDayMode: boolean }> = ({ isDayMode }) => (
  <div className="flex items-end gap-0.5 h-3 w-4">
    <div className={`w-0.5 ${isDayMode ? 'bg-sky-600' : 'bg-sky-400'} animate-[bounce_0.6s_infinite] h-full`}></div>
    <div className={`w-0.5 ${isDayMode ? 'bg-sky-600' : 'bg-sky-400'} animate-[bounce_0.8s_infinite] h-1/2`}></div>
    <div className={`w-0.5 ${isDayMode ? 'bg-sky-600' : 'bg-sky-400'} animate-[bounce_0.5s_infinite] h-3/4`}></div>
  </div>
);

interface HeaderProps {
  onShareClick: () => void;
  onFullscreenToggle: () => void;
  isFullscreen: boolean;
  t: any;
  currentLanguage: Language;
  onLanguageChange: (lang: Language) => void;
  gameState: GameState;
  isDayMode: boolean;
  isMuted: boolean;
  onMuteToggle: () => void;
  isActuallyPlaying: boolean;
}

const Header: React.FC<HeaderProps> = ({ onShareClick, onFullscreenToggle, isFullscreen, t, currentLanguage, onLanguageChange, gameState, isDayMode, isMuted, onMuteToggle, isActuallyPlaying }) => {
  const subTextColorClass = isDayMode ? 'text-slate-700' : 'text-slate-400';
  const buttonBgClass = isDayMode ? 'bg-white/70 border-white/50 shadow-md' : 'bg-slate-900/40 border-slate-700/50';

  return (
    <header className="text-center pt-1 relative z-50">
      <div className="absolute top-0 left-0 flex items-center gap-1">
         <select 
            value={currentLanguage}
            onChange={(e) => onLanguageChange(e.target.value as Language)}
            className={`${buttonBgClass} backdrop-blur-sm ${isDayMode ? 'text-slate-800' : 'text-slate-300'} text-[9px] rounded-md border p-0.5 focus:ring-1 focus:ring-sky-500 outline-none h-5 transition-colors`}
            disabled={gameState !== 'idle'}
            title={t.changeLanguage}
         >
            {languages.map(lang => (
                <option key={lang.code} value={lang.code}>{lang.name}</option>
            ))}
         </select>
         <button 
            onClick={onMuteToggle}
            className={`${buttonBgClass} backdrop-blur-sm ${isDayMode ? 'text-slate-800' : 'text-slate-300'} rounded-md border p-0.5 hover:text-sky-600 transition-colors focus:ring-1 focus:ring-sky-500 outline-none flex items-center justify-center h-5 w-5 relative`}
            title={isMuted ? t.unmute : t.mute}
         >
            {isMuted ? <MuteIcon className="w-2.5 h-2.5" /> : <VolumeIcon className="w-2.5 h-2.5" />}
         </button>
         {isActuallyPlaying && <Equalizer isDayMode={isDayMode} />}
         <button 
            onClick={onFullscreenToggle}
            className={`${buttonBgClass} backdrop-blur-sm ${isDayMode ? 'text-slate-800' : 'text-slate-300'} rounded-md border p-0.5 hover:text-sky-600 transition-colors focus:ring-1 focus:ring-sky-500 outline-none flex items-center justify-center h-5 w-5`}
            title={t.fullscreen}
         >
            {isFullscreen ? <MinimizeIcon className="w-2.5 h-2.5" /> : <MaximizeIcon className="w-2.5 h-2.5" />}
         </button>
         
         {gameState !== 'idle' && (
            <button 
              onClick={() => (window as any).handleExit?.()}
              className="ml-2 bg-rose-500/20 hover:bg-rose-500/40 text-rose-400 border border-rose-500/30 rounded-md px-2 py-0.5 text-[9px] font-black uppercase tracking-widest transition-all h-5 flex items-center justify-center"
              title={t.exit}
            >
              {t.exit}
            </button>
         )}
      </div>

      <div className="flex flex-col items-center gap-0.5">
        <div>
          <h1 className={`text-xl md:text-2xl font-bold ${isDayMode ? 'text-slate-900' : 'bg-clip-text text-transparent bg-gradient-to-r from-sky-400 to-cyan-300'} leading-tight transition-all`}>
            {t.title}
          </h1>
          <p className={`${subTextColorClass} text-[10px] md:text-xs font-medium transition-colors`}>
            {t.subtitle}
          </p>
        </div>
      </div>
      <button 
        onClick={onShareClick}
        className={`absolute top-1 right-0 ${isDayMode ? 'text-slate-700 hover:text-sky-600' : 'text-slate-400 hover:text-sky-400'} transition-colors p-0.5 rounded-full focus:outline-none focus:ring-1 focus:ring-sky-500`}
        aria-label="Share"
        title="Share"
      >
        <ShareIcon className="w-4 h-4 md:w-5 md:h-5" />
      </button>
    </header>
  );
};

export default Header;
