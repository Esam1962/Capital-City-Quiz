
import React, { useState, useCallback, useEffect, useRef } from 'react';
import Header from './components/Header';
import GameControls from './components/CountryInput';
import QuizArea from './components/ResultDisplay';
import Scoreboard from './components/Scoreboard';
import ShareModal from './components/ShareModal';
import Background from './components/Background';
import BackgroundMusic, { MusicHandle } from './components/BackgroundMusic';
import { getQuizBatch, QuizData, Country, QuizQuestion } from './services/geminiService';
import { translations, Language } from './services/i18n';

export type GameState = 'idle' | 'loading' | 'quiz' | 'result' | 'roundOver';
const ROUND_LIMIT = 10;
const LEVEL_UP_THRESHOLD = 8; 
const MAX_LEVELS = 5;
const STORAGE_KEY = 'capitalQuizGameState';
const MUSIC_STORAGE_KEY = 'capitalQuizMusicMuted';

interface SavedState {
  gameState: GameState;
  level: number;
  levelAttempts: number;
  score: number;
  wrongAnswers: number;
  quizBatch: QuizQuestion[];
  currentQuestionIndex: number;
  seenCountries: string[];
  language: Language;
}

interface DiscoveryItem {
  name: string;
  capital: string;
  code: string;
  level: number;
}

// Representative pool covering all 5 levels for the "Circular move"
const DISCOVERY_POOL: DiscoveryItem[] = [
  { name: 'France', capital: 'Paris', code: 'FR', level: 1 },
  { name: 'Japan', capital: 'Tokyo', code: 'JP', level: 1 },
  { name: 'USA', capital: 'Washington D.C.', code: 'US', level: 1 },
  { name: 'Brazil', capital: 'Brasília', code: 'BR', level: 1 },
  { name: 'China', capital: 'Beijing', code: 'CN', level: 1 },
  { name: 'UK', capital: 'London', code: 'GB', level: 1 },
  { name: 'Egypt', capital: 'Cairo', code: 'EG', level: 2 },
  { name: 'Australia', capital: 'Canberra', code: 'AU', level: 2 },
  { name: 'Turkey', capital: 'Ankara', code: 'TR', level: 2 },
  { name: 'Mexico', capital: 'Mexico City', code: 'MX', level: 2 },
  { name: 'Norway', capital: 'Oslo', code: 'NO', level: 2 },
  { name: 'Argentina', capital: 'Buenos Aires', code: 'AR', level: 2 },
  { name: 'Vietnam', capital: 'Hanoi', code: 'VN', level: 3 },
  { name: 'Austria', capital: 'Vienna', code: 'AT', level: 3 },
  { name: 'Morocco', capital: 'Rabat', code: 'MA', level: 3 },
  { name: 'Chile', capital: 'Santiago', code: 'CL', level: 3 },
  { name: 'Kenya', capital: 'Nairobi', code: 'KE', level: 3 },
  { name: 'Portugal', capital: 'Lisbon', code: 'PT', level: 3 },
  { name: 'Uzbekistan', capital: 'Tashkent', code: 'UZ', level: 4 },
  { name: 'Senegal', capital: 'Dakar', code: 'SN', level: 4 },
  { name: 'Bolivia', capital: 'Sucre', code: 'BO', level: 4 },
  { name: 'Oman', capital: 'Muscat', code: 'OM', level: 4 },
  { name: 'Georgia', capital: 'Tbilisi', code: 'GE', level: 4 },
  { name: 'Mongolia', capital: 'Ulaanbaatar', code: 'MN', level: 4 },
  { name: 'Bhutan', capital: 'Thimphu', code: 'BT', level: 5 },
  { name: 'Kiribati', capital: 'Tarawa', code: 'KI', level: 5 },
  { name: 'Lesotho', capital: 'Maseru', code: 'LS', level: 5 },
  { name: 'Nauru', capital: 'Yaren', code: 'NR', level: 5 },
  { name: 'Comoros', capital: 'Moroni', code: 'KM', level: 5 },
  { name: 'Suriname', capital: 'Paramaribo', code: 'SR', level: 5 },
];

