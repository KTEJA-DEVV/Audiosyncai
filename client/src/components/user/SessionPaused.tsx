import { Pause } from 'lucide-react';
import { EmptyState } from '../ui';

interface SessionPausedProps {
  sessionName: string;
}

/**
 * SessionPaused - Paused state for session
 * Calm Tech: Simple message, minimal decoration
 */
const SessionPaused = ({ sessionName }: SessionPausedProps) => {
  return (
    <div className="flex-1 flex items-center justify-center px-4">
      <EmptyState
        icon={<Pause className="w-12 h-12 text-text-muted" />}
        title="Session paused"
        description={`"${sessionName}" is currently paused. The producer will resume it soon.`}
      />
    </div>
  );
};

export default SessionPaused;

