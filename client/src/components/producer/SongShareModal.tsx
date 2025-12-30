import { useState } from 'react';
import { Copy, Share2, Mail, Twitter, Facebook, Link as LinkIcon, Check } from 'lucide-react';
import { Modal, Button, Input } from '../ui';
import { toast } from 'react-hot-toast';
import { cn } from '@/utils/cn';

interface SongShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  song: {
    _id: string;
    title: string;
    audioUrl?: string;
  };
}

/**
 * SongShareModal - Share song modal
 * Calm Tech: Simple sharing options
 */
const SongShareModal = ({ isOpen, onClose, song }: SongShareModalProps) => {
  const [copied, setCopied] = useState(false);
  const shareUrl = `${window.location.origin}/songs/${song._id}`;
  const shareText = `Check out "${song.title}" on AudioSync`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success('Link copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Failed to copy link');
    }
  };

  const handleShare = async (platform: 'native' | 'twitter' | 'facebook' | 'email') => {
    if (platform === 'native' && navigator.share) {
      try {
        await navigator.share({
          title: song.title,
          text: shareText,
          url: shareUrl,
        });
        toast.success('Shared successfully');
      } catch (error: any) {
        if (error.name !== 'AbortError') {
          toast.error('Failed to share');
        }
      }
      return;
    }

    if (platform === 'twitter') {
      const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
      window.open(url, '_blank', 'width=550,height=420');
      return;
    }

    if (platform === 'facebook') {
      const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
      window.open(url, '_blank', 'width=550,height=420');
      return;
    }

    if (platform === 'email') {
      const subject = encodeURIComponent(shareText);
      const body = encodeURIComponent(`Check out this song: ${shareUrl}`);
      window.location.href = `mailto:?subject=${subject}&body=${body}`;
      return;
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Share Song" size="md">
      <div className="space-y-4">
        {/* Share URL */}
        <div>
          <label className="block text-sm text-text-muted mb-2">Share Link</label>
          <div className="flex gap-2">
            <Input
              value={shareUrl}
              readOnly
              className="flex-1 font-mono text-xs"
            />
            <Button
              variant={copied ? 'success' : 'primary'}
              size="sm"
              onClick={handleCopy}
              leftIcon={copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            >
              {copied ? 'Copied' : 'Copy'}
            </Button>
          </div>
        </div>

        {/* Share Options */}
        <div>
          <label className="block text-sm text-text-muted mb-2">Share to</label>
          <div className="grid grid-cols-2 gap-2">
            {navigator.share && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleShare('native')}
                leftIcon={<Share2 className="w-4 h-4" />}
                fullWidth
              >
                Share
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleShare('twitter')}
              leftIcon={<Twitter className="w-4 h-4" />}
              fullWidth
            >
              Twitter
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleShare('facebook')}
              leftIcon={<Facebook className="w-4 h-4" />}
              fullWidth
            >
              Facebook
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleShare('email')}
              leftIcon={<Mail className="w-4 h-4" />}
              fullWidth
            >
              Email
            </Button>
          </div>
        </div>

        {/* Embed Code (optional) */}
        <div>
          <label className="block text-sm text-text-muted mb-2">Embed Code</label>
          <div className="p-3 bg-surface-elevated rounded-md border border-border">
            <code className="text-xs text-text-secondary break-all">
              {`<iframe src="${shareUrl}/embed" width="100%" height="400" frameborder="0"></iframe>`}
            </code>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              const embedCode = `<iframe src="${shareUrl}/embed" width="100%" height="400" frameborder="0"></iframe>`;
              navigator.clipboard.writeText(embedCode);
              toast.success('Embed code copied');
            }}
            leftIcon={<Copy className="w-4 h-4" />}
            className="mt-2"
          >
            Copy Embed Code
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default SongShareModal;

