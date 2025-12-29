import { ReactNode, useState } from 'react';
import { Menu } from 'lucide-react';
import Sidebar from './Sidebar';
import MobileNavigation from './MobileNavigation';
import Button from '../ui/Button';
import { cn } from '@/utils/cn';

interface LayoutProps {
  children: ReactNode;
}

/**
 * Layout - Main layout wrapper with sidebar
 * Desktop: Sidebar + content area
 * Mobile: Hamburger menu + bottom nav
 */
const Layout = ({ children }: LayoutProps) => {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <Sidebar
        isMobileOpen={isMobileSidebarOpen}
        onMobileClose={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Content */}
      <main
        className={cn(
          'min-h-screen transition-all duration-200',
          'md:ml-[240px]' // Offset for desktop sidebar
        )}
      >
        {/* Mobile Header - Only show when sidebar is closed */}
        {!isMobileSidebarOpen && (
          <div className="md:hidden sticky top-0 z-[1010] bg-surface border-b border-border px-4 py-3 flex items-center justify-between">
            <h1 className="text-lg text-text-primary font-display">AudioSync</h1>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMobileSidebarOpen(true)}
              className="p-0 w-8 h-8 min-h-[44px] min-w-[44px]"
            >
              <Menu className="w-5 h-5" />
            </Button>
          </div>
        )}

        {/* Content */}
        <div className="pb-14 md:pb-0">{children}</div>
      </main>

      {/* Mobile Navigation */}
      <MobileNavigation />
    </div>
  );
};

export default Layout;

