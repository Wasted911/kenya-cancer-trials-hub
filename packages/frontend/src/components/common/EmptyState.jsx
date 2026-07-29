/**
 * EmptyState — shown when no results match the current filters.
 */
export default function EmptyState({ title = 'No results found', message, onReset }) {
  return (
    <div className="glass-card p-12 text-center animate-fade-in">
      <div className="text-5xl mb-4">🔍</div>
      <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">{title}</h3>
      <p className="text-sm text-[var(--text-secondary)] mb-4 max-w-md mx-auto">
        {message || 'Try adjusting your filters or search query to find what you are looking for.'}
      </p>
      {onReset && (
        <button
          onClick={onReset}
          className="px-4 py-2 bg-surface-3 text-[var(--text-primary)] rounded-lg text-sm font-medium hover:bg-[var(--border)] transition-smooth"
        >
          Clear Filters
        </button>
      )}
    </div>
  );
}
