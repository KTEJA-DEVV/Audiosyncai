import { useState, useRef, useEffect } from 'react';
import { Mic, Square, Loader2 } from 'lucide-react';
import { Button } from '../ui';
import { cn } from '@/utils/cn';

interface VoiceRecorderProps {
  onRecordingComplete: (audioBlob: Blob, audioUrl: string) => void;
  onTranscriptionComplete?: (text: string) => void;
  maxDuration?: number; // in seconds
  className?: string;
}

/**
 * VoiceRecorder - Record voice feedback
 * Calm Tech: Simple recording interface
 */
const VoiceRecorder = ({
  onRecordingComplete,
  onTranscriptionComplete,
  maxDuration = 60,
  className,
}: VoiceRecorderProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [duration, setDuration] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const durationIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);

        setIsProcessing(true);
        onRecordingComplete(audioBlob, audioUrl);

        // Optionally transcribe
        if (onTranscriptionComplete) {
          try {
            // Upload to server for transcription
            const formData = new FormData();
            formData.append('audio', audioBlob, 'recording.webm');

            const response = await fetch('/api/ai/transcribe', {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${localStorage.getItem('token')}`,
              },
              body: formData,
            });

            if (response.ok) {
              const data = await response.json();
              if (data.data?.transcription?.text) {
                onTranscriptionComplete(data.data.transcription.text);
              }
            }
          } catch (error) {
            console.error('Transcription error:', error);
          }
        }

        setIsProcessing(false);
        setDuration(0);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setDuration(0);

      // Start duration timer
      durationIntervalRef.current = setInterval(() => {
        setDuration((prev) => {
          const newDuration = prev + 1;
          if (newDuration >= maxDuration) {
            stopRecording();
          }
          return newDuration;
        });
      }, 1000);
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Failed to access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
        durationIntervalRef.current = null;
      }
      setIsRecording(false);
    }
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={cn('flex items-center gap-3', className)}>
      {!isRecording ? (
        <Button
          variant="primary"
          size="md"
          onClick={startRecording}
          disabled={isProcessing}
          leftIcon={isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mic className="w-4 h-4" />}
        >
          {isProcessing ? 'Processing...' : 'Start Recording'}
        </Button>
      ) : (
        <>
          <Button variant="danger" size="md" onClick={stopRecording} leftIcon={<Square className="w-4 h-4" />}>
            Stop
          </Button>
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <div className="w-2 h-2 rounded-full bg-recording animate-pulse" />
            <span>{formatDuration(duration)}</span>
          </div>
        </>
      )}
    </div>
  );
};

export default VoiceRecorder;

