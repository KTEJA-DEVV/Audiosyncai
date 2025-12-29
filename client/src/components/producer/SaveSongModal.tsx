import { useState } from 'react';
import { Modal, Input, Button } from '../ui';
import { toast } from 'react-hot-toast';

interface SelectedElement {
  id: string;
  name: string;
  type: string;
}

interface SaveSongModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (songName: string, elementIds: string[]) => void;
  selectedElements: SelectedElement[];
}

/**
 * SaveSongModal - Save session as song
 * Calm Tech: Simple form, element preview
 */
const SaveSongModal = ({
  isOpen,
  onClose,
  selectedElements,
  onSave,
}: SaveSongModalProps) => {
  const [songName, setSongName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    if (!songName.trim()) {
      toast.error('Please enter a song name');
      return;
    }

    if (selectedElements.length === 0) {
      toast.error('No elements selected');
      return;
    }

    setIsLoading(true);
    try {
      // TODO: Replace with actual API call
      await new Promise((resolve) => setTimeout(resolve, 500));
      onSave?.(songName.trim(), selectedElements.map((e) => e.id));
      toast.success('Song saved');
      onClose();
      setSongName('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to save song');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Save Song"
      size="md"
    >
      <div className="space-y-4">
        {/* Song Name */}
        <Input
          label="Song Name"
          value={songName}
          onChange={(e) => setSongName(e.target.value)}
          placeholder="My New Song"
          required
          disabled={isLoading}
        />

        {/* Selected Elements Preview */}
        <div>
          <label className="block text-sm text-text-secondary mb-2">
            Selected Elements ({selectedElements.length})
          </label>
          <div className="bg-surface-elevated border border-border rounded-lg p-3 max-h-48 overflow-y-auto space-y-2">
            {selectedElements.length === 0 ? (
              <p className="text-sm text-text-muted text-center py-4">
                No elements selected
              </p>
            ) : (
              selectedElements.map((element) => (
                <div
                  key={element.id}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="text-text-primary">{element.name}</span>
                  <span className="text-text-muted text-xs">{element.type}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="ghost" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSave}
            isLoading={isLoading}
            disabled={!songName.trim() || selectedElements.length === 0}
          >
            Save
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default SaveSongModal;

