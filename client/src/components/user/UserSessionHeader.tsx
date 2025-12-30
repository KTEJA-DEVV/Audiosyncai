import { Users, Clock } from 'lucide-react';
import { Badge } from '../ui';
import { cn } from '@/utils/cn';

interface UserSessionHeaderProps {
  sessionName: string;
  status: 'waiting' | 'active' | 'paused' | 'ended';
  participantCount: number;
  className?: string;
}

/**
 * UserSessionHeader - Header for user voting session
 * Calm Tech: Minimal, essential info only
 */
const UserSessionHeader = ({
  sessionName,
  status,
  participantCount,
  className,
}: UserSessionHeaderProps) => {
  const getStatusBadge = () => {
    switch (status) {
      case 'active':
        return <Badge variant="live">Live</Badge>;
      case 'paused':
        return <Badge variant="warning">Paused</Badge>;
      case 'ended':
        return <Badge variant="default">Ended</Badge>;
      default:
        return <Badge variant="default">Waiting</Badge>;
    }
  };

  return (
    <div
      className={cn(
        'sticky top-0 z-[1020] bg-surface border-b border-border px-4 py-3',
        className
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-lg text-text-primary font-display">{sessionName}</h1>
          {getStatusBadge()}
        </div>

        <div className="flex items-center gap-4 text-xs text-text-muted">
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4" />
            <span>{participantCount}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserSessionHeader;

