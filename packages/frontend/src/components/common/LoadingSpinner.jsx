/**
 * LoadingSpinner — full-page or inline loading indicator.
 */
export default function LoadingSpinner({ fullPage = false, size = 'md' }) {
  const sizeClasses = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  };

  const spinner = (
    <div
      className={`${sizeClasses[size]} rounded-full border-[var(--border)] border-t-[#1D9E75] animate-spin`}
      role="status"
      aria-label="Loading"
    />
  );

  if (fullPage) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          {spinner}
          <p className="text-sm text-[var(--text-muted)]">Loading data...</p>
        </div>
      </div>
    );
  }

  return spinner;
}
