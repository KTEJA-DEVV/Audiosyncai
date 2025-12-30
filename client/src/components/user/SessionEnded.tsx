import { CheckCircle } from 'lucide-react';
import { Button, EmptyState } from '../ui';
import { useNavigate } from 'react-router-dom';

interface SessionEndedProps {
  sessionName: string;
  totalVotes?: number;
}

/**
 * SessionEnded - Ended state for session
 * Calm Tech: Simple message, minimal decoration
 */
const SessionEnded = ({ sessionName, totalVotes }: SessionEndedProps) => {
  const navigate = useNavigate();

  return (
    <div className="flex-1 flex items-center justify-center px-4">
      <EmptyState
        icon={<CheckCircle className="w-12 h-12 text-success" />}
        title="Session ended"
        description={`"${sessionName}" has ended. ${totalVotes ? `You cast ${totalVotes} vote${totalVotes !== 1 ? 's' : ''}.` : 'Thank you for participating!'}`}
        actionButton={{
          label: 'Join another session',
          onClick: () => navigate('/join'),
        }}
      />
    </div>
  );
};

export default SessionEnded;

