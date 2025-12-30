import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface VoteFlashProps {
  isFlashing: boolean;
  children: React.ReactNode;
  className?: string;
}

/**
 * Component that flashes with accent color when vote updates
 * Used to provide subtle visual feedback for real-time vote changes
 */
const VoteFlash = ({ isFlashing, children, className = '' }: VoteFlashProps) => {
  const [showFlash, setShowFlash] = useState(false);

  useEffect(() => {
    if (isFlashing) {
      setShowFlash(true);
      const timer = setTimeout(() => setShowFlash(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isFlashing]);

  return (
    <div className={`relative ${className}`}>
      <AnimatePresence>
        {showFlash && (
          <motion.div
            initial={{ opacity: 0, backgroundColor: 'rgba(62, 214, 194, 0.15)' }}
            animate={{ opacity: 1, backgroundColor: 'rgba(62, 214, 194, 0.15)' }}
            exit={{ opacity: 0, backgroundColor: 'transparent' }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="absolute inset-0 rounded-md pointer-events-none"
            style={{ zIndex: 0 }}
          />
        )}
      </AnimatePresence>
      <div className="relative" style={{ zIndex: 1 }}>
        {children}
      </div>
    </div>
  );
};

export default VoteFlash;

