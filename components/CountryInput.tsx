
import React from 'react';
import { motion } from 'framer-motion';
import { Play, ArrowRight, Loader2 } from 'lucide-react';
import type { GameState } from '../App';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface GameControlsProps {
  onStart: () => void;
  gameState: GameState;
  t: any;
  isDayMode: boolean;
}

const GameControls: React.FC<GameControlsProps> = ({ onStart, gameState, t, isDayMode }) => {
  const isButtonVisible = gameState === 'idle' || gameState === 'result' || gameState === 'loading';
  const isLoading = gameState === 'loading';

  if (!isButtonVisible) {
    return null;
  }

  const getButtonText = () => {
    if (isLoading) return t.starting;
    if (gameState === 'result') return t.next;
    return t.start;
  };
  
  const Icon = isLoading ? Loader2 : (gameState === 'result' ? ArrowRight : Play);

  return (
    <div className="flex justify-center w-full relative z-50">
      <motion.button
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        type="button"
        onClick={onStart}
        disabled={isLoading}
        className={cn(
          "relative group overflow-hidden font-black py-5 px-12 rounded-2xl transition-all duration-300 flex items-center justify-center gap-3 text-xl md:text-2xl shadow-[0_20px_50px_rgba(8,_112,_184,_0.7)] disabled:opacity-50 disabled:cursor-not-allowed border-t border-white/20",
          isDayMode 
            ? 'bg-gradient-to-br from-sky-500 to-blue-700 text-white' 
            : 'bg-gradient-to-br from-sky-400 to-blue-600 text-white'
        )}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:animate-[shine_1.5s_infinite] pointer-events-none" />
        
        <Icon className={cn("w-7 h-7", isLoading ? "animate-spin" : "group-hover:rotate-12 transition-transform")} />
        <span className="tracking-tight drop-shadow-md">{getButtonText()}</span>
        
        {/* Outer Glow */}
        <div className="absolute -inset-1 bg-gradient-to-r from-sky-400 to-blue-500 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200" />
      </motion.button>
    </div>
  );
};

export default GameControls;
