
import { useEffect, useRef, useImperativeHandle, forwardRef, useState, useCallback } from 'react';
import type { GameState } from '../App';

interface BackgroundMusicProps {
  level: number;
  isMuted: boolean;
  gameState: GameState;
  onPlaybackStatusChange?: (playing: boolean) => void;
}

export interface MusicHandle {
  playMusic: () => void;
}

// Switching to High-Energy Rock Collections (Pixabay Royalty Free)
const MUSIC_MAP: Record<number, string> = {
  1: 'https://cdn.pixabay.com/audio/2022/07/25/audio_3266b4793d.mp3', // Classic Rock / Upbeat
  2: 'https://cdn.pixabay.com/audio/2022/01/20/audio_77f9053c54.mp3', // Hard Rock / Energetic
  3: 'https://cdn.pixabay.com/audio/2023/06/11/audio_5400839905.mp3', // Punk Rock / Fast
  4: 'https://cdn.pixabay.com/audio/2022/01/18/audio_d0a13f69d2.mp3', // The Rock track you enjoyed!
  5: 'https://cdn.pixabay.com/audio/2024/03/31/audio_824966952d.mp3'  // Epic Stadium Rock
};

const BackgroundMusic = forwardRef<MusicHandle, BackgroundMusicProps>(({ level, isMuted, gameState, onPlaybackStatusChange }, ref) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const forcePlay = useCallback(() => {
    if (audioRef.current && !isMuted && gameState !== 'idle') {
      audioRef.current.play().catch(err => {
        console.warn("Autoplay blocked. User interaction required.", err);
      });
    }
  }, [isMuted, gameState]);

  useImperativeHandle(ref, () => ({
    playMusic: () => {
      forcePlay();
    }
  }));

  // Monitor audio health and notify parent for the Equalizer animation
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    let lastPos = 0;
    const checkInterval = setInterval(() => {
      if (!audio.paused && audio.currentTime !== lastPos) {
        setIsPlaying(true);
        onPlaybackStatusChange?.(true);
      } else {
        setIsPlaying(false);
        onPlaybackStatusChange?.(false);
      }
      lastPos = audio.currentTime;
    }, 500);

    const handleError = (e: any) => {
      console.error("Audio Load Error:", e);
      // Stop the infinite loop by not calling audio.load() here.
      // We can notify the user or just fail gracefully.
      setIsPlaying(false);
      onPlaybackStatusChange?.(false);
    };

    audio.addEventListener('error', handleError);

    return () => {
      clearInterval(checkInterval);
      audio.removeEventListener('error', handleError);
    };
  }, [onPlaybackStatusChange]);

  // Global "Interaction Wake-up" call
  useEffect(() => {
    const wakeUp = () => {
      if (!isPlaying && !isMuted && gameState !== 'idle') {
        forcePlay();
      }
    };
    window.addEventListener('click', wakeUp);
    window.addEventListener('touchstart', wakeUp);
    return () => {
      window.removeEventListener('click', wakeUp);
      window.removeEventListener('touchstart', wakeUp);
    };
  }, [isPlaying, isMuted, gameState, forcePlay]);

  // Track switching
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const newSrc = MUSIC_MAP[level] || MUSIC_MAP[1];
    if (audio.src !== newSrc) {
      audio.pause();
      audio.src = newSrc;
      audio.load();
      audio.volume = 0.4;
      
      if (gameState !== 'idle' && !isMuted) {
        audio.play().catch(() => {});
      }
    }
  }, [level, gameState, isMuted]);

  // Mute sync
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
      if (!isMuted && gameState !== 'idle' && audioRef.current.paused) {
        audioRef.current.play().catch(() => {});
      }
    }
  }, [isMuted, gameState]);

  // Cleanup on unmount
  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      if (audio) {
        audio.pause();
        audio.src = "";
      }
    };
  }, []);

  return (
    <audio 
      ref={audioRef}
      loop
      preload="auto"
      muted={isMuted}
      style={{ display: 'none' }}
    />
  );
});

export default BackgroundMusic;
