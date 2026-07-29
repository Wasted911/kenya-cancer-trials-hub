/**
 * Pagination — page controls for navigating results.
 */
export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = [];
  const maxVisible = 5;
  let start = Math.max(1, page - Math.floor(maxVisible / 2));
  let end = Math.min(totalPages, start + maxVisible - 1);

  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  return (
    <div className="flex items-center justify-center gap-1 mt-6" role="navigation" aria-label="Pagination">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="px-3 py-2 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-surface-2 disabled:opacity-30 disabled:cursor-not-allowed transition-smooth"
        aria-label="Previous page"
      >
        ← Prev
      </button>

      {start > 1 && (
        <>
          <button
            onClick={() => onPageChange(1)}
            className="w-9 h-9 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-surface-2 transition-smooth"
          >
            1
          </button>
          {start > 2 && <span className="text-[var(--text-muted)] px-1">…</span>}
        </>
      )}

      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          className={`w-9 h-9 rounded-lg text-sm font-medium transition-smooth ${
            p === page
              ? 'bg-[#1D9E75] text-white'
              : 'text-[var(--text-secondary)] hover:bg-surface-2'
          }`}
          aria-current={p === page ? 'page' : undefined}
        >
          {p}
        </button>
      ))}

      {end < totalPages && (
        <>
          {end < totalPages - 1 && <span className="text-[var(--text-muted)] px-1">…</span>}
          <button
            onClick={() => onPageChange(totalPages)}
            className="w-9 h-9 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-surface-2 transition-smooth"
          >
            {totalPages}
          </button>
        </>
      )}

      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className="px-3 py-2 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-surface-2 disabled:opacity-30 disabled:cursor-not-allowed transition-smooth"
        aria-label="Next page"
      >
        Next →
      </button>
    </div>
  );
}
