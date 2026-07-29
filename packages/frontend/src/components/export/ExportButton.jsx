import { useState } from 'react';
import { downloadExcel, downloadCsv } from '../../services/exportService';

/**
 * ExportButton — triggers Excel or CSV download.
 */
export default function ExportButton() {
  const [loading, setLoading] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const handleExport = async (type) => {
    setLoading(true);
    setShowMenu(false);
    try {
      if (type === 'excel') {
        await downloadExcel();
      } else {
        await downloadCsv();
      }
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        disabled={loading}
        className="px-4 py-2 bg-[#1D9E75] text-white rounded-lg text-sm font-medium hover:bg-[#17845f] disabled:opacity-50 transition-smooth flex items-center gap-2"
      >
        {loading ? (
          <>
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Exporting...
          </>
        ) : (
          <>📥 Export</>
        )}
      </button>

      {showMenu && (
        <div className="absolute right-0 top-full mt-1 bg-surface-2 border border-[var(--border)] rounded-lg shadow-xl z-10 min-w-[160px] animate-fade-in">
          <button
            onClick={() => handleExport('excel')}
            className="w-full px-4 py-2.5 text-left text-sm text-[var(--text-primary)] hover:bg-surface-3 rounded-t-lg transition-smooth"
          >
            📊 Excel (.xlsx)
          </button>
          <button
            onClick={() => handleExport('csv')}
            className="w-full px-4 py-2.5 text-left text-sm text-[var(--text-primary)] hover:bg-surface-3 rounded-b-lg transition-smooth"
          >
            📄 CSV (.csv)
          </button>
        </div>
      )}
    </div>
  );
}
