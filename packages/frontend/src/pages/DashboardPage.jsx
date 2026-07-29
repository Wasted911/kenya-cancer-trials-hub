import { useAnalytics } from '../hooks/useAnalytics';
import KpiRow from '../components/dashboard/KpiRow';
import StatusChart from '../components/dashboard/StatusChart';
import ConditionsChart from '../components/dashboard/ConditionsChart';
import PhaseChart from '../components/dashboard/PhaseChart';
import SponsorChart from '../components/dashboard/SponsorChart';
import TimelineChart from '../components/dashboard/TimelineChart';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ExportButton from '../components/export/ExportButton';

function LastSyncBadge({ lastSync }) {
  if (!lastSync) return null;
  const when = new Date(lastSync.completed_at);
  const ago  = Math.round((Date.now() - when) / 60000);
  const label = ago < 60
    ? `${ago}m ago`
    : `${Math.round(ago/60)}h ago`;

  return (
    <div style={{
      fontSize: 11, color: 'var(--text-muted)',
      display: 'flex', alignItems: 'center', gap: 5
    }}>
      <span style={{
        width: 7, height: 7, borderRadius: '50%',
        background: lastSync.status === 'SUCCESS' ? '#1D9E75' : '#E24B4A',
        display: 'inline-block'
      }} />
      Live data · synced {label} · {lastSync.records_fetched} trials
    </div>
  );
}

/**
 * DashboardPage — route: /
 * Analytics overview with KPIs and charts.
 */
export default function DashboardPage() {
  const { data: analytics, loading, error } = useAnalytics();

  if (loading) return <LoadingSpinner fullPage />;

  if (error) {
    return (
      <div className="glass-card p-8 text-center animate-fade-in">
        <div className="text-4xl mb-4">⚠️</div>
        <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-2">Failed to load dashboard</h2>
        <p className="text-sm text-[var(--text-secondary)]">{error}</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in w-full flex-1 glass-panel min-h-full">
      {/* Header */}
      <div className="p-6 border-b border-white/10 flex items-center justify-between bg-black/10 rounded-t-3xl">
        <div>
          <h1 className="text-xl font-semibold text-white">Dashboard</h1>
          <p className="text-sm text-white/50 mt-0.5">
            Cancer clinical trials registered for Kenya
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <ExportButton />
          {analytics?.lastSync && <LastSyncBadge lastSync={analytics.lastSync} />}
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-4 relative">
        {/* KPI Row */}
        <KpiRow summary={analytics.summary} />

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <StatusChart data={analytics.statusBreakdown} />
          <PhaseChart data={analytics.phaseBreakdown} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ConditionsChart data={analytics.topConditions} />
          <SponsorChart data={analytics.topSponsors} />
        </div>

        <TimelineChart data={analytics.timeline} />
      </div>
    </div>
  );
}
