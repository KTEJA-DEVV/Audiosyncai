import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';

interface RecordingIndicatorProps {
  showText?: boolean;
  className?: string;
}

const RecordingIndicator = ({ showText = false, className }: RecordingIndicatorProps) => {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <motion.div
        className="rounded-full bg-[#FF6B6B]"
        style={{ width: '8px', height: '8px' }}
        animate={{
          scale: [1, 1.3, 1],
          opacity: [1, 0.5, 1],
        }}
        transition={{
          duration: 1,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
      {showText && (
        <span className="text-xs font-mono text-[#FF6B6B]">REC</span>
      )}
    </div>
  );
};

export default RecordingIndicator;

