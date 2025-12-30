import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MoreVertical } from 'lucide-react';
import { Card, Button, Badge, EmptyState, Dropdown } from '../ui';
import { cn } from '@/utils/cn';
import CreateSessionModal from './CreateSessionModal';

interface Session {
  id: string;
  title: string;
  createdAt: string;
  participantCount: number;
  status: 'active' | 'ended' | 'paused';
}

interface SessionsListProps {
  sessions: Session[];
  onCreateSession?: () => void;
}

/**
 * SessionsList - List of producer sessions
 * Calm Tech: Simple cards, minimal decoration
 */
const SessionsList = ({ sessions, onCreateSession }: SessionsListProps) => {
  const [filter, setFilter] = useState<'all' | 'active' | 'ended'>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const navigate = useNavigate();

  const filteredSessions = sessions.filter((session) => {
    if (filter === 'all') return true;
    if (filter === 'active') return session.status === 'active';
    if (filter === 'ended') return session.status === 'ended';
    return true;
  });

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getStatusBadge = (status: Session['status']) => {
    switch (status) {
      case 'active':
        return <Badge variant="success">Active</Badge>;
      case 'paused':
        return <Badge variant="warning">Paused</Badge>;
      case 'ended':
        return <Badge variant="default">Ended</Badge>;
      default:
        return null;
    }
  };

  const handleSessionAction = (sessionId: string, action: 'open' | 'view') => {
    if (action === 'open') {
      navigate(`/producer/session/${sessionId}`);
    } else {
      // View is same as open for now
      navigate(`/producer/session/${sessionId}`);
    }
  };

  const handleDeleteSession = (sessionId: string) => {
    // TODO: Implement delete session
    console.log('Delete session:', sessionId);
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg text-text-primary">Your Sessions</h2>
        <Button
          variant="primary"
          size="sm"
          onClick={() => setIsCreateModalOpen(true)}
        >
          New Session
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-6 border-b border-border mb-6">
        {(['all', 'active', 'ended'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={cn(
              'relative px-1 pb-3 text-sm font-medium transition-colors duration-200 capitalize',
              filter === tab
                ? 'text-accent'
                : 'text-text-secondary hover:text-text-primary'
            )}
          >
            {tab}
            {filter === tab && (
              <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-accent" />
            )}
          </button>
        ))}
      </div>

      {/* Sessions List */}
      {filteredSessions.length === 0 ? (
        <EmptyState
          title="No sessions yet"
          description="Create your first session to get started"
          action={{
            label: 'New Session',
            onClick: () => setIsCreateModalOpen(true),
          }}
        />
      ) : (
        <div className="space-y-3">
          {filteredSessions.map((session) => {
            const menuItems = [
              {
                id: 'delete',
                label: 'Delete',
                onClick: () => handleDeleteSession(session.id),
              },
            ];

            return (
              <Card
                key={session.id}
                variant="interactive"
                padding="md"
                className="p-4"
              >
                <div className="flex items-center justify-between">
                  {/* Left Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-base text-text-primary font-medium truncate">
                        {session.title}
                      </h3>
                      {getStatusBadge(session.status)}
                    </div>
                    <p className="text-xs text-text-muted">
                      Created {formatDate(session.createdAt)} · {session.participantCount} participants
                    </p>
                  </div>

                  {/* Right Content */}
                  <div className="flex items-center gap-2 ml-4">
                    {session.status === 'active' ? (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleSessionAction(session.id, 'open')}
                      >
                        Open
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSessionAction(session.id, 'view')}
                      >
                        View
                      </Button>
                    )}
                    <Dropdown
                      trigger={
                        <Button variant="ghost" size="sm" className="p-0 w-8 h-8">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      }
                      items={menuItems}
                      align="right"
                    />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Session Modal */}
      <CreateSessionModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => {
          setIsCreateModalOpen(false);
          onCreateSession?.();
        }}
      />
    </div>
  );
};

export default SessionsList;

