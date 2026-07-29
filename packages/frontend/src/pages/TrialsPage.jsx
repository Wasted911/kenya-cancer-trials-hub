import { useTrials } from '../hooks/useTrials';
import useStore from '../store';
import TrialCard from '../components/trials/TrialCard';
import TrialSearch from '../components/trials/TrialSearch';
import TrialFilters from '../components/trials/TrialFilters';
import Pagination from '../components/common/Pagination';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import ExportButton from '../components/export/ExportButton';
import { formatNumber } from '../utils/formatters';

/**
 * TrialsPage — route: /trials
 * Searchable, filterable trial list with pagination.
 */
export default function TrialsPage() {
  const { trials, total, page, pageSize, loading, error } = useTrials();
  const setFilter = useStore((s) => s.setFilter);
  const resetFilters = useStore((s) => s.resetFilters);
  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="animate-fade-in h-full w-full flex gap-4 overflow-hidden">
      
      {/* Left Panel: Search & Filters */}
      <div className="w-80 flex-shrink-0 h-full flex flex-col glass-panel overflow-hidden">
        <div className="p-5 border-b border-white/10 bg-black/10">
          <h1 className="text-lg font-semibold text-white">Trials Filter</h1>
          <p className="text-xs text-white/50 mt-1">
            {loading ? 'Loading...' : `${formatNumber(total)} trials found`}
          </p>
        </div>
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <TrialSearch />
          <TrialFilters />
        </div>
      </div>

      {/* Main Panel: Trial List */}
      <div className="flex-1 h-full flex flex-col glass-panel overflow-hidden">
        <div className="p-5 border-b border-white/10 bg-black/10 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-white">Results</h2>
          <ExportButton />
        </div>
        <div className="flex-1 overflow-y-auto p-5 relative">
          {loading ? (
            <LoadingSpinner fullPage />
          ) : error ? (
            <div className="p-8 text-center">
              <p className="text-sm text-[#E24B4A]">{error}</p>
            </div>
          ) : trials.length === 0 ? (
            <EmptyState onReset={resetFilters} />
          ) : (
            <>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {trials.map((trial) => (
                  <TrialCard key={trial.nctId} trial={trial} />
                ))}
              </div>
              <div className="mt-6 border-t border-white/10 pt-4">
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onPageChange={(p) => setFilter('page', p)}
                />
              </div>
            </>
          )}
        </div>
      </div>

    </div>
  );
}
