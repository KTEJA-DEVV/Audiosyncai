import { Clock } from 'lucide-react';
import { EmptyState } from '../ui';

interface SessionWaitingProps {
  sessionName: string;
  participantCount: number;
}

/**
 * SessionWaiting - Waiting state for session
 * Calm Tech: Simple message, minimal decoration
 */
const SessionWaiting = ({ sessionName, participantCount }: SessionWaitingProps) => {
  return (
    <div className="flex-1 flex items-center justify-center px-4">
      <EmptyState
        icon={<Clock className="w-12 h-12 text-text-muted" />}
        title="Waiting for session to start"
        description={`The producer will start "${sessionName}" soon. ${participantCount} participant${participantCount !== 1 ? 's' : ''} waiting.`}
      />
    </div>
  );
};

export default SessionWaiting;

