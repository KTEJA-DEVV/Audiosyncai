import { useState } from 'react';
import { Users, Copy, Check, Brain } from 'lucide-react';
import { Badge, Button } from '../ui';
import { cn } from '@/utils/cn';
import { toast } from 'react-hot-toast';

interface SessionHeaderProps {
  sessionName: string;
  status: 'waiting' | 'active' | 'paused' | 'ended';
  participantCount: number;
  inviteCode: string;
  hasVotes: boolean;
  onNameChange?: (name: string) => void;
  onStart?: () => void;
  onPause?: () => void;
  onResume?: () => void;
  onEnd?: () => void;
  onSaveSong?: () => void;
  onToggleInsights?: () => void;
}

/**
 * SessionHeader - Sticky header for live session
 * Calm Tech: Clean layout, essential controls only
 */
const SessionHeader = ({
  sessionName,
  status,
  participantCount,
  inviteCode,
  hasVotes,
  onNameChange,
  onStart,
  onPause,
  onResume,
  onEnd,
  onSaveSong,
  onToggleInsights,
}: SessionHeaderProps) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState(sessionName);
  const [copied, setCopied] = useState(false);

  const handleNameSubmit = () => {
    if (editedName.trim() && editedName !== sessionName) {
      onNameChange?.(editedName.trim());
    }
    setIsEditingName(false);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(inviteCode);
    setCopied(true);
    toast.success('Invite code copied');
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusBadge = () => {
    switch (status) {
      case 'waiting':
        return <Badge variant="warning">Waiting</Badge>;
      case 'active':
        return <Badge variant="success">Active</Badge>;
      case 'paused':
        return <Badge variant="default">Paused</Badge>;
      case 'ended':
        return <Badge variant="default">Ended</Badge>;
      default:
        return null;
    }
  };

  return (
    <header className="sticky top-0 z-[1010] bg-surface border-b border-border h-14 md:h-16 px-4 md:px-6">
      <div className="flex items-center justify-between h-full max-w-full">
        {/* Left: Session Name */}
        <div className="flex-1 min-w-0 mr-4">
          {isEditingName ? (
            <input
              type="text"
              value={editedName}
              onChange={(e) => setEditedName(e.target.value)}
              onBlur={handleNameSubmit}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleNameSubmit();
                if (e.key === 'Escape') {
                  setEditedName(sessionName);
                  setIsEditingName(false);
                }
              }}
              className="text-lg text-text-primary font-medium bg-transparent border-none outline-none w-full"
              autoFocus
            />
          ) : (
            <button
              onClick={() => setIsEditingName(true)}
              className="text-lg text-text-primary font-medium hover:text-accent transition-colors truncate"
            >
              {sessionName}
            </button>
          )}
        </div>

        {/* Center: Status + Participant Count */}
        <div className="hidden md:flex items-center gap-4 flex-shrink-0">
          {getStatusBadge()}
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-text-secondary" />
            <span className="text-sm text-text-secondary">{participantCount}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-surface-elevated rounded-md border border-border">
            <span className="text-sm font-mono text-text-secondary">{inviteCode}</span>
            <button
              onClick={handleCopyCode}
              className="text-text-muted hover:text-text-secondary transition-colors"
            >
              {copied ? (
                <Check className="w-4 h-4 text-success" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Right: Controls */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleInsights}
            className="hidden md:flex"
            leftIcon={<Brain className="w-4 h-4" />}
          >
            Insights
          </Button>
          {status === 'waiting' && (
            <Button variant="primary" size="sm" onClick={onStart}>
              Start
            </Button>
          )}
          {status === 'active' && (
            <>
              <Button variant="secondary" size="sm" onClick={onPause}>
                Pause
              </Button>
              {hasVotes && (
                <Button variant="ghost" size="sm" onClick={onSaveSong}>
                  Save Song
                </Button>
              )}
            </>
          )}
          {status === 'paused' && (
            <>
              <Button variant="primary" size="sm" onClick={onResume}>
                Resume
              </Button>
              {hasVotes && (
                <Button variant="ghost" size="sm" onClick={onSaveSong}>
                  Save Song
                </Button>
              )}
            </>
          )}
          <Button variant="danger" size="sm" onClick={onEnd}>
            End
          </Button>
        </div>
      </div>
    </header>
  );
};

export default SessionHeader;