const getInitialState = (): SavedState => {
  const defaultState: SavedState = {
    gameState: 'idle',
    level: 1,
    levelAttempts: 1,
    score: 0,
    wrongAnswers: 0,
    quizBatch: [],
    currentQuestionIndex: 0,
    seenCountries: [],
    language: 'en',
  };
  try {
    const savedStateJSON = localStorage.getItem(STORAGE_KEY);
    if (savedStateJSON) {
      const savedState = JSON.parse(savedStateJSON);
      // Only restore if it's a valid state we can actually continue from
      if (savedState.gameState === 'quiz' && (!savedState.quizBatch || savedState.quizBatch.length === 0)) {
        return defaultState;
      }
      if (savedState.gameState !== undefined) {
        return { ...defaultState, ...savedState };
      }
    }
  } catch (error) {
    console.error("Failed to parse saved state", error);
    localStorage.removeItem(STORAGE_KEY);
  }
  return defaultState;
};

const App: React.FC = () => {
  const [initialState] = useState(getInitialState);
  const [gameState, setGameState] = useState<GameState>(initialState.gameState);
  const [level, setLevel] = useState<number>(initialState.level);
  const [levelAttempts, setLevelAttempts] = useState<number>(initialState.levelAttempts || 1);
  const [language, setLanguage] = useState<Language>(initialState.language || 'en');
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    return localStorage.getItem(MUSIC_STORAGE_KEY) === 'true';
  });
  const [isActuallyPlaying, setIsActuallyPlaying] = useState(false);
  
  const musicRef = useRef<MusicHandle>(null);
  const [quizBatch, setQuizBatch] = useState<QuizQuestion[]>(initialState.quizBatch);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(initialState.currentQuestionIndex);
  const [seenCountries, setSeenCountries] = useState<string[]>(initialState.seenCountries || []);

  const [country, setCountry] = useState<Country | null>(null);
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [score, setScore] = useState(initialState.score);
  const [wrongAnswers, setWrongAnswers] = useState(initialState.wrongAnswers);
  const [isShareModalOpen, setShareModalOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const t = translations[language];
  const isDayMode = level % 2 === 0;

  useEffect(() => {
    if (quizBatch.length > 0 && currentQuestionIndex < quizBatch.length) {
      setCountry(quizBatch[currentQuestionIndex].country);
      setQuizData(quizBatch[currentQuestionIndex].quiz);
    }
  }, [quizBatch, currentQuestionIndex]);

  useEffect(() => {
    const stateToSave: SavedState = {
      gameState,
      level,
      levelAttempts,
      score,
      wrongAnswers,
      quizBatch,
      currentQuestionIndex,
      seenCountries,
      language,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
  }, [gameState, level, levelAttempts, score, wrongAnswers, quizBatch, currentQuestionIndex, language, seenCountries]);

  useEffect(() => {
    localStorage.setItem(MUSIC_STORAGE_KEY, String(isMuted));
  }, [isMuted]);

  const loadingRef = useRef(false);

  const handleStart = useCallback(async (targetLevel?: number) => {
    musicRef.current?.playMusic();
    
    if (loadingRef.current) return;
    
    const activeLevel = targetLevel !== undefined ? targetLevel : level;
    console.log(`[Game] Starting quiz for level ${activeLevel}...`);
    
    loadingRef.current = true;
    setGameState('loading');
    setError(null);
    try {
      const batch = await getQuizBatch(activeLevel, ROUND_LIMIT, seenCountries, language);
      if (!batch || batch.length === 0) {
        throw new Error("No quiz questions were generated. Please try again.");
      }
      setQuizBatch(batch);
      setCurrentQuestionIndex(0);
      setScore(0);
      setWrongAnswers(0);
      setGameState('quiz');
      setSelectedAnswer(null);

      const newCountryNames = batch.map(q => q.country.name);
      setSeenCountries(prev => [...new Set([...prev, ...newCountryNames])]);

    } catch (err: any) {
      console.error("Quiz Start Error:", err);
      setError(err.message || 'Failed to load quiz');
      setGameState('idle');
    } finally {
      loadingRef.current = false;
    }
  }, [level, language, seenCountries]);

  const handleAnswerSelect = useCallback((answer: string | null) => {
    if (gameState !== 'quiz') return;
    
    musicRef.current?.playMusic(); 
    setSelectedAnswer(answer);
    setGameState('result');
    
    if (answer === quizBatch[currentQuestionIndex]?.quiz.answer) {
      setScore(s => s + 1);
    } else {
      setWrongAnswers(w => w + 1);
    }
  }, [gameState, quizBatch, currentQuestionIndex]);

  const handleNext = useCallback(() => {
    musicRef.current?.playMusic(); 
    if (currentQuestionIndex + 1 < quizBatch.length) {
      setCurrentQuestionIndex(i => i + 1);
      setSelectedAnswer(null);
      setGameState('quiz');
    } else {
      setGameState('roundOver');
    }
  }, [currentQuestionIndex, quizBatch.length]);

  const handleRetry = useCallback(() => {
    setLevelAttempts(a => a + 1);
    handleStart(level);
  }, [handleStart, level]);

  const handleNextLevel = useCallback(() => {
    const nextLevel = Math.min(level + 1, MAX_LEVELS);
    setLevel(nextLevel);
    setLevelAttempts(1);
    handleStart(nextLevel);
  }, [handleStart, level]);

  const handleExit = useCallback(() => {
    console.log("[Game] Exiting to main menu and resetting state.");
    setGameState('idle');
    setQuizBatch([]);
    setCurrentQuestionIndex(0);
    setScore(0);
    setWrongAnswers(0);
    setLevel(1);
    setLevelAttempts(1);
    setSeenCountries([]); 
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const handleStartNewGame = useCallback(() => {
    handleExit();
    handleStart();
  }, [handleExit, handleStart]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  useEffect(() => {
    console.log("[Debug] Registering window.handleExit");
    (window as any).handleExit = handleExit;
    return () => { 
      console.log("[Debug] Unregistering window.handleExit");
      delete (window as any).handleExit; 
    };
  }, [handleExit]);

  const isRTL = language === 'ar';

  const getLevelColor = (level: number) => {
    switch(level) {
      case 1: return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 2: return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
      case 3: return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 4: return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
      case 5: return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className={`h-screen font-sans selection:bg-sky-500/30 overflow-hidden flex flex-col transition-colors duration-1000 ${isDayMode ? 'text-slate-900' : 'text-slate-100'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <Background level={level} />
      <BackgroundMusic 
        ref={musicRef} 
        level={level} 
        isMuted={isMuted} 
        gameState={gameState} 
        onPlaybackStatusChange={setIsActuallyPlaying} 
      />
      
      <div className="flex-1 w-full max-w-4xl mx-auto px-4 py-2 md:py-4 flex flex-col gap-2 md:gap-3 relative z-10 overflow-hidden">
        <Header 
          onShareClick={() => setShareModalOpen(true)}
          onFullscreenToggle={toggleFullscreen}
          isFullscreen={isFullscreen}
          t={t}
          currentLanguage={language}
          onLanguageChange={setLanguage}
          gameState={gameState}
          isDayMode={isDayMode}
          isMuted={isMuted}
          onMuteToggle={() => setIsMuted(!isMuted)}
          isActuallyPlaying={isActuallyPlaying}
        />
        
        <Scoreboard 
          score={score}
          wrong={wrongAnswers}
          seen={gameState === 'roundOver' ? ROUND_LIMIT : Math.min(currentQuestionIndex + (gameState === 'result' ? 1 : 0), ROUND_LIMIT)}
          total={ROUND_LIMIT}
          level={level}
          t={t}
          isDayMode={isDayMode}
        />

        {gameState === 'idle' && (
          <section className="space-y-4 overflow-hidden py-4 animate-fade-in relative z-20">
            <div className="flex items-center justify-between px-2">
              <div className="flex flex-col">
                <h2 className={`text-[10px] font-bold uppercase tracking-[0.25em] ${isDayMode ? 'text-slate-600' : 'text-slate-500'}`}>
                  {isRTL ? "اكتشاف العواصم" : "Capital Discovery"}
                </h2>
                <p className={`text-[9px] mt-0.5 ${isDayMode ? 'text-slate-500' : 'text-slate-600'}`}>
                  {isRTL ? "جولة دائرية • جميع المجموعات الـ 5" : "Sliding circular move • All 5 Groups"}
                </p>
              </div>
              <div className={`h-px flex-1 bg-gradient-to-r ${isDayMode ? 'from-slate-300' : 'from-slate-800'} to-transparent ${isRTL ? 'mr-6' : 'ml-6'}`}></div>
            </div>
            
            <div className="relative group overflow-hidden">
              <div className="animate-infinite-scroll flex gap-6 px-4 w-max">
                {/* Repeated pool to ensure infinite loop visuals */}
                {[...DISCOVERY_POOL, ...DISCOVERY_POOL].map((s, idx) => (
                  <div 
                    key={`${s.code}-${idx}`} 
                    className={`flex-shrink-0 border rounded-2xl p-4 flex flex-col items-center shadow-sm transition-all duration-300 backdrop-blur-2xl relative overflow-hidden w-36 ${isDayMode ? 'bg-white/10 border-slate-200 hover:border-sky-400' : 'bg-slate-800/10 border-slate-700/50 hover:border-sky-500/50'}`}
                  >
                    <div className={`absolute top-2 ${isRTL ? 'left-2' : 'right-2'} text-[7px] font-black px-1.5 py-0.5 rounded-full border ${getLevelColor(s.level)}`}>
                      L{s.level}
                    </div>
                    <div className="relative mb-3 mt-1">
                      <img 
                        src={`https://flagcdn.com/w80/${s.code.toLowerCase()}.png`} 
                        alt={s.name} 
                        className="w-10 h-6 rounded-sm object-cover shadow-lg" 
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <span className={`text-[10px] uppercase font-black tracking-tight mb-1 text-center truncate w-full ${isDayMode ? 'text-slate-600' : 'text-slate-500'}`}>{s.name}</span>
                    <span className={`text-xs font-bold text-center truncate w-full ${isDayMode ? 'text-sky-600' : 'text-sky-400'}`}>{s.capital}</span>
                  </div>
                ))}
              </div>
              {/* Fade edges */}
              <div className={`absolute inset-y-0 ${isRTL ? 'right-0' : 'left-0'} w-20 bg-gradient-to-r ${isDayMode ? 'from-slate-50' : 'from-slate-900'} to-transparent pointer-events-none z-10`}></div>
              <div className={`absolute inset-y-0 ${isRTL ? 'left-0' : 'right-0'} w-20 bg-gradient-to-l ${isDayMode ? 'from-slate-50' : 'from-slate-900'} to-transparent pointer-events-none z-10`}></div>
            </div>
          </section>
        )}

        <div className="flex-1 flex flex-col">
          <QuizArea 
            gameState={gameState}
            error={error}
            country={country}
            quizData={quizData}
            selectedAnswer={selectedAnswer}
            onAnswerSelect={handleAnswerSelect}
            score={score}
            roundLimit={ROUND_LIMIT}
            level={level}
            maxLevels={MAX_LEVELS}
            levelAttempts={levelAttempts}
            levelUpThreshold={LEVEL_UP_THRESHOLD}
            onStartNewGame={handleStartNewGame}
            onRetryLevel={handleRetry}
            onStartNextLevel={handleNextLevel}
            onNextQuestion={handleNext}
            onExit={handleExit}
            t={t}
            isDayMode={isDayMode}
          />
        </div>

        {(gameState === 'result' || gameState === 'idle' || gameState === 'loading') && (
          <div className="pb-4">
            <GameControls 
              onStart={gameState === 'result' ? handleNext : handleStart}
              gameState={gameState}
              t={t}
              isDayMode={isDayMode}
            />
          </div>
        )}
      </div>

      <ShareModal 
        isOpen={isShareModalOpen}
        onClose={() => setShareModalOpen(false)}
      />
    </div>
  );
};

export default App;
