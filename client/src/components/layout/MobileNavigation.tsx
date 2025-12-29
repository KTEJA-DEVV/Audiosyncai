import { useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Music, History, Settings } from 'lucide-react';
import { cn } from '@/utils/cn';

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
}

const navItems: NavItem[] = [
  {
    id: 'home',
    label: 'Home',
    icon: <LayoutDashboard className="w-5 h-5" />,
    path: '/dashboard',
  },
  {
    id: 'sessions',
    label: 'Sessions',
    icon: <Music className="w-5 h-5" />,
    path: '/sessions',
  },
  {
    id: 'history',
    label: 'History',
    icon: <History className="w-5 h-5" />,
    path: '/history',
  },
  {
    id: 'profile',
    label: 'Profile',
    icon: <Settings className="w-5 h-5" />,
    path: '/profile',
  },
];

/**
 * MobileNavigation - Bottom navigation bar
 * Fixed bottom, 4 tabs
 * Safe area support for iOS
 */
const MobileNavigation = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 bg-surface border-t border-border h-14 z-[1030] md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex items-center justify-around h-full">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              className={cn(
                'flex flex-col items-center justify-center gap-1 flex-1 h-full transition-colors',
                isActive ? 'text-accent' : 'text-text-muted'
              )}
            >
              {item.icon}
              <span className="text-xs">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileNavigation;

