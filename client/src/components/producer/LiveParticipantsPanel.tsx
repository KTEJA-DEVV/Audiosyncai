import { Share2 } from 'lucide-react';
import { Avatar, Button, Modal } from '../ui';
import { useState, memo, useCallback } from 'react';

interface Participant {
  id: string;
  username: string;
  avatar?: string;
  isOnline: boolean;
  votesCast?: number;
}

interface LiveParticipantsPanelProps {
  participants: Participant[];
  inviteCode: string;
  onInvite?: () => void;
}

/**
 * LiveParticipantsPanel - Participants list
 * Calm Tech: Simple list, minimal decoration
 */
const LiveParticipantsPanel = memo(({
  participants,
  inviteCode,
  onInvite,
}: LiveParticipantsPanelProps) => {
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const handleCopyCode = useCallback(() => {
    navigator.clipboard.writeText(inviteCode);
  }, [inviteCode]);

  return (
    <div className="h-full flex flex-col bg-surface border-l border-border">
      {/* Panel Header */}
      <div className="p-4 border-b border-border flex-shrink-0">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-text-primary">
            Participants ({participants.length})
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsShareModalOpen(true)}
            leftIcon={<Share2 className="w-4 h-4" />}
          >
            Invite
          </Button>
        </div>
      </div>

      {/* Participants List */}
      <div className="flex-1 overflow-y-auto">
        <div className="divide-y divide-border">
          {participants.map((participant) => (
            <div
              key={participant.id}
              className="px-4 py-3 flex items-center gap-3 h-10"
            >
              <div className="relative flex-shrink-0">
                <Avatar
                  src={participant.avatar}
                  name={participant.username}
                  size="xs"
                />
                {participant.isOnline && (
                  <div className="absolute bottom-0 right-0 w-1.5 h-1.5 bg-success rounded-full border border-background" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-text-primary truncate">
                  {participant.username}
                </p>
              </div>
              {participant.votesCast !== undefined && (
                <span className="text-xs text-text-muted flex-shrink-0">
                  {participant.votesCast} votes
                </span>
              )}
            </div>
          ))}
        </div>

        {participants.length === 0 && (
          <div className="text-center py-8 px-4">
            <p className="text-sm text-text-secondary">No participants yet</p>
          </div>
        )}
      </div>

      {/* Share Modal */}
      <Modal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        title="Invite Participants"
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-text-secondary mb-2">
              Invite Code
            </label>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-surface-elevated border border-border rounded-lg px-4 py-3">
                <p className="text-lg font-mono tracking-widest text-text-primary text-center">
                  {inviteCode}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopyCode}
              >
                Copy
              </Button>
            </div>
          </div>
          <p className="text-xs text-text-muted text-center">
            Share this code with participants to join the session
          </p>
        </div>
      </Modal>
    </div>
  );
});

LiveParticipantsPanel.displayName = 'LiveParticipantsPanel';

export default LiveParticipantsPanel;

