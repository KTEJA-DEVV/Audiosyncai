import { cn } from '@/utils/cn';

interface SongCoverProps {
  tag?: string;
  id?: string;
  waveform?: number[];
  className?: string;
  size?: number;
}

/**
 * SongCover - Simple gradient cover generator
 * Calm Tech: Subtle gradient, no complex patterns
 */
const SongCover = ({
  tag,
  id,
  waveform,
  className,
  size = 48,
}: SongCoverProps) => {
  // Generate consistent colors from tag/ID
  const generateColors = (seed: string) => {
    // Simple hash function
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = seed.charCodeAt(i) + ((hash << 5) - hash);
    }

    // Generate colors from hash
    const hue1 = Math.abs(hash % 360);
    const hue2 = (hue1 + 60) % 360;
    
    // Use muted teal tones (accent color range)
    const colors = [
      `hsl(${hue1}, 40%, 25%)`, // Darker
      `hsl(${hue2}, 35%, 30%)`, // Lighter
    ];

    return colors;
  };

  const seed = tag || id || 'default';
  const [color1, color2] = generateColors(seed);

  return (
    <div
      className={cn('rounded-md overflow-hidden flex-shrink-0', className)}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        background: `linear-gradient(135deg, ${color1} 0%, ${color2} 100%)`,
      }}
    >
      {/* Optional waveform overlay */}
      {waveform && waveform.length > 0 && (
        <div className="w-full h-full flex items-end justify-center gap-0.5 px-1 pb-1">
          {waveform.slice(0, 10).map((value, index) => (
            <div
              key={index}
              className="flex-1 bg-background/20 rounded-sm"
              style={{
                height: `${Math.max(value * 100, 10)}%`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default SongCover;

