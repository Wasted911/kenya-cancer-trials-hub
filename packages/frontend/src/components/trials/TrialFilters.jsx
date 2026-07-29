import useStore from '../../store';
import { STATUS_LABELS } from '../../utils/constants';

/**
 * TrialFilters — status, phase, and sort dropdowns.
 */
export default function TrialFilters() {
  const filters = useStore((s) => s.filters);
  const setFilter = useStore((s) => s.setFilter);
  const resetFilters = useStore((s) => s.resetFilters);

  const hasActiveFilters = filters.status || filters.phase || filters.condition;

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Status filter */}
      <select
        value={filters.status}
        onChange={(e) => setFilter('status', e.target.value)}
        className="bg-surface-2 border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#1D9E75] transition-smooth"
        aria-label="Filter by status"
      >
        <option value="">All Statuses</option>
        {Object.entries(STATUS_LABELS).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>

      {/* Phase filter */}
      <select
        value={filters.phase}
        onChange={(e) => setFilter('phase', e.target.value)}
        className="bg-surface-2 border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#1D9E75] transition-smooth"
        aria-label="Filter by phase"
      >
        <option value="">All Phases</option>
        <option value="EARLY_PHASE1">Early Phase 1</option>
        <option value="PHASE1">Phase 1</option>
        <option value="PHASE2">Phase 2</option>
        <option value="PHASE3">Phase 3</option>
        <option value="PHASE4">Phase 4</option>
      </select>

      {/* Sort */}
      <select
        value={filters.sort}
        onChange={(e) => setFilter('sort', e.target.value)}
        className="bg-surface-2 border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#1D9E75] transition-smooth"
        aria-label="Sort order"
      >
        <option value="start_date">Newest First</option>
        <option value="enrollment">Most Enrolled</option>
        <option value="title">A–Z</option>
      </select>

      {/* Clear button */}
      {hasActiveFilters && (
        <button
          onClick={resetFilters}
          className="px-3 py-2 text-sm text-[#E24B4A] hover:bg-[#E24B4A]/10 rounded-lg transition-smooth"
        >
          Clear Filters
        </button>
      )}
    </div>
  );
}
