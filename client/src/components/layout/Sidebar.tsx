import { useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Music, History, Settings, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/utils/cn';
import Avatar from '../ui/Avatar';
import Dropdown from '../ui/Dropdown';
import Button from '../ui/Button';

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
}

const navItems: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: <LayoutDashboard className="w-4 h-4" />,
    path: '/dashboard',
  },
  {
    id: 'sessions',
    label: 'Sessions',
    icon: <Music className="w-4 h-4" />,
    path: '/dashboard', // Sessions are managed from dashboard
  },
  {
    id: 'history',
    label: 'Song History',
    icon: <History className="w-4 h-4" />,
    path: '/history',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: <Settings className="w-4 h-4" />,
    path: '/settings',
  },
];

interface SidebarProps {
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
}

/**
 * Sidebar - Calm Tech navigation
 * Desktop: Fixed 240px width
 * Mobile: Overlay with hamburger menu
 */
const Sidebar = ({ isMobileOpen = false, onMobileClose }: SidebarProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const handleNavClick = (path: string) => {
    navigate(path);
    if (onMobileClose) {
      onMobileClose();
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userMenuItems = [
    {
      id: 'profile',
      label: 'Profile',
      onClick: () => {
        navigate('/profile');
        setIsUserMenuOpen(false);
      },
    },
    {
      id: 'logout',
      label: 'Logout',
      onClick: handleLogout,
    },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-[240px] bg-surface border-r border-border flex-col z-[1020]">
        {/* Logo */}
        <div className="p-6 border-b border-border">
          <h1 className="text-lg text-text-primary font-display">AudioSync</h1>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.path)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors duration-200',
                  isActive
                    ? 'bg-accent-muted text-accent'
                    : 'text-text-secondary hover:bg-surface-elevated hover:text-text-primary'
                )}
              >
                <span className={cn('text-text-muted', isActive && 'text-accent')}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer - User */}
        <div className="p-4 border-t border-border">
          <Dropdown
            trigger={
              <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-surface-elevated transition-colors">
                <Avatar
                  src={user?.avatar}
                  name={user?.username || 'User'}
                  size="sm"
                />
                <div className="flex-1 text-left">
                  <p className="text-sm text-text-primary">{user?.username || 'User'}</p>
                  <p className="text-xs text-text-muted">{user?.email}</p>
                </div>
              </button>
            }
            items={userMenuItems}
            align="right"
          />
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {isMobileOpen && (
        <>
          <div
            className="fixed inset-0 bg-background/80 z-[1030] md:hidden"
            onClick={onMobileClose}
          />
          <aside className="fixed left-0 top-0 bottom-0 w-[240px] bg-surface border-r border-border flex-col z-[1040] md:hidden">
            {/* Header with close button */}
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h1 className="text-lg text-text-primary font-display">AudioSync</h1>
              <Button
                variant="ghost"
                size="sm"
                onClick={onMobileClose}
                className="p-0 w-8 h-8"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.path)}
                    className={cn(
                      'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors duration-200',
                      isActive
                        ? 'bg-accent-muted text-accent'
                        : 'text-text-secondary hover:bg-surface-elevated hover:text-text-primary'
                    )}
                  >
                    <span className={cn('text-text-muted', isActive && 'text-accent')}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Footer - User */}
            <div className="p-4 border-t border-border">
              <Dropdown
                trigger={
                  <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-surface-elevated transition-colors">
                    <Avatar
                      src={user?.avatar}
                      name={user?.username || 'User'}
                      size="sm"
                    />
                    <div className="flex-1 text-left">
                      <p className="text-sm text-text-primary">{user?.username || 'User'}</p>
                      <p className="text-xs text-text-muted">{user?.email}</p>
                    </div>
                  </button>
                }
                items={userMenuItems}
                align="right"
              />
            </div>
          </aside>
        </>
      )}
    </>
  );
};

export default Sidebar;

