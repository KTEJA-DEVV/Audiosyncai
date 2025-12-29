import { useState, useRef, useEffect } from 'react';
import { Mic, Square, Play, Trash2, Send } from 'lucide-react';
import { Button, Spinner } from '../ui';
import { cn } from '@/utils/cn';
import { motion } from 'framer-motion';

interface VoiceRecorderProps {
  onSend?: (audioBlob: Blob, transcription?: string) => void;
  onCancel?: () => void;
  className?: string;
}

/**
 * VoiceRecorder - Minimal voice recording interface
 * Calm Tech: Simple interface, no elaborate visualizations
 */
const VoiceRecorder = ({ onSend, onCancel, className }: VoiceRecorderProps) => {
  const [state, setState] = useState<'idle' | 'recording' | 'preview' | 'transcribing'>('idle');
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [transcription, setTranscription] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      // Cleanup
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Setup audio analysis for waveform
      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;

      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);

      // Start recording
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setState('preview');
      };

      mediaRecorder.start();
      setState('recording');
      setRecordingTime(0);

      // Start timer
      timerIntervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);

      // Start audio level monitoring
      const updateAudioLevel = () => {
        if (analyser && state === 'recording') {
          const dataArray = new Uint8Array(analyser.frequencyBinCount);
          analyser.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
          setAudioLevel(average / 255);
          animationFrameRef.current = requestAnimationFrame(updateAudioLevel);
        }
      };
      updateAudioLevel();
    } catch (error) {
      console.error('Error starting recording:', error);
      setState('idle');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && state === 'recording') {
      mediaRecorderRef.current.stop();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    }
  };

  const handleSend = async () => {
    if (!audioBlob) return;

    setState('transcribing');
    
    try {
      // TODO: Replace with actual transcription API
      // const formData = new FormData();
      // formData.append('audio', audioBlob);
      // const response = await fetch('/api/transcribe', {
      //   method: 'POST',
      //   body: formData,
      // });
      // const data = await response.json();
      // setTranscription(data.transcription);

      // Simulate transcription
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setTranscription('This is a simulated transcription of the voice message.');

      onSend?.(audioBlob, transcription);
      reset();
    } catch (error) {
      console.error('Error transcribing:', error);
      setState('preview');
    }
  };

  const handlePlay = () => {
    if (!audioBlob) return;

    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    } else {
      const url = URL.createObjectURL(audioBlob);
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.play();
      setIsPlaying(true);
      audio.onended = () => {
        setIsPlaying(false);
        URL.revokeObjectURL(url);
      };
    }
  };

  const handleDelete = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    reset();
    onCancel?.();
  };

  const reset = () => {
    setState('idle');
    setRecordingTime(0);
    setAudioLevel(0);
    setAudioBlob(null);
    setTranscription('');
    setIsPlaying(false);
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Generate simple waveform bars
  const generateBars = () => {
    const bars = 20;
    const barHeights = Array.from({ length: bars }, () => {
      return Math.random() * audioLevel * 100 + 10; // 10-100% based on audio level
    });
    return barHeights;
  };

  return (
    <div className={cn('space-y-4', className)}>
      {state === 'idle' && (
        <button
          onClick={startRecording}
          className="w-12 h-12 rounded-full bg-accent text-background flex items-center justify-center hover:bg-accent-hover transition-colors"
        >
          <Mic className="w-6 h-6" />
        </button>
      )}

      {state === 'recording' && (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <button
              onClick={stopRecording}
              className="w-12 h-12 rounded-full bg-[#FF6B6B] text-background flex items-center justify-center border-2 border-[#FF6B6B]"
              style={{
                animation: 'pulse 1s infinite',
              }}
            >
              <Square className="w-4 h-4" />
            </button>
            <div className="flex-1">
              <div className="text-sm font-mono text-text-primary">
                {formatTime(recordingTime)}
              </div>
              <div className="text-xs text-text-muted">Recording...</div>
            </div>
          </div>

          {/* Simple Waveform Bars */}
          <div className="flex items-end gap-1 h-6">
            {generateBars().map((height, index) => (
              <div
                key={index}
                className="flex-1 bg-accent rounded-sm transition-all duration-100"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        </div>
      )}

      {state === 'preview' && (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <button
              onClick={handlePlay}
              className="w-10 h-10 rounded-full bg-accent text-background flex items-center justify-center hover:bg-accent-hover transition-colors"
            >
              {isPlaying ? (
                <Square className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 ml-0.5" />
              )}
            </button>
            <div className="flex-1">
              <div className="text-sm text-text-primary">Preview</div>
              <div className="text-xs text-text-muted">
                {audioBlob && `${(audioBlob.size / 1024).toFixed(1)} KB`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={handleSend}
              leftIcon={<Send className="w-4 h-4" />}
            >
              Send
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDelete}
              leftIcon={<Trash2 className="w-4 h-4" />}
            >
              Delete
            </Button>
          </div>
        </div>
      )}

      {state === 'transcribing' && (
        <div className="flex items-center gap-3">
          <Spinner size="sm" />
          <div className="text-sm text-text-secondary">Transcribing...</div>
        </div>
      )}

      {transcription && (
        <div className="space-y-2 p-3 bg-surface-elevated rounded-lg border border-border">
          <div className="text-xs text-text-muted">You said:</div>
          <div className="text-sm text-text-secondary">{transcription}</div>
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
      `}</style>
    </div>
  );
};

export default VoiceRecorder;

