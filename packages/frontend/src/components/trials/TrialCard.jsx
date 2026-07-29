import { Link } from 'react-router-dom';
import Badge from '../common/Badge';
import { formatPhases, formatDate } from '../../utils/formatters';

/**
 * TrialCard — compact card showing trial summary.
 */
export default function TrialCard({ trial }) {
  return (
    <Link
      to={`/trials/${trial.nctId}`}
      className="glass-card p-5 block hover:border-[#1D9E75]/50 transition-smooth animate-fade-in group"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <Badge status={trial.status} />
        <span className="text-xs text-[var(--text-muted)] font-mono shrink-0">{trial.nctId}</span>
      </div>

      <h3 className="text-sm font-medium text-[var(--text-primary)] mb-2 line-clamp-2 group-hover:text-[#1D9E75] transition-smooth">
        {trial.title}
      </h3>

      <div className="grid grid-cols-2 gap-2 text-xs text-[var(--text-secondary)]">
        <div>
          <span className="text-[var(--text-muted)]">Phase: </span>
          {formatPhases(trial.phases)}
        </div>
        <div>
          <span className="text-[var(--text-muted)]">Start: </span>
          {formatDate(trial.startDate)}
        </div>
        <div className="col-span-2">
          <span className="text-[var(--text-muted)]">Sponsor: </span>
          {trial.sponsorName || 'N/A'}
        </div>
      </div>

      {trial.conditions && trial.conditions.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {trial.conditions.slice(0, 3).map((cond, i) => (
            <span
              key={i}
              className="px-2 py-0.5 bg-surface-3 rounded text-[10px] text-[var(--text-secondary)]"
            >
              {cond}
            </span>
          ))}
          {trial.conditions.length > 3 && (
            <span className="px-2 py-0.5 text-[10px] text-[var(--text-muted)]">
              +{trial.conditions.length - 3} more
            </span>
          )}
        </div>
      )}
    </Link>
  );
}
