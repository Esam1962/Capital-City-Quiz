
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Globe, Clock, AlertTriangle, CheckCircle2, XCircle, ArrowRight, RotateCcw, LogOut, Star } from 'lucide-react';
import type { QuizData, Country } from '../services/geminiService';
import type { GameState } from '../App';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface QuizAreaProps {
  gameState: GameState;
  error: string | null;
  country: Country | null;
  quizData: QuizData | null;
  selectedAnswer: string | null;
  onAnswerSelect: (city: string | null) => void;
  score: number;
  roundLimit: number;
  level: number;
  maxLevels: number;
  levelAttempts: number;
  levelUpThreshold: number;
  onStartNewGame: () => void;
  onRetryLevel: () => void;
  onStartNextLevel: () => void;
  onNextQuestion: () => void;
  onExit: () => void;
  t: any;
  isDayMode: boolean;
}

const LoadingSpinner: React.FC<{text: string, isDayMode: boolean, onCancel?: () => void}> = ({text, isDayMode, onCancel}) => (
    <div className="flex flex-col items-center justify-center text-center p-8">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className={cn(
            "w-12 h-12 border-4 border-dashed rounded-full",
            isDayMode ? 'border-sky-600' : 'border-sky-400'
          )}
        />
        <p className={cn(
          "mt-4 font-bold text-lg tracking-tight",
          isDayMode ? 'text-slate-800' : 'text-slate-300'
        )}>{text}</p>
        {onCancel && (
          <button 
            onClick={onCancel}
            className={cn(
              "mt-6 px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all border",
              isDayMode ? 'bg-white/40 hover:bg-rose-50 text-slate-700 border-white/50' : 'bg-slate-800/60 hover:bg-rose-500/20 text-slate-300 border-white/10'
            )}
          >
            Cancel
          </button>
        )}
    </div>
);

