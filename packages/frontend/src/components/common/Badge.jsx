import { STATUS_COLOR_MAP } from '../../utils/constants';
import { formatStatus } from '../../utils/formatters';

/**
 * Badge — coloured status or phase badge with text label.
 */
export default function Badge({ status, className = '' }) {
  const color = STATUS_COLOR_MAP[status] || '#888780';
  const label = formatStatus(status);

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${className}`}
      style={{
        backgroundColor: `${color}20`,
        color: color,
        border: `1px solid ${color}40`,
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ backgroundColor: color }}
        aria-hidden="true"
      />
      {label}
    </span>
  );
}
