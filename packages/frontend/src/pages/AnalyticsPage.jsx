import { useAnalytics } from '../hooks/useAnalytics';
import PhaseChart from '../components/dashboard/PhaseChart';
import SponsorChart from '../components/dashboard/SponsorChart';
import StatusChart from '../components/dashboard/StatusChart';
import ConditionsChart from '../components/dashboard/ConditionsChart';
import TimelineChart from '../components/dashboard/TimelineChart';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ExportButton from '../components/export/ExportButton';

/**
 * AnalyticsPage — route: /analytics
 * Detailed analytics with all charts and a conditions frequency table.
 */
export default function AnalyticsPage() {
  const { summary, conditions, phases, sponsors, statusDistribution, timeline, loading, error } = useAnalytics();

  if (loading) return <LoadingSpinner fullPage />;

  if (error) {
    return (
      <div className="glass-card p-8 text-center animate-fade-in">
        <p className="text-sm text-[#E24B4A]">{error}</p>
      </div>
    );
  }

  // Helper for status indicators in table
  const getStatusColor = (index) => {
    if (index === 0) return 'bg-accent'; // top condition
    if (index < 3) return 'bg-[#378ADD]'; // high
    if (index < 10) return 'bg-[#7F77DD]'; // medium
    return 'bg-white/20'; // low
  };

  return (
    <div className="animate-fade-in h-full w-full flex flex-col bg-[#0D0D0D] overflow-hidden text-white font-sans">
      <div className="flex-none p-6 border-b border-white/5 bg-[#121212] flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Analytics Dashboard</h1>
          <p className="text-sm text-white/40 mt-0.5">Comprehensive view of trial data</p>
        </div>
        <ExportButton />
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 relative">
        
        {/* Top Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#1A1A1A] rounded-xl p-5 border border-white/5 shadow-lg">
            <h3 className="text-xs text-white/50 uppercase tracking-wider mb-2">Total Trials</h3>
            <div className="flex items-end justify-between">
              <span className="text-3xl font-bold">{summary?.totalTrials || summary?.total || 0}</span>
              <span className="text-xs text-accent flex items-center gap-1">↗ Live Data</span>
            </div>
            <p className="text-xs text-white/40 mt-2">All registered trials</p>
          </div>

          <div className="bg-[#1A1A1A] rounded-xl p-5 border border-white/5 shadow-lg">
            <h3 className="text-xs text-white/50 uppercase tracking-wider mb-2">Active Trials</h3>
            <div className="flex items-end justify-between">
              <span className="text-3xl font-bold">{summary?.activeTrials || summary?.recruiting || 0}</span>
              <span className="text-xs text-[#378ADD] flex items-center gap-1">↗ Recruiting</span>
            </div>
            <p className="text-xs text-white/40 mt-2">Currently enrolling patients</p>
          </div>

          <div className="bg-[#1A1A1A] rounded-xl p-5 border border-white/5 shadow-lg">
            <h3 className="text-xs text-white/50 uppercase tracking-wider mb-2">Total Sponsors</h3>
            <div className="flex items-end justify-between">
              <span className="text-3xl font-bold">{summary?.totalSponsors || summary?.uniqueSponsors || 0}</span>
              <span className="text-xs text-[#7F77DD] flex items-center gap-1">↗ Partners</span>
            </div>
            <p className="text-xs text-white/40 mt-2">Unique organizations</p>
          </div>

          <div className="bg-[#1A1A1A] rounded-xl p-5 border border-white/5 shadow-lg">
            <h3 className="text-xs text-white/50 uppercase tracking-wider mb-2">Top Condition</h3>
            <div className="flex items-end justify-between">
              <span className="text-lg font-bold truncate max-w-[150px]">{conditions?.data?.[0]?.condition || 'N/A'}</span>
              <span className="text-xs text-[#BA7517] flex items-center gap-1">{conditions?.data?.[0]?.count || 0} Trials</span>
            </div>
            <p className="text-xs text-white/40 mt-2">Highest frequency focus</p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <TimelineChart data={timeline} />
          <StatusChart data={statusDistribution} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <SponsorChart data={sponsors} />
          <PhaseChart data={phases} />
        </div>

        {/* Full conditions table - "Outline" style */}
        {conditions?.data?.length > 0 && (
          <div className="bg-[#1A1A1A] rounded-xl border border-white/5 shadow-lg mt-4 overflow-hidden">
            <div className="p-4 border-b border-white/5 flex gap-4">
               <button className="text-sm px-3 py-1 bg-white/10 text-white rounded-md">Conditions Outline</button>
               <button className="text-sm px-3 py-1 text-white/50 hover:text-white transition-smooth">Top Sponsors</button>
               <button className="text-sm px-3 py-1 text-white/50 hover:text-white transition-smooth">Locations</button>
            </div>
            <div className="overflow-x-auto max-h-[400px] overflow-y-auto custom-scrollbar">
              <table className="w-full text-sm text-left">
                <thead className="sticky top-0 bg-[#1A1A1A] z-10 border-b border-white/5">
                  <tr className="text-xs text-white/40 uppercase tracking-wider">
                    <th className="py-3 px-6 font-medium">Header</th>
                    <th className="py-3 px-6 font-medium">Condition Name</th>
                    <th className="py-3 px-6 font-medium">Status</th>
                    <th className="py-3 px-6 font-medium">Trial Count</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {conditions.data.map((row, i) => (
                    <tr key={i} className="hover:bg-white/5 transition-smooth group">
                      <td className="py-3 px-6 text-white/30 font-mono text-xs">{i + 1}</td>
                      <td className="py-3 px-6 text-white/90 group-hover:text-white transition-smooth">{row.condition}</td>
                      <td className="py-3 px-6">
                        <div className="flex items-center gap-2">
                           <div className={`w-2 h-2 rounded-full ${getStatusColor(i)}`}></div>
                           <span className="text-white/60 text-xs">Active</span>
                        </div>
                      </td>
                      <td className="py-3 px-6 text-white/80 font-mono">{row.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
