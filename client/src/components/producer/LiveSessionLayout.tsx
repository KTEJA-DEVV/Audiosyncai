import { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface LiveSessionLayoutProps {
  children: ReactNode;
  leftPanel?: ReactNode;
  centerPanel?: ReactNode;
  rightPanel?: ReactNode;
  className?: string;
}

/**
 * LiveSessionLayout - 3-column layout for live session
 * Calm Tech: Clean layout, focused on content
 */
const LiveSessionLayout = ({
  children,
  leftPanel,
  centerPanel,
  rightPanel,
  className,
}: LiveSessionLayoutProps) => {
  return (
    <div className={cn('h-full flex flex-col bg-background', className)}>
      {children}
      
      {/* Main Content - 3 Column Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Elements Panel */}
        {leftPanel && (
          <div className="hidden md:block w-[280px] flex-shrink-0 border-r border-border">
            {leftPanel}
          </div>
        )}

        {/* Center: Main Content */}
        {centerPanel && (
          <div className="flex-1 min-w-0 overflow-hidden">
            {centerPanel}
          </div>
        )}

        {/* Right: Votes + Participants */}
        {rightPanel && (
          <div className="hidden lg:flex w-[320px] flex-shrink-0">
            {rightPanel}
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveSessionLayout;

