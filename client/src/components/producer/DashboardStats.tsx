import { Card } from '../ui';

interface StatCard {
  label: string;
  value: number | string;
}

interface DashboardStatsProps {
  stats: {
    activeSessions: number;
    totalSongs: number;
    totalVotes: number;
    participants: number;
  };
}

/**
 * DashboardStats - Stat cards row
 * Calm Tech: No icons, no animations, data speaks for itself
 */
const DashboardStats = ({ stats }: DashboardStatsProps) => {
  const statCards: StatCard[] = [
    {
      label: 'ACTIVE SESSIONS',
      value: stats.activeSessions,
    },
    {
      label: 'TOTAL SONGS',
      value: stats.totalSongs,
    },
    {
      label: 'TOTAL VOTES',
      value: stats.totalVotes,
    },
    {
      label: 'PARTICIPANTS',
      value: stats.participants,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {statCards.map((stat, index) => (
        <Card key={index} variant="default" padding="md" className="p-4">
          <div className="space-y-1">
            <p className="text-xs text-text-muted uppercase tracking-wide">
              {stat.label}
            </p>
            <p className="text-2xl text-text-primary font-display font-semibold">
              {stat.value}
            </p>
          </div>
        </Card>
      ))}
    </div>
  );
};

export default DashboardStats;

