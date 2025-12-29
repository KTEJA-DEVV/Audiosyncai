import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSocket } from '@/context/SocketContext';

/**
 * ConnectionStatus - Calm Tech indicator
 * Only shows when NOT connected (connected = invisible)
 * Small, unobtrusive indicator at bottom-left
 */
const ConnectionStatus = () => {
  const { connectionState } = useSocket();
  const [showTooltip, setShowTooltip] = useState(false);

  // Don't show when connected (invisible UI)
  if (connectionState === 'connected') {
    return null;
  }

  const getStatusConfig = () => {
    switch (connectionState) {
      case 'connecting':
        return {
          color: 'bg-accent',
          tooltip: 'Reconnecting...',
          pulse: true,
        };
      case 'disconnected':
        return {
          color: 'bg-[#FACC15]', // Warning color
          tooltip: 'Connection lost',
          pulse: false,
        };
      case 'error':
        return {
          color: 'bg-error',
          tooltip: 'Connection error',
          pulse: false,
        };
      default:
        return {
          color: 'bg-text-muted',
          tooltip: 'Unknown state',
          pulse: false,
        };
    }
  };

  const config = getStatusConfig();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed bottom-4 left-4 z-50"
    >
      <div
        className="relative"
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        {/* Status Dot - 8px */}
        <motion.div
          className={`w-2 h-2 rounded-full ${config.color}`}
          animate={
            config.pulse
              ? {
                  opacity: [0.5, 1, 0.5],
                }
              : {
                  opacity: 1,
                }
          }
          transition={
            config.pulse
              ? {
                  duration: 1,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }
              : {
                  duration: 0.2,
                }
          }
        />

        {/* Tooltip - appears on hover only */}
        <AnimatePresence>
          {showTooltip && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute bottom-full left-0 mb-2 px-3 py-1.5 bg-surface border border-border rounded-md text-sm text-text-secondary whitespace-nowrap"
            >
              {config.tooltip}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default ConnectionStatus;

