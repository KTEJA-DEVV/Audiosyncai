import { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';
import Button from '../ui/Button';
import Waveform from './Waveform';

interface AudioPlayerProps {
  audioUrl: string;
  className?: string;
  global?: boolean; // If true, renders as bottom-anchored global player
}

const AudioPlayer = ({ audioUrl, className, global = false }: AudioPlayerProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const formatTime = (seconds: number): string => {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (global) {
    return (
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className={cn(
          'fixed bottom-0 left-0 right-0 bg-surface border-t border-border h-16 px-4 z-[1030]',
          className
        )}
      >
        <div className="flex items-center gap-4 h-full max-w-7xl mx-auto">
          {/* Play Button - 40px, rounded-full, bg-accent */}
          <Button
            variant="primary"
            size="lg"
            onClick={togglePlay}
            className="rounded-full p-0 w-10 h-10 flex-shrink-0"
            style={{ width: '40px', height: '40px' }}
          >
            {isPlaying ? (
              <Pause className="w-5 h-5" />
            ) : (
              <Play className="w-5 h-5 ml-0.5" />
            )}
          </Button>

          {/* Waveform + Time */}
          <div className="flex-1 flex items-center gap-4">
            <div className="flex-1">
              <Waveform
                audioUrl={audioUrl}
                height={48}
                onSeek={handleSeek}
              />
            </div>
            <div className="flex items-center gap-2 text-xs text-text-muted font-mono">
              <span>{formatTime(currentTime)}</span>
              <span>/</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Volume (optional) */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <Volume2 className="w-4 h-4 text-text-muted" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-20 h-1 bg-border rounded-full appearance-none cursor-pointer accent-accent"
            />
          </div>
        </div>
        <audio ref={audioRef} src={audioUrl} />
      </motion.div>
    );
  }

  return (
    <div className={cn('flex items-center gap-3 h-12', className)}>
      <audio ref={audioRef} src={audioUrl} />
      {/* Play Button - 32px for inline */}
      <Button
        variant="primary"
        size="sm"
        onClick={togglePlay}
        className="rounded-full p-0 flex-shrink-0"
        style={{ width: '32px', height: '32px' }}
      >
        {isPlaying ? (
          <Pause className="w-4 h-4" />
        ) : (
          <Play className="w-4 h-4" />
        )}
      </Button>
      {/* Waveform */}
      <div className="flex-1 min-w-0">
        <Waveform audioUrl={audioUrl} height={48} onSeek={handleSeek} />
      </div>
      {/* Time Display */}
      <div className="text-xs text-text-muted font-mono flex-shrink-0">
        {formatTime(currentTime)} / {formatTime(duration)}
      </div>
    </div>
  );
};

export default AudioPlayer;
