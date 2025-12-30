import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, Card } from '@/components/ui';
import { useVoterSession } from '@/hooks/useVoterSession';
import { toast } from 'react-hot-toast';
import { ArrowRight } from 'lucide-react';

/**
 * Join - Join a session with invite code
 * Calm Tech: Simple form, minimal decoration
 */
const Join = () => {
  const navigate = useNavigate();
  const [inviteCode, setInviteCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { fetchSessionByInviteCode } = useVoterSession(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!inviteCode.trim()) {
      toast.error('Please enter an invite code');
      return;
    }

    setIsLoading(true);
    try {
      const session = await fetchSessionByInviteCode(inviteCode.toUpperCase().trim());
      if (session) {
        navigate(`/vote/${session._id}`);
      } else {
        toast.error('Session not found. Please check the invite code.');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to join session');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <Card className="w-full max-w-md" padding="lg">
        <div className="text-center mb-6">
          <h1 className="text-2xl text-text-primary font-display mb-2">
            Join Session
          </h1>
          <p className="text-sm text-text-secondary">
            Enter the invite code to join a live session
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Invite Code"
            placeholder="ABCD1234"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
            maxLength={8}
            autoFocus
            className="text-center text-lg font-mono tracking-widest"
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isLoading}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Join Session
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-xs text-text-muted">
            Don't have an invite code? Ask the producer to share one with you.
          </p>
        </div>
      </Card>
    </div>
  );
};

export default Join;

