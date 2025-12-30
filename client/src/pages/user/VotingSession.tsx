import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import UserSessionHeader from '@/components/user/UserSessionHeader';
import VotingPanel from '@/components/user/VotingPanel';
import FeedbackButton from '@/components/user/FeedbackButton';
import FeedbackPanel from '@/components/user/FeedbackPanel';
import SessionWaiting from '@/components/user/SessionWaiting';
import SessionPaused from '@/components/user/SessionPaused';
import SessionEnded from '@/components/user/SessionEnded';
import { useVoterSession } from '@/hooks/useVoterSession';
import LoadingState from '@/components/shared/LoadingState';
import ErrorMessage from '@/components/shared/ErrorMessage';
import { EmptyState } from '@/components/ui';
import { validateSessionId } from '@/types/routes';
import NotFound from '@/pages/NotFound';

/**
 * VotingSession - User voting interface
 * Calm Tech: Clean layout, focused on voting
 */
const VotingSession = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'drums' | 'bass' | 'melody' | 'vocals' | 'fx'>('all');

  // Validate session ID
  useEffect(() => {
    if (sessionId && !validateSessionId(sessionId)) {
      // Invalid session ID format, redirect to 404
      navigate('/404', { replace: true });
    }
  }, [sessionId, navigate]);

  // Show 404 if sessionId is invalid
  if (!sessionId || !validateSessionId(sessionId)) {
    return <NotFound />;
  }

  const {
    session,
    status,
    isLoading,
    error,
    activeUsers,
    voteStats,
    feedbackMessages,
    currentVotes,
    castVote,
    sendFeedback,
  } = useVoterSession(sessionId || null);

  // Convert vote stats to Map format
  const voteStatsMap = useMemo(() => {
    const map = new Map<string, { upvotes: number; downvotes: number }>();
    if (voteStats) {
      voteStats.forEach((stat, elementId) => {
        map.set(elementId, {
          upvotes: stat.positiveVotes || 0,
          downvotes: stat.negativeVotes || 0,
        });
      });
    }
    return map;
  }, [voteStats]);

  // Get elements from session
  const elements = useMemo(() => {
    if (!session?.elements || !Array.isArray(session.elements)) return [];
    
    return session.elements.map((element: any) => ({
      id: element._id || element.id,
      name: element.title || element.name || 'Untitled',
      type: element.category || 'other',
      audioUrl: element.audioUrl || '',
      duration: element.duration,
      waveform: element.waveform,
    }));
  }, [session]);

  const handleVote = async (elementId: string, vote: 'up' | 'down') => {
    const voteValue = vote === 'up' ? 1 : -1;
    await castVote(elementId, voteValue);
  };

  const handleFeedbackSubmit = async (content: string) => {
    await sendFeedback(content, 'comment');
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="h-screen flex items-center justify-center">
          <LoadingState variant="spinner" size="lg" message="Loading session..." />
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="h-screen flex items-center justify-center px-4">
          <ErrorMessage message={error} onRetry={() => window.location.reload()} />
        </div>
      </Layout>
    );
  }

  if (!session) {
    return (
      <Layout>
        <div className="h-screen flex items-center justify-center px-4">
          <EmptyState
            title="Session not found"
            description="The session you're looking for doesn't exist or has been deleted."
          />
        </div>
      </Layout>
    );
  }

  // Show waiting state
  if (status === 'waiting') {
    return (
      <Layout>
        <div className="h-screen flex flex-col">
          <UserSessionHeader
            sessionName={session.title}
            status={status}
            participantCount={activeUsers}
          />
          <SessionWaiting
            sessionName={session.title}
            participantCount={activeUsers}
          />
        </div>
      </Layout>
    );
  }

  // Show paused state
  if (status === 'paused') {
    return (
      <Layout>
        <div className="h-screen flex flex-col">
          <UserSessionHeader
            sessionName={session.title}
            status={status}
            participantCount={activeUsers}
          />
          <SessionPaused sessionName={session.title} />
        </div>
      </Layout>
    );
  }

  // Show ended state
  if (status === 'ended') {
    return (
      <Layout>
        <div className="h-screen flex flex-col">
          <UserSessionHeader
            sessionName={session.title}
            status={status}
            participantCount={activeUsers}
          />
          <SessionEnded
            sessionName={session.title}
            totalVotes={currentVotes.size}
          />
        </div>
      </Layout>
    );
  }

  // Active session - show voting interface
  return (
    <Layout>
      <div className="h-screen flex flex-col bg-background">
        {/* Header */}
        <UserSessionHeader
          sessionName={session.title}
          status={status}
          participantCount={activeUsers}
        />

        {/* Main Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Voting Panel */}
          <div className="flex-1 overflow-y-auto px-4 py-6">
            {/* Filter Tabs */}
            <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
              {(['all', 'drums', 'bass', 'melody', 'vocals', 'fx'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setFilter(type)}
                  className={`
                    px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap
                    ${filter === type
                      ? 'bg-accent-muted text-accent'
                      : 'bg-surface text-text-secondary hover:text-text-primary'
                    }
                  `}
                >
                  {type === 'all' ? 'All' : type.charAt(0).toUpperCase() + type.slice(1)}
                </button>
              ))}
            </div>

            {/* Voting Panel */}
            <VotingPanel
              elements={elements}
              voteStats={voteStatsMap}
              currentVotes={currentVotes}
              onVote={handleVote}
              filter={filter}
            />
          </div>

            {/* Feedback Panel (desktop) */}
          <div className="hidden md:block">
            <FeedbackPanel
              messages={feedbackMessages.map((msg) => ({
                id: msg.id,
                userId: msg.userId,
                username: msg.userId, // TODO: Get username from user service
                content: msg.content,
                timestamp: msg.timestamp,
              }))}
              onSubmit={handleFeedbackSubmit}
              isOpen={isFeedbackOpen}
              onClose={() => setIsFeedbackOpen(false)}
            />
          </div>
        </div>

        {/* Feedback Button (mobile) */}
        <div className="md:hidden fixed bottom-20 right-4 z-[1020]">
          <FeedbackButton
            onClick={() => setIsFeedbackOpen(true)}
            feedbackCount={feedbackMessages.length}
          />
        </div>

        {/* Feedback Panel (mobile - overlay) */}
        <div className="md:hidden">
          <FeedbackPanel
            messages={feedbackMessages.map((msg) => ({
              id: msg.id,
              userId: msg.userId,
              username: msg.userId, // TODO: Get username from user service
              content: msg.content,
              timestamp: msg.timestamp,
            }))}
            onSubmit={handleFeedbackSubmit}
            isOpen={isFeedbackOpen}
            onClose={() => setIsFeedbackOpen(false)}
          />
        </div>
      </div>
    </Layout>
  );
};

export default VotingSession;

