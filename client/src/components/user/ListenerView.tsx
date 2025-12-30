import { useState } from 'react';
import { Card, Button } from '../ui';
import VoteButton from './VoteButton';
import AudioPlayer from '../audio/AudioPlayer';

interface Element {
  id: string;
  name: string;
  type: 'drums' | 'bass' | 'melody' | 'vocals' | 'fx';
  audioUrl: string;
  upvotes: number;
  downvotes: number;
  isActive: boolean;
}

interface ListenerViewProps {
  elements: Element[];
  sessionId: string;
  onVote: (elementId: string, vote: 'up' | 'down') => void;
}

/**
 * ListenerView - Main view for listeners/voters
 * Calm Tech: Clean, focused voting interface
 */
const ListenerView = ({ elements, sessionId, onVote }: ListenerViewProps) => {
  const [selectedElement, setSelectedElement] = useState<string | null>(null);

  const groupedElements = elements.reduce((acc, element) => {
    if (!acc[element.type]) {
      acc[element.type] = [];
    }
    acc[element.type].push(element);
    return acc;
  }, {} as Record<string, Element[]>);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl text-text-primary font-display mb-6">
        Vote on Elements
      </h1>

      <div className="space-y-8">
        {Object.entries(groupedElements).map(([type, typeElements]) => (
          <div key={type}>
            <h2 className="text-sm text-text-muted uppercase tracking-wide mb-4">
              {type}
            </h2>
            <div className="space-y-3">
              {typeElements.map((element) => (
                <Card
                  key={element.id}
                  variant="interactive"
                  padding="md"
                  className="hover:border-accent transition-colors"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-base text-text-primary font-medium mb-2">
                        {element.name}
                      </h3>
                      {selectedElement === element.id && (
                        <div className="mt-3">
                          <AudioPlayer
                            audioUrl={element.audioUrl}
                            className="w-full"
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setSelectedElement(
                            selectedElement === element.id ? null : element.id
                          )
                        }
                      >
                        {selectedElement === element.id ? 'Hide' : 'Preview'}
                      </Button>
                      <VoteButton
                        elementId={element.id}
                        upvotes={element.upvotes}
                        downvotes={element.downvotes}
                        onVote={onVote}
                      />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ListenerView;