const QuizArea: React.FC<QuizAreaProps> = ({ gameState, error, country, quizData, selectedAnswer, onAnswerSelect, score, roundLimit, level, maxLevels, levelAttempts, levelUpThreshold, onStartNewGame, onRetryLevel, onStartNextLevel, onNextQuestion, onExit, t, isDayMode }) => {
  const [timeLeft, setTimeLeft] = useState(10);

  useEffect(() => {
    if (gameState === 'quiz') {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            onAnswerSelect(null);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => {
        clearInterval(timer);
        setTimeLeft(10);
      };
    }
  }, [gameState, onAnswerSelect]);

  const getButtonClass = (city: string) => {
    if (gameState !== 'result' || !quizData) {
        return isDayMode 
            ? 'bg-white/40 hover:bg-sky-600 text-slate-900 hover:text-white border-white/50 shadow-sm backdrop-blur-md' 
            : 'bg-slate-800/40 hover:bg-sky-500 border border-white/10 backdrop-blur-md text-white';
    }
    if (city === quizData.answer) return 'bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.4)] border-emerald-400';
    if (city === selectedAnswer) return 'bg-rose-500 text-white shadow-[0_0_20px_rgba(244,63,94,0.4)] border-rose-400'; 
    if (selectedAnswer === null && city === quizData.answer) return 'bg-emerald-500 text-white';
    return isDayMode ? 'bg-slate-200/40 text-slate-400 opacity-40' : 'bg-slate-900/40 opacity-30 grayscale';
  };
  
  const renderRoundOver = () => {
    const passed = score >= levelUpThreshold;
    const isGameOver = !passed && levelAttempts >= 3;

    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center p-4 md:p-8 w-full max-w-lg mx-auto"
      >
        {passed ? (
          level < maxLevels ? (
            <>
              <motion.div 
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className={cn(
                  "w-20 h-20 mx-auto mb-6 flex items-center justify-center rounded-full border-2 backdrop-blur-xl",
                  isDayMode ? 'bg-sky-600/10 border-sky-600' : 'bg-sky-500/20 border-sky-400'
                )}
              >
                <Star className={cn("w-10 h-10", isDayMode ? 'text-sky-600' : 'text-sky-400')} />
              </motion.div>
              <h2 className={cn("text-3xl md:text-4xl font-black mb-2", isDayMode ? 'text-sky-700' : 'text-sky-400')}>
                {t.levelComplete.replace('{level}', level)}
              </h2>
              <p className={cn("mb-6 text-lg", isDayMode ? 'text-slate-700' : 'text-slate-200')}>{t.greatJob}</p>
              <div className="text-6xl font-black mb-8 tabular-nums">
                {score}<span className="text-2xl opacity-50">/{roundLimit}</span>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={onStartNextLevel} 
                  className="flex-1 bg-gradient-to-br from-sky-500 to-blue-700 hover:from-sky-600 hover:to-blue-800 text-white font-black py-4 px-8 rounded-2xl transition-all shadow-[0_10px_30px_rgba(14,165,233,0.4)] flex items-center justify-center gap-2 active:scale-95"
                >
                  {t.nextLevel} <ArrowRight className="w-5 h-5" />
                </button>
                <button 
                  onClick={onExit} 
                  className={cn(
                    "flex-1 font-bold py-4 px-8 rounded-2xl transition-all backdrop-blur-md flex items-center justify-center gap-2 border active:scale-95", 
                    isDayMode ? 'bg-white/40 hover:bg-slate-100/60 text-slate-800 border-slate-200' : 'bg-slate-800/40 hover:bg-slate-700/60 text-white border-white/10'
                  )}
                >
                  <LogOut className="w-5 h-5" /> {t.exit}
                </button>
              </div>
            </>
          ) : (
            <>
              <motion.div 
                animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
                transition={{ duration: 0.5, delay: 0.5 }}
              >
                <Trophy className="w-24 h-24 mx-auto text-yellow-500 mb-6 drop-shadow-[0_0_30px_rgba(250,204,21,0.6)]" />
              </motion.div>
              <h2 className={cn("text-4xl md:text-5xl font-black mb-4", isDayMode ? 'text-amber-700' : 'text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-amber-500')}>
                {t.champion}
              </h2>
              <p className={cn("mb-8 text-xl", isDayMode ? 'text-slate-700' : 'text-slate-200')}>{t.championDesc}</p>
              <div className="text-7xl font-black mb-10 tabular-nums">
                {score}<span className="text-3xl opacity-50">/{roundLimit}</span>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={onStartNewGame} 
                  className="flex-1 bg-gradient-to-br from-amber-400 to-orange-600 hover:from-amber-500 hover:to-orange-700 text-white font-black py-4 px-8 rounded-2xl transition-all shadow-[0_10px_30px_rgba(245,158,11,0.4)] flex items-center justify-center gap-2 active:scale-95"
                >
                  <RotateCcw className="w-5 h-5" /> {t.playAgain}
                </button>
                <button 
                  onClick={onExit} 
                  className={cn(
                    "flex-1 font-bold py-4 px-8 rounded-2xl transition-all backdrop-blur-md flex items-center justify-center gap-2 border active:scale-95", 
                    isDayMode ? 'bg-white/40 hover:bg-slate-100/60 text-slate-800 border-slate-200' : 'bg-slate-800/40 hover:bg-slate-700/60 text-white border-white/10'
                  )}
                >
                  <LogOut className="w-5 h-5" /> {t.exit}
                </button>
              </div>
            </>
          )
        ) : (
          <>
            <div className="mb-6">
              {isGameOver ? (
                <AlertTriangle className="w-20 h-20 mx-auto text-rose-500 mb-4" />
              ) : (
                <div className="text-5xl mb-4">💔</div>
              )}
            </div>
            <h2 className={cn("text-3xl md:text-4xl font-black mb-2", isDayMode ? 'text-rose-700' : 'text-rose-400')}>
              {t.levelFailed.replace('{level}', level)}
            </h2>
            <p className={cn("mb-4 text-lg", isDayMode ? 'text-slate-700' : 'text-slate-200')}>
              {isGameOver ? t.failedMsgHard.replace('{level}', level) : t.failedMsg.replace('{threshold}', levelUpThreshold)}
            </p>
            <div className={cn("mb-8 py-2 px-6 rounded-full inline-flex items-center gap-2 border backdrop-blur-sm", isDayMode ? 'bg-rose-100/30 border-rose-200 text-rose-800' : 'bg-rose-500/20 border-rose-500/40 text-rose-200')}>
              <span className="text-sm font-black uppercase tracking-widest">
                {t.attempt.replace('{current}', levelAttempts).replace('{max}', 3)}
              </span>
            </div>
            <div className="text-6xl font-black mb-10 tabular-nums">
              {score}<span className="text-2xl opacity-50">/{roundLimit}</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={isGameOver ? onStartNewGame : onRetryLevel} 
                className={cn(
                  "flex-1 font-black py-4 px-8 rounded-2xl transition-all shadow-xl flex items-center justify-center gap-2 active:scale-95 text-white",
                  isGameOver 
                    ? 'bg-gradient-to-br from-rose-500 to-red-700 hover:from-rose-600 hover:to-red-800 shadow-[0_10px_30px_rgba(225,29,72,0.4)]' 
                    : 'bg-gradient-to-br from-sky-500 to-blue-700 hover:from-sky-600 hover:to-blue-800 shadow-[0_10px_30px_rgba(14,165,233,0.4)]'
                )}
              >
                {isGameOver ? <RotateCcw className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
                {isGameOver ? t.playAgain : t.retry}
              </button>
              <button 
                onClick={onExit} 
                className={cn(
                  "flex-1 font-bold py-4 px-8 rounded-2xl transition-all backdrop-blur-md flex items-center justify-center gap-2 border active:scale-95", 
                  isDayMode ? 'bg-white/40 hover:bg-slate-100/60 text-slate-800 border-slate-200' : 'bg-slate-800/40 hover:bg-slate-700/60 text-white border-white/10'
                )}
              >
                <LogOut className="w-5 h-5" /> {t.exit}
              </button>
            </div>
          </>
        )}
      </motion.div>
    );
  };

  const showTimerUI = ['quiz', 'result'].includes(gameState) && !error;
  const cardBgClass = 'bg-transparent';

  return (
    <div className={cn(
      "flex-1 rounded-3xl p-3 md:p-6 flex flex-col items-center justify-start transition-all duration-500 relative overflow-y-auto scrollbar-hide z-20 pointer-events-auto",
      cardBgClass
    )}>
      <AnimatePresence mode="wait">
        {showTimerUI && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center justify-between w-full mb-6 z-20"
          >
              <button onClick={onExit} className={cn(
                "px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-sm backdrop-blur-md border",
                isDayMode ? 'bg-white/40 hover:bg-rose-50 text-slate-700 border-white/50' : 'bg-slate-800/60 hover:bg-rose-500/20 text-slate-300 border-white/10'
              )}>
                  {t.menu}
              </button>
              
              <div className={cn(
                "flex items-center gap-3 px-6 py-2.5 rounded-2xl border-2 transition-all duration-300 tabular-nums",
                timeLeft <= 3 && gameState === 'quiz' 
                  ? 'bg-rose-600 border-rose-400 text-white animate-pulse scale-110 shadow-[0_0_20px_rgba(225,29,72,0.4)]' 
                  : (isDayMode ? 'bg-white/60 border-sky-600/20 text-sky-700 shadow-sm' : 'bg-slate-800/60 border-sky-500/30 text-sky-400')
              )}>
                  <Clock className={cn("w-5 h-5", timeLeft <= 3 && gameState === 'quiz' ? 'animate-spin' : '')} />
                  <span className="text-2xl font-black tracking-tighter">00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}</span>
              </div>
              
              <div className="w-12 h-2 hidden md:block"></div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="w-full flex flex-col items-center justify-center relative z-10 flex-1">
        <AnimatePresence mode="wait">
          {gameState === 'loading' && (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <LoadingSpinner text={t.fetching} isDayMode={isDayMode} onCancel={onExit} />
            </motion.div>
          )}
          
          {gameState === 'idle' && !error && (
            <motion.div key="idle" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="text-center">
              <p className={cn(
                "text-lg md:text-xl font-bold tracking-tight mb-8",
                isDayMode ? 'text-slate-600' : 'text-slate-300'
              )}>{t.clickToStart}</p>
              
              <button 
                onClick={onExit}
                className={cn(
                  "px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all border",
                  isDayMode ? 'bg-white/40 hover:bg-rose-50 text-slate-700 border-white/50' : 'bg-slate-800/60 hover:bg-rose-500/20 text-slate-300 border-white/10'
                )}
              >
                {t.exit}
              </button>
            </motion.div>
          )}

          {gameState === 'roundOver' && (
            <motion.div key="roundOver" className="w-full">
              {renderRoundOver()}
            </motion.div>
          )}

          {error && (
            <motion.div key="error" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center p-8 bg-rose-500/10 rounded-3xl border border-rose-500/20 backdrop-blur-md max-w-md">
              <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
              <p className="font-black text-xl text-rose-600 mb-2">{t.error}</p>
              <p className="text-sm text-rose-500/80 font-medium mb-6">{error}</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button 
                  onClick={() => onRetryLevel()}
                  className={cn(
                    "px-8 py-3 rounded-2xl font-black text-white shadow-xl transition-all active:scale-95",
                    isDayMode ? 'bg-rose-600 hover:bg-rose-700' : 'bg-rose-500 hover:bg-rose-600'
                  )}
                >
                  {t.retry}
                </button>
                <button 
                  onClick={onExit}
                  className={cn(
                    "px-8 py-3 rounded-2xl font-black transition-all active:scale-95 border",
                    isDayMode ? 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50' : 'bg-slate-800 text-white border-white/10 hover:bg-slate-700'
                  )}
                >
                  {t.exit}
                </button>
              </div>
            </motion.div>
          )}

          {(gameState === 'quiz' || gameState === 'result') && quizData && country && (
              <motion.div key="quiz" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="text-center w-full flex flex-col h-full justify-start gap-2 py-1">
                <div className="mb-2">
                  <span className={cn(
                    "inline-block px-3 py-0.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] mb-2 border",
                    isDayMode ? 'bg-sky-100 text-sky-700 border-sky-200' : 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                  )}>
                    {t.capitalOf}
                  </span>
                  <div className="flex flex-col items-center gap-2">
                      {country.code && (
                        <motion.img 
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          src={`https://flagcdn.com/w320/${country.code.toLowerCase()}.png`} 
                          alt={`${country.name} flag`} 
                          className="h-12 md:h-16 rounded-xl object-cover shadow-xl border-2 border-white/20" 
                        />
                      )}
                      <h2 className={cn(
                        "text-3xl md:text-5xl font-black tracking-tighter leading-tight px-6 py-2 rounded-2xl transition-all duration-500",
                        isDayMode 
                          ? "text-slate-900 bg-white/60 backdrop-blur-md shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-white/40" 
                          : "text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]"
                      )}>{country.name}</h2>
                  </div>
                </div>
                
                <AnimatePresence>
                  {gameState === 'result' && (
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={cn(
                          "mt-2 p-3 md:p-4 rounded-2xl border backdrop-blur-xl shadow-xl w-full",
                          isDayMode ? 'bg-white/60 border-white/80' : 'bg-slate-800/60 border-white/10'
                        )}
                      >
                          <div className="text-lg md:text-xl font-black mb-2 flex items-center justify-center gap-2">
                              {selectedAnswer === quizData.answer ? (
                                <><CheckCircle2 className="w-6 h-6 text-emerald-500" /> <span className="text-emerald-600">{t.correct}</span></>
                              ) : selectedAnswer === null ? (
                                <><Clock className="w-6 h-6 text-rose-500" /> <span className="text-rose-600">{t.timesUp} <span className={cn("underline decoration-rose-200", isDayMode ? 'text-slate-900' : 'text-white')}>{quizData.answer}</span></span></>
                              ) : (
                                <><XCircle className="w-6 h-6 text-rose-500" /> <span className="text-rose-600">{t.incorrect} <span className={cn("underline decoration-rose-200", isDayMode ? 'text-slate-900' : 'text-white')}>{quizData.answer}</span></span></>
                              )}
                          </div>
                          
                          <div className="flex flex-col gap-2">
                            {(country.location || country.continent) && (
                                <div className={cn(
                                  "flex items-start gap-3 p-3 rounded-xl border text-left",
                                  isDayMode ? 'bg-sky-50 border-sky-100' : 'bg-sky-500/5 border-sky-500/10'
                                )}>
                                    <Globe className={cn("w-5 h-5 mt-0.5", isDayMode ? 'text-sky-600' : 'text-sky-400')} />
                                    <div>
                                        <p className={cn("text-[9px] font-black uppercase tracking-[0.2em] mb-0.5", isDayMode ? 'text-sky-700' : 'text-sky-500')}>{t.location}</p>
                                        <p className={cn("font-bold text-sm md:text-base leading-tight", isDayMode ? 'text-slate-800' : 'text-white')}>
                                            {country.continent}{country.continent && country.location ? ' · ' : ''}{country.location}
                                        </p>
                                    </div>
                                </div>
                            )}

                            <motion.button
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              animate={{ 
                                boxShadow: isDayMode 
                                  ? ["0 0 0 0 rgba(2, 132, 199, 0)", "0 0 0 8px rgba(2, 132, 199, 0.15)", "0 0 0 0 rgba(2, 132, 199, 0)"]
                                  : ["0 0 0 0 rgba(14, 165, 233, 0)", "0 0 0 8px rgba(14, 165, 233, 0.15)", "0 0 0 0 rgba(14, 165, 233, 0)"]
                              }}
                              transition={{ duration: 2, repeat: Infinity }}
                              onClick={onNextQuestion}
                              className={cn(
                                "w-full py-3 rounded-xl font-black text-white shadow-lg flex items-center justify-center gap-2 transition-all text-lg relative z-50",
                                isDayMode ? 'bg-sky-600 hover:bg-sky-700' : 'bg-sky-500 hover:bg-sky-600'
                              )}
                            >
                              {t.next} <ArrowRight className="w-5 h-5" />
                            </motion.button>
                          </div>

                      </motion.div>
                  )}
                </AnimatePresence>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-2">
                    {quizData.options.map((city, idx) => (
                    <motion.button 
                      key={city} 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      onClick={() => onAnswerSelect(city)} 
                      disabled={gameState === 'result'} 
                      className={cn(
                        "w-full font-black py-3 md:py-4 px-3 rounded-xl transition-all duration-300 text-base md:text-lg border-b-2 disabled:cursor-not-allowed overflow-hidden text-ellipsis whitespace-nowrap active:scale-95",
                        getButtonClass(city)
                      )}
                    >
                        {city}
                    </motion.button>
                    ))}
                </div>
              </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default QuizArea;
