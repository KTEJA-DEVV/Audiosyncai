import { useState } from 'react';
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
import { useSessionSocket } from '@/hooks/useSessionSocket';

/**
 * LiveSession - Producer live session interface
 * Calm Tech: 3-column layout, focused on music and votes
 */
const LiveSession = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const [sessionStatus, setSessionStatus] = useState<'waiting' | 'active' | 'paused' | 'ended'>('waiting');
  const [sessionName, setSessionName] = useState('My Session');
  const [playingElementId, setPlayingElementId] = useState<string | null>(null);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [selectedElements, setSelectedElements] = useState<any[]>([]);
  const [isInsightsOpen, setIsInsightsOpen] = useState(false);

  // Mock data - replace with actual API calls
  const [elements] = useState([
    { id: '1', name: 'Kick Drum', type: 'drums', voteCount: 12, isActive: true },
    { id: '2', name: 'Bass Line', type: 'bass', voteCount: 8, isActive: true },
    { id: '3', name: 'Melody', type: 'melody', voteCount: 15, isActive: false },
  ]);

  const [voteResults] = useState([
    { elementId: '1', elementName: 'Kick Drum', type: 'drums', upvotes: 15, downvotes: 3, netScore: 12 },
    { elementId: '2', elementName: 'Bass Line', type: 'bass', upvotes: 10, downvotes: 2, netScore: 8 },
    { elementId: '3', elementName: 'Melody', type: 'melody', upvotes: 18, downvotes: 3, netScore: 15 },
  ]);

  const [participants] = useState([
    { id: '1', username: 'User1', isOnline: true, votesCast: 5 },
    { id: '2', username: 'User2', isOnline: true, votesCast: 3 },
    { id: '3', username: 'User3', isOnline: false, votesCast: 2 },
  ]);

  const [keywords] = useState([
    { word: 'kick', count: 12 },
    { word: 'bass', count: 8 },
    { word: 'love it', count: 6 },
  ]);

  const hasVotes = voteResults.some((r: any) => r.upvotes > 0 || r.downvotes > 0);

  // Use WebSocket hooks
  const { activeUsers } = useSessionSocket(sessionId || null);

  const handleStart = () => {
    setSessionStatus('active');
    // TODO: API call to start session
  };

  const handlePause = () => {
    setSessionStatus('paused');
    // TODO: API call to pause session
  };

  const handleResume = () => {
    setSessionStatus('active');
    // TODO: API call to resume session
  };

  const handleEnd = () => {
    if (window.confirm('Are you sure you want to end this session?')) {
      setSessionStatus('ended');
      // TODO: API call to end session
      navigate('/dashboard');
    }
  };

  const handleSaveSong = () => {
    // Get active elements
    const active = elements.filter((e) => e.isActive);
    setSelectedElements(active);
    setIsSaveModalOpen(true);
  };

  const handlePlay = (elementId: string) => {
    setPlayingElementId(elementId);
    // TODO: Play audio
  };

  const handlePauseElement = () => {
    setPlayingElementId(null);
    // TODO: Pause audio
  };

  return (
    <Layout>
      <div className="h-screen flex flex-col bg-background">
        {/* Header */}
        <SessionHeader
          sessionName={sessionName}
          status={sessionStatus}
          participantCount={activeUsers || participants.length}
          inviteCode="ABCD1234"
          hasVotes={hasVotes}
          onNameChange={setSessionName}
          onStart={handleStart}
          onPause={handlePause}
          onResume={handleResume}
          onEnd={handleEnd}
          onSaveSong={handleSaveSong}
          onToggleInsights={() => setIsInsightsOpen(!isInsightsOpen)}
        />

        {/* Main Content - 3 Column Layout */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left: Elements Panel */}
          <div className="hidden md:block w-[280px] flex-shrink-0">
            <LiveElementsPanel
              elements={elements}
              playingElementId={playingElementId}
              onPlay={handlePlay}
              onPause={handlePauseElement}
              onToggleActive={(id: string) => {
                // TODO: Toggle active state
                console.log('Toggle active:', id);
              }}
            />
          </div>

          {/* Center: Feedback Panel */}
          <div className="flex-1 min-w-0 overflow-hidden">
            <LiveFeedbackPanel
              keywords={keywords}
              messages={[]}
              sentiment={{ positive: 15, negative: 3 }}
            />
          </div>

          {/* Right: Votes + Participants */}
          <div className="hidden lg:flex w-[320px] flex-shrink-0">
            <div className="flex-1 flex flex-col border-l border-border">
              {/* Vote Results */}
              <div className="flex-1 min-h-0">
                <LiveVoteResultsPanel voteResults={voteResults} />
              </div>
              {/* Participants */}
              <div className="flex-1 min-h-0 border-t border-border">
                <LiveParticipantsPanel
                  participants={participants}
                  inviteCode="ABCD1234"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Control Bar */}
        <SessionControlBar
          isPlaying={sessionStatus === 'active'}
          onPlayPause={() => {
            if (sessionStatus === 'active') {
              handlePause();
            } else if (sessionStatus === 'paused') {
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
          onSave={(songName, elementIds) => {
            // TODO: API call to save song
            console.log('Save song:', songName, elementIds);
          }}
        />

        {/* AI Insights Panel */}
        <AIInsightsPanel
          isOpen={isInsightsOpen}
          onClose={() => setIsInsightsOpen(false)}
          insights={[
            {
              id: '1',
              type: 'recommendation',
              title: "Use 'Kick #3' for drums",
              description: '85% approval, highest engagement in category',
              actionLabel: 'Apply',
              onAction: () => console.log('Apply recommendation'),
              onDismiss: () => console.log('Dismiss'),
            },
            {
              id: '2',
              type: 'alert',
              title: 'Low engagement on Melody',
              description: 'Consider switching to a different element',
              onDismiss: () => console.log('Dismiss'),
            },
          ]}
          onRefresh={() => {
            // TODO: Refresh insights
            console.log('Refresh insights');
          }}
        />
      </div>
    </Layout>
  );
};

export default LiveSession;

