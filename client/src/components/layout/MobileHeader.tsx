import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../ui';
import { cn } from '@/utils/cn';

interface MobileHeaderProps {
  title: string;
  showBack?: boolean;
  backPath?: string;
  rightAction?: React.ReactNode;
  className?: string;
}

/**
 * MobileHeader - Mobile header with back button
 * Calm Tech: Simple header, essential actions only
 */
const MobileHeader = ({
  title,
  showBack = false,
  backPath,
  rightAction,
  className,
}: MobileHeaderProps) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleBack = () => {
    if (backPath) {
      navigate(backPath);
    } else {
      navigate(-1);
    }
  };

  // Show back button if showBack is true or if we're not on the root path
  const shouldShowBack = showBack || (location.pathname !== '/' && location.pathname !== '/dashboard');

  return (
    <header
      className={cn(
        'bg-surface border-b border-border h-14 px-4 flex items-center justify-between z-[1010] md:hidden',
        className
      )}
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      {/* Left: Back Button */}
      <div className="flex items-center gap-3 flex-shrink-0">
        {shouldShowBack && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="p-0 w-8 h-8 -ml-2"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
        )}
      </div>

      {/* Center: Title */}
      <h1 className="text-md font-medium text-text-primary text-center flex-1 truncate px-2">
        {title}
      </h1>

      {/* Right: Action */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {rightAction}
      </div>
    </header>
  );
};

export default MobileHeader;

