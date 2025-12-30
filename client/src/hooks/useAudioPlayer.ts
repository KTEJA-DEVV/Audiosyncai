import { useState, useRef, useEffect, useCallback } from 'react';

export interface AudioPlayerState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isLoading: boolean;
  error: string | null;
}

/**
 * Hook for audio playback
 */
export const useAudioPlayer = (audioUrl?: string) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [state, setState] = useState<AudioPlayerState>({
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 1,
    isLoading: false,
    error: null,
  });

  /**
   * Initialize audio element
   */
  useEffect(() => {
    if (!audioUrl) {
      return;
    }

    const audio = new Audio(audioUrl);
    audioRef.current = audio;
    let mounted = true;

    // Event handlers
    const handleLoadedMetadata = () => {
      if (mounted) {
        setState((prev) => ({
          ...prev,
          duration: audio.duration,
          isLoading: false,
        }));
      }
    };

    const handleTimeUpdate = () => {
      if (mounted) {
        setState((prev) => ({
          ...prev,
          currentTime: audio.currentTime,
        }));
      }
    };

    const handleEnded = () => {
      if (mounted) {
        setState((prev) => ({
          ...prev,
          isPlaying: false,
          currentTime: 0,
        }));
      }
    };

    const handleError = () => {
      if (mounted) {
        setState((prev) => ({
          ...prev,
          error: 'Failed to load audio',
          isLoading: false,
          isPlaying: false,
        }));
      }
    };

    const handleLoadStart = () => {
      if (mounted) {
        setState((prev) => ({
          ...prev,
          isLoading: true,
        }));
      }
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);
    audio.addEventListener('loadstart', handleLoadStart);

    return () => {
      mounted = false;
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('loadstart', handleLoadStart);
      audio.pause();
      audio.src = '';
      // Revoke blob URL if it's a blob
      if (audioUrl.startsWith('blob:')) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  /**
   * Play audio
   */
  const play = useCallback(async () => {
    if (!audioRef.current) return;

    try {
      await audioRef.current.play();
      setState((prev) => ({ ...prev, isPlaying: true, error: null }));
    } catch (error: any) {
      setState((prev) => ({
        ...prev,
        error: error.message || 'Failed to play audio',
        isPlaying: false,
      }));
    }
  }, []);

  /**
   * Pause audio
   */
  const pause = useCallback(() => {
    if (!audioRef.current) return;
    audioRef.current.pause();
    setState((prev) => ({ ...prev, isPlaying: false }));
  }, []);

  /**
   * Toggle play/pause
   */
  const toggle = useCallback(() => {
    if (state.isPlaying) {
      pause();
    } else {
      play();
    }
  }, [state.isPlaying, play, pause]);

  /**
   * Seek to specific time
   */
  const seek = useCallback((time: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = Math.max(0, Math.min(time, state.duration));
    setState((prev) => ({ ...prev, currentTime: audioRef.current!.currentTime }));
  }, [state.duration]);

  /**
   * Set volume
   */
  const setVolume = useCallback((volume: number) => {
    if (!audioRef.current) return;
    const clampedVolume = Math.max(0, Math.min(1, volume));
    audioRef.current.volume = clampedVolume;
    setState((prev) => ({ ...prev, volume: clampedVolume }));
  }, []);

  /**
   * Format time as MM:SS
   */
  const formatTime = useCallback((seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);

  return {
    ...state,
    play,
    pause,
    toggle,
    seek,
    setVolume,
    formatTime,
    audioElement: audioRef.current,
  };
};

export default useAudioPlayer;

