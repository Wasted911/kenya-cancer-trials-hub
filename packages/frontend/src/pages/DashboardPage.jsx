import { useAnalytics } from '../hooks/useAnalytics';
import KpiRow from '../components/dashboard/KpiRow';
import StatusChart from '../components/dashboard/StatusChart';
import ConditionsChart from '../components/dashboard/ConditionsChart';
import PhaseChart from '../components/dashboard/PhaseChart';
import SponsorChart from '../components/dashboard/SponsorChart';
import TimelineChart from '../components/dashboard/TimelineChart';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ExportButton from '../components/export/ExportButton';

/**
 * DashboardPage — route: /
 * Analytics overview with KPIs and charts.
 */
export default function DashboardPage() {
  const { summary, conditions, phases, sponsors, timeline, statusDistribution, loading, error } = useAnalytics();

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
        <ExportButton />
      </div>

      {/* Content */}
      <div className="p-6 space-y-4 relative">
        {/* KPI Row */}
        <KpiRow summary={summary} />

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <StatusChart data={statusDistribution} />
          <PhaseChart data={phases} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ConditionsChart data={conditions} />
          <SponsorChart data={sponsors} />
        </div>

        <TimelineChart data={timeline} />
      </div>
    </div>
  );
}
