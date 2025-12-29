import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Layout from '@/components/layout/Layout';
import DashboardStats from '@/components/producer/DashboardStats';
import SessionsList from '@/components/producer/SessionsList';
import RecentSongsWidget from '@/components/producer/RecentSongsWidget';

/**
 * Dashboard - Producer dashboard page
 * Calm Tech: Clean layout, no decorative elements
 */
const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    activeSessions: 0,
    totalSongs: 0,
    totalVotes: 0,
    participants: 0,
  });
  const [sessions, setSessions] = useState<any[]>([]);
  const [recentSongs, setRecentSongs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // TODO: Replace with actual API calls
    const fetchDashboardData = async () => {
      try {
        // Mock data for now
        setStats({
          activeSessions: 3,
          totalSongs: 12,
          totalVotes: 245,
          participants: 18,
        });

        setSessions([
          {
            id: '1',
            title: 'Electronic Vibes Session',
            createdAt: new Date().toISOString(),
            participantCount: 8,
            status: 'active',
          },
          {
            id: '2',
            title: 'Hip Hop Collaboration',
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            participantCount: 12,
            status: 'ended',
          },
        ]);

        setRecentSongs([
          {
            id: '1',
            name: 'Midnight Dreams',
            tag: 'ELC-001',
            createdAt: new Date().toISOString(),
          },
          {
            id: '2',
            name: 'Urban Flow',
            tag: 'HH-002',
            createdAt: new Date(Date.now() - 86400000).toISOString(),
          },
        ]);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const handleSessionCreated = () => {
    // Refresh sessions list
    // TODO: Refetch sessions
  };

  return (
    <Layout>
      <div className="max-w-[1200px] mx-auto px-4 md:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl text-text-primary font-display mb-1">
            Dashboard
          </h1>
          <p className="text-sm text-text-secondary">
            Welcome back, {user?.username || 'Producer'}
          </p>
        </div>

        {/* Stats Row */}
        <div className="mb-8">
          <DashboardStats stats={stats} />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sessions List - Takes 2 columns */}
          <div className="lg:col-span-2">
            <SessionsList
              sessions={sessions}
              onCreateSession={handleSessionCreated}
            />
          </div>

          {/* Recent Songs Widget - Takes 1 column */}
          <div>
            <RecentSongsWidget songs={recentSongs} />
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;

