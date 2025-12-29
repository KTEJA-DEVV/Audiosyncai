import { motion, AnimatePresence } from 'framer-motion';
import { Users } from 'lucide-react';

interface UserCountBadgeProps {
  count: number;
  showChange?: boolean;
  changeType?: 'joined' | 'left';
  className?: string;
}

/**
 * Subtle user count badge with optional join/leave animation
 * Only shows change indicator briefly, then fades out
 */
const UserCountBadge = ({
  count,
  showChange = false,
  changeType,
  className = '',
}: UserCountBadgeProps) => {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Users className="w-4 h-4 text-text-secondary" />
      <span className="text-sm text-text-secondary font-mono">{count}</span>
      <AnimatePresence>
        {showChange && (
          <motion.span
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 4 }}
            transition={{ duration: 0.2 }}
            className="text-xs font-mono text-text-muted"
          >
            {changeType === 'joined' ? '+1' : '-1'}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserCountBadge;

