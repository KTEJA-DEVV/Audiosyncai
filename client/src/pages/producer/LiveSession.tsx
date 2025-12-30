import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import SessionHeader from '@/components/producer/SessionHeader';
import LiveElementsPanel from '@/components/producer/LiveElementsPanel';
import LiveVoteResultsPanel from '@/components/producer/LiveVoteResultsPanel';
import LiveParticipantsPanel from '@/components/producer/LiveParticipantsPanel';
import LiveFeedbackPanel from '@/components/producer/LiveFeedbackPanel';
import SessionControlBar from '@/components/producer/SessionControlBar';
import SaveSongModal from '@/components/producer/SaveSongModal';
import AIInsightsPanel from '@/components/producer/AIInsightsPanel';
import LiveSessionLayout from '@/components/producer/LiveSessionLayout';
import { useProducerSession } from '@/hooks/useProducerSession';
import LoadingState from '@/components/shared/LoadingState';
import ErrorMessage from '@/components/shared/ErrorMessage';
import { EmptyState } from '@/components/ui';
import { validateSessionId } from '@/types/routes';
import NotFound from '@/pages/NotFound';

/**
 * LiveSession - Producer live session interface
 * Calm Tech: 3-column layout, focused on music and votes
 */
const LiveSession = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();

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
  const [playingElementId, setPlayingElementId] = useState<string | null>(null);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [selectedElements, setSelectedElements] = useState<any[]>([]);
  const [isInsightsOpen, setIsInsightsOpen] = useState(false);

  // Use producer session hook
  const {
    session,
    status,
    isLoading,
    error,
    activeUsers,
    voteStats,
    feedbackMessages,
    sentiment,
    startSession,
    pauseSession,
    resumeSession,
    endSession,
    updateElementStatus,
    saveSong,
    updateSessionName,
  } = useProducerSession(sessionId || null);

  // Convert vote stats to vote results format
  const voteResults = useMemo(() => {
    if (!voteStats || voteStats.size === 0) return [];

    return Array.from(voteStats.values()).map((stat: any) => {
      // Calculate upvotes and downvotes from average value
      const upvotes = stat.positiveVotes || 0;
      const downvotes = stat.negativeVotes || 0;
      const netScore = upvotes - downvotes;

      return {
        elementId: stat.elementId,
        elementName: `Element ${stat.elementId}`, // Would need element name from session
        type: 'other' as const, // Would need type from element
        upvotes,
        downvotes,
        netScore,
      };
    });
  }, [voteStats]);

  // Extract keywords from feedback
  const keywords = useMemo(() => {
    // Simple keyword extraction from feedback messages
    const wordCounts: Record<string, number> = {};
    feedbackMessages.forEach((msg: any) => {
      const words = msg.content.toLowerCase().split(/\s+/);
      words.forEach((word: string) => {
        if (word.length > 3) {
          wordCounts[word] = (wordCounts[word] || 0) + 1;
        }
      });
    });
    return Object.entries(wordCounts)
      .map(([word, count]) => ({ word, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [feedbackMessages]);

  // Get elements from session
  const elements = useMemo(() => {
    if (!session?.elements || !Array.isArray(session.elements)) return [];
    
    return session.elements.map((element: any) => ({
      id: element._id || element.id,
      name: element.title || element.name || 'Untitled',
      type: element.category || 'other',
      voteCount: voteStats?.get(element._id || element.id)?.totalVotes || 0,
      isActive: true, // Would need to track active state
    }));
  }, [session, voteStats]);

  // Mock participants (would come from session.participants)
  const participants = useMemo(() => {
    if (!session?.participants) return [];
    return session.participants.map((p: any) => ({
      id: p.userId?.toString() || p.userId,
      username: 'User', // Would need to populate user info
      isOnline: p.isActive || false,
      votesCast: 0, // Would need to calculate
    }));
  }, [session]);

  const hasVotes = voteResults.some((r: any) => r.upvotes > 0 || r.downvotes > 0);

  const handleStart = async () => {
    try {
      await startSession();
    } catch (error) {
      // Error handled by hook
    }
  };

  const handlePause = async () => {
    try {
      await pauseSession();
    } catch (error) {
      // Error handled by hook
    }
  };

  const handleResume = async () => {
    try {
      await resumeSession();
    } catch (error) {
      // Error handled by hook
    }
  };

  const handleEnd = async () => {
    if (window.confirm('Are you sure you want to end this session?')) {
      try {
        await endSession();
        navigate('/dashboard');
      } catch (error) {
        // Error handled by hook
      }
    }
  };

  const handleSaveSong = () => {
    // Get active elements
    const active = elements.filter((e: any) => e.isActive);
    setSelectedElements(active);
    setIsSaveModalOpen(true);
  };

  const handlePlay = (elementId: string) => {
    setPlayingElementId(elementId);
    // TODO: Play audio using useAudioPlayer hook
  };

  const handlePauseElement = () => {
    setPlayingElementId(null);
    // TODO: Pause audio
  };

  const handleSaveSongConfirm = async (songName: string, elementIds: string[]) => {
    try {
      await saveSong(songName, '', elementIds);
      setIsSaveModalOpen(false);
    } catch (error) {
      // Error handled by hook
    }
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

  return (
    <Layout>
      <LiveSessionLayout
        leftPanel={
          <LiveElementsPanel
            elements={elements}
            playingElementId={playingElementId}
            onPlay={handlePlay}
            onPause={handlePauseElement}
            onToggleActive={(id: string) => {
              updateElementStatus(id, 'active');
            }}
          />
        }
        centerPanel={
          <LiveFeedbackPanel
            keywords={keywords}
            messages={feedbackMessages}
            sentiment={sentiment}
          />
        }
        rightPanel={
          <>
            <div className="flex-1 min-h-0">
              <LiveVoteResultsPanel voteResults={voteResults} />
            </div>
            <div className="flex-1 min-h-0 border-t border-border">
              <LiveParticipantsPanel
                participants={participants}
                inviteCode={session.inviteCode || ''}
              />
            </div>
          </>
        }
      >
        {/* Header */}
        <SessionHeader
          sessionName={session.title}
          status={status}
          participantCount={activeUsers || participants.length}
          inviteCode={session.inviteCode || ''}
          hasVotes={hasVotes}
          onNameChange={updateSessionName}
          onStart={handleStart}
          onPause={handlePause}
          onResume={handleResume}
          onEnd={handleEnd}
          onSaveSong={handleSaveSong}
          onToggleInsights={() => setIsInsightsOpen(!isInsightsOpen)}
        />
      </LiveSessionLayout>

      {/* Mobile Control Bar */}
      <SessionControlBar
        isPlaying={status === 'active'}
        onPlayPause={() => {
          if (status === 'active') {
            handlePause();
          } else if (status === 'paused') {
            handleResume();
          } else {
            handleStart();
          }
        }}
        onSaveSong={handleSaveSong}
        onEndSession={handleEnd}
        hasVotes={hasVotes}
      />

      {/* Save Song Modal */}
      <SaveSongModal
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        selectedElements={selectedElements}
        onSave={handleSaveSongConfirm}
      />

      {/* AI Insights Panel */}
      {isInsightsOpen && sessionId && (
        <AIInsightsPanel
          sessionId={sessionId}
        />
      )}
    </Layout>
  );
};

export default LiveSession;
