import { useEffect, useRef, useState } from 'react';
import WaveSurfer from 'wavesurfer.js';
import { cn } from '@/utils/cn';
import Skeleton from '../ui/Skeleton';

interface WaveformProps {
  audioUrl: string;
  className?: string;
  height?: number;
  onSeek?: (time: number) => void;
  progressColor?: string;
  waveColor?: string;
}

const Waveform = ({
  audioUrl,
  className,
  height = 48,
  onSeek,
  progressColor = '#3ED6C2',
  waveColor = '#3ED6C2',
}: WaveformProps) => {
  const waveformRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!waveformRef.current) return;

    const wavesurfer = WaveSurfer.create({
      container: waveformRef.current,
      waveColor: waveColor, // Accent color (single color, no gradient)
      progressColor: progressColor, // Slightly brighter for progress
      cursorColor: '#E6EAF0',
      barWidth: 2,
      barRadius: 2,
      barGap: 1,
      height,
      normalize: true,
      backend: 'WebAudio',
      interact: true,
      // Calm Tech: No reactive peaks animation, keep static or very subtle
      // Bars style: vertical bars with slight spacing
    });

    wavesurfer.on('ready', () => {
      setIsLoading(false);
    });

    wavesurfer.on('seek', () => {
      if (onSeek) {
        onSeek(wavesurfer.getCurrentTime());
      }
    });

    wavesurfer.load(audioUrl);
    wavesurferRef.current = wavesurfer;

    return () => {
      wavesurfer.destroy();
    };
  }, [audioUrl, height, progressColor, waveColor, onSeek]);

  if (isLoading) {
    return <Skeleton variant="rect" height={height} className={className} />;
  }

  return (
    <div
      ref={waveformRef}
      className={cn('w-full', className)}
    />
  );
};

export default Waveform;
