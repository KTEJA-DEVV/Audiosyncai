import { ReactNode } from 'react';
import { useIsMobile } from '@/hooks/useMediaQuery';
import Sidebar from './Sidebar';
import MobileNavigation from './MobileNavigation';
import MobileHeader from './MobileHeader';
import { useLocation, useNavigate } from 'react-router-dom';

interface ResponsiveLayoutProps {
  children: ReactNode;
  title?: string;
  showBackButton?: boolean;
  headerAction?: ReactNode;
}

/**
 * ResponsiveLayout - Adapts layout based on screen size
 * Desktop: Sidebar layout
 * Mobile: Bottom nav + mobile header
 */
const ResponsiveLayout = ({
  children,
  title,
  showBackButton = false,
  headerAction,
}: ResponsiveLayoutProps) => {
  const isMobile = useIsMobile();
  const location = useLocation();
  const navigate = useNavigate();

  if (isMobile) {
    return (
      <div className="flex flex-col min-h-screen bg-background">
        {/* Mobile Header */}
        {(title || showBackButton) && (
          <MobileHeader
            title={title}
            showBackButton={showBackButton}
            onBack={() => navigate(-1)}
            action={headerAction}
          />
        )}

        {/* Content */}
        <main className="flex-1 pb-16 overflow-y-auto">{children}</main>

        {/* Bottom Navigation */}
        <MobileNavigation />
      </div>
    );
  }

  // Desktop layout
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
};

export default ResponsiveLayout;

