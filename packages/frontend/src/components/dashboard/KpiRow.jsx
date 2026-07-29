import { formatNumber } from '../../utils/formatters';

/**
 * KpiRow — four summary metric cards in a responsive grid.
 */
export default function KpiRow({ summary }) {
  if (!summary) return null;

  const metrics = [
    { label: 'Total Trials', value: summary.total, icon: '🔬', color: '#e4e6f0' },
    { label: 'Recruiting', value: summary.recruiting, icon: '🟢', color: '#1D9E75' },
    { label: 'Completed', value: summary.completed, icon: '🔵', color: '#378ADD' },
    { label: 'Unique Sponsors', value: summary.uniqueSponsors, icon: '🏢', color: '#7F77DD' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {metrics.map(({ label, value, icon, color }) => (
        <div
          key={label}
          className="glass-card p-5 animate-fade-in hover:border-[color:var(--accent)] transition-smooth group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              {label}
            </span>
            <span className="text-lg">{icon}</span>
          </div>
          <p className="text-2xl font-semibold" style={{ color }}>
            {formatNumber(value)}
          </p>
        </div>
      ))}
    </div>
  );
}
