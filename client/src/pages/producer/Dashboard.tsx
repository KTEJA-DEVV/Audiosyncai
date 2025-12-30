import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Layout from '@/components/layout/Layout';
import DashboardStats from '@/components/producer/DashboardStats';
import SessionsList from '@/components/producer/SessionsList';
import RecentSongsWidget from '@/components/producer/RecentSongsWidget';
import { statsService, DashboardStats as DashboardStatsType } from '@/services/statsService';
import { sessionService, Session } from '@/services/sessionService';
import LoadingState from '@/components/shared/LoadingState';
import ErrorMessage from '@/components/shared/ErrorMessage';

/**
 * Dashboard - Producer dashboard page
 * Calm Tech: Clean layout, no decorative elements
 */
const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStatsType>({
    activeSessions: 0,
    totalSessions: 0,
    totalSongs: 0,
    totalVotes: 0,
    participants: 0,
    recentActivity: {
      sessions: 0,
      songs: 0,
    },
    averages: {
      votesPerSession: 0,
    },
  });
  const [sessions, setSessions] = useState<Session[]>([]);
  const [recentSongs, setRecentSongs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Fetch stats and sessions in parallel
      const [statsData, sessionsData] = await Promise.all([
        statsService.getDashboardStats(),
        sessionService.listSessions(1, 10, 'all'),
      ]);

      setStats(statsData);
      setSessions(sessionsData.sessions);

      // TODO: Fetch recent songs when song API is available
      setRecentSongs([]);
    } catch (err: any) {
      console.error('Failed to fetch dashboard data:', err);
      setError(err.response?.data?.error?.message || 'Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const handleSessionCreated = () => {
    // Refresh sessions list
    fetchDashboardData();
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="max-w-[1200px] mx-auto px-4 md:px-8 py-8">
          <LoadingState variant="skeleton" skeletonCount={5} />
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="max-w-[1200px] mx-auto px-4 md:px-8 py-8">
          <ErrorMessage message={error} onRetry={fetchDashboardData} />
        </div>
      </Layout>
    );
  }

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
