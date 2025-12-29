import { useState } from 'react';
import { Modal, Input, Button } from '../ui';
import { toast } from 'react-hot-toast';
import { Copy, Share2 } from 'lucide-react';

interface CreateSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

/**
 * CreateSessionModal - Create new session
 * Calm Tech: Simple form, no decorative elements
 */
const CreateSessionModal = ({ isOpen, onClose, onSuccess }: CreateSessionModalProps) => {
  const [step, setStep] = useState<'form' | 'invite'>('form');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    maxParticipants: 50,
    genre: '',
  });
  const [inviteCode, setInviteCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // TODO: Replace with actual API call
      // For now, generate a mock invite code
      const mockInviteCode = Math.random().toString(36).substring(2, 10).toUpperCase();
      setInviteCode(mockInviteCode);
      setStep('invite');
      toast.success('Session created');
    } catch (error: any) {
      toast.error(error.message || 'Failed to create session');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(inviteCode);
    toast.success('Invite code copied');
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Join my AudioSync session',
        text: `Join my session with code: ${inviteCode}`,
      });
    } else {
      handleCopyCode();
    }
  };

  const handleClose = () => {
    setStep('form');
    setFormData({ name: '', description: '', maxParticipants: 50, genre: '' });
    setInviteCode('');
    onClose();
  };

  const handleContinue = () => {
    handleClose();
    onSuccess?.();
    // Navigate to session if we have the ID
    // navigate(`/sessions/${sessionId}`);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={step === 'form' ? 'Create Session' : 'Session Created'}
      size="md"
    >
      {step === 'form' ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Session Name */}
          <Input
            label="Session Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="My New Session"
            required
            disabled={isLoading}
          />

          {/* Description */}
          <div>
            <label className="block text-sm text-text-secondary mb-2">
              Description (optional)
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="What's this session about?"
              rows={3}
              className="w-full bg-background border border-border rounded-[10px] px-[14px] py-3 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent transition-colors resize-none"
              disabled={isLoading}
            />
          </div>

          {/* Settings (Collapsible) */}
          <details className="group">
            <summary className="cursor-pointer text-sm text-text-secondary hover:text-text-primary transition-colors mb-2">
              Settings
            </summary>
            <div className="mt-4 space-y-4 pl-4 border-l border-border">
              {/* Max Participants */}
              <div>
                <label className="block text-sm text-text-secondary mb-2">
                  Max Participants
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={formData.maxParticipants}
                  onChange={(e) =>
                    setFormData({ ...formData, maxParticipants: parseInt(e.target.value) || 50 })
                  }
                  className="w-full h-11 bg-background border border-border rounded-[10px] px-[14px] text-text-primary focus:outline-none focus:border-accent transition-colors"
                  disabled={isLoading}
                />
              </div>

              {/* Genre */}
              <div>
                <label className="block text-sm text-text-secondary mb-2">
                  Genre (optional)
                </label>
                <select
                  value={formData.genre}
                  onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                  className="w-full h-11 bg-background border border-border rounded-[10px] px-[14px] text-text-primary focus:outline-none focus:border-accent transition-colors"
                  disabled={isLoading}
                >
                  <option value="">Select genre</option>
                  <option value="electronic">Electronic</option>
                  <option value="hip-hop">Hip Hop</option>
                  <option value="rock">Rock</option>
                  <option value="pop">Pop</option>
                  <option value="jazz">Jazz</option>
                  <option value="classical">Classical</option>
                </select>
              </div>
            </div>
          </details>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="ghost" onClick={handleClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isLoading}>
              Create
            </Button>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          {/* Invite Code Display */}
          <div>
            <label className="block text-sm text-text-secondary mb-3">
              Invite Code
            </label>
            <div className="flex items-center gap-3">
              <div className="flex-1 bg-surface-elevated border border-border rounded-lg px-4 py-3">
                <p className="text-2xl font-mono tracking-widest text-text-primary text-center">
                  {inviteCode}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopyCode}
                className="flex-shrink-0"
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Share Button */}
          <Button
            variant="secondary"
            onClick={handleShare}
            className="w-full"
            leftIcon={<Share2 className="w-4 h-4" />}
          >
            Share
          </Button>

          {/* Continue Button */}
          <div className="flex justify-end pt-4">
            <Button variant="primary" onClick={handleContinue}>
              Continue
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
};

export default CreateSessionModal;

