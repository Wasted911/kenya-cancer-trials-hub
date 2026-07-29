import { useParams, Link } from 'react-router-dom';
import { useTrialDetail } from '../hooks/useTrialDetail';
import Badge from '../components/common/Badge';
import EligibilityPanel from '../components/trials/EligibilityPanel';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { formatPhases, formatDate, formatNumber } from '../utils/formatters';

/**
 * TrialDetailPage — route: /trials/:nctId
 * Full single-trial view with all available fields.
 */
export default function TrialDetailPage() {
  const { nctId } = useParams();
  const { trial, loading, error } = useTrialDetail(nctId);

  if (loading) return <LoadingSpinner fullPage />;

  if (error || !trial) {
    return (
      <div className="glass-card p-8 text-center animate-fade-in">
        <div className="text-4xl mb-4">🔍</div>
        <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-2">Trial not found</h2>
        <p className="text-sm text-[var(--text-secondary)] mb-4">{error || `NCT ID: ${nctId}`}</p>
        <Link to="/trials" className="text-sm text-[#1D9E75] hover:underline">← Back to trials</Link>
      </div>
    );
  }

  // Parse eligibility text into inclusion/exclusion lists
  const eligText    = trial.eligibility_criteria || trial.eligibility || '';
  const inclStart   = eligText.indexOf('Inclusion Criteria:');
  const exclStart   = eligText.indexOf('Exclusion Criteria:');
  const inclusion   = inclStart > -1
    ? eligText.slice(inclStart + 'Inclusion Criteria:'.length, exclStart > -1 ? exclStart : undefined)
    : '';
  const exclusion   = exclStart > -1
    ? eligText.slice(exclStart + 'Exclusion Criteria:'.length)
    : '';

  return (
    <div className="animate-fade-in h-full w-full flex flex-col glass-panel overflow-hidden">
      
      {/* Header */}
      <div className="flex-none p-6 border-b border-white/10 bg-black/10 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/trials" className="text-white/60 hover:text-white transition-smooth bg-white/5 p-2 rounded-lg hover:bg-white/10">
            ← Back
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-white">Trial Details</h1>
            <p className="text-sm text-white/50 mt-0.5">{trial.nct_id || trial.nctId}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {/* Title & Meta */}
        <div className="glass-card p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <Badge status={trial.overall_status || trial.status} />
            <a
              href={`https://clinicaltrials.gov/study/${trial.nct_id || trial.nctId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-mono text-[#378ADD] hover:underline shrink-0"
            >
              View on CT.gov ↗
            </a>
          </div>

          <h1 className="text-lg font-semibold text-white mb-6">{trial.title}</h1>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm bg-black/20 p-4 rounded-xl border border-white/5">
            <div>
              <span className="text-white/40 text-xs block mb-1">Phase</span>
              <span className="text-white/90">{formatPhases(trial.phases)}</span>
            </div>
            <div>
              <span className="text-white/40 text-xs block mb-1">Start Date</span>
              <span className="text-white/90">{formatDate(trial.start_date || trial.startDate)}</span>
            </div>
            <div>
              <span className="text-white/40 text-xs block mb-1">End Date</span>
              <span className="text-white/90">{formatDate(trial.completion_date || trial.endDate)}</span>
            </div>
            <div>
              <span className="text-white/40 text-xs block mb-1">Enrollment</span>
              <span className="text-white/90">{formatNumber(trial.enrollment_count || trial.enrollment)}</span>
            </div>
          </div>
        </div>

        {/* Description */}
        {(trial.brief_summary || trial.description) && (
          <div className="glass-card p-6">
            <h3 className="text-sm font-medium text-white mb-3">Description</h3>
            <p className="text-sm text-white/70 leading-relaxed">{trial.brief_summary || trial.description}</p>
          </div>
        )}

        {/* Sponsor & Study Type */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="glass-card p-6">
            <h3 className="text-sm font-medium text-white mb-2">Sponsor</h3>
            <p className="text-sm text-white/70">{trial.sponsor_name || trial.sponsorName || 'N/A'}</p>
          </div>
          <div className="glass-card p-6">
            <h3 className="text-sm font-medium text-white mb-2">Study Type</h3>
            <p className="text-sm text-white/70">{trial.study_type || trial.studyType || 'N/A'}</p>
          </div>
        </div>

        {/* Conditions */}
        {trial.conditions?.length > 0 && (
          <div className="glass-card p-6">
            <h3 className="text-sm font-medium text-white mb-3">Conditions</h3>
            <div className="flex flex-wrap gap-2">
              {trial.conditions.map((cond, i) => (
                <span key={i} className="px-3 py-1 bg-white/10 rounded-full text-xs text-white/80 border border-white/5">
                  {cond}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Locations */}
        {trial.locations?.length > 0 && (
          <div className="glass-card p-6">
            <h3 className="text-sm font-medium text-white mb-3">Locations in Kenya</h3>
            <div className="space-y-2">
              {trial.locations.map((loc, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-white/70 bg-black/20 p-3 rounded-lg border border-white/5">
                  <span className="text-[#1D9E75]">📍</span>
                  <span className="text-white/90">{loc.facility || 'Unnamed Facility'}</span>
                  {loc.city && <span className="text-white/50">— {loc.city}</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Eligibility */}
        {inclusion && (
          <div className="glass-card p-6">
            <h3 className="text-sm font-medium text-white mb-3">Inclusion criteria</h3>
            <ul className="list-disc pl-5 text-sm text-white/70 space-y-1">
              {inclusion.split('\n').filter(l => l.trim()).map((l, i) => (
                <li key={i}>{l.replace(/^[-*•]\s*/, '')}</li>
              ))}
            </ul>
          </div>
        )}
        {exclusion && (
          <div className="glass-card p-6 mt-4">
            <h3 className="text-sm font-medium text-white mb-3">Exclusion criteria</h3>
            <ul className="list-disc pl-5 text-sm text-white/70 space-y-1">
              {exclusion.split('\n').filter(l => l.trim()).map((l, i) => (
                <li key={i}>{l.replace(/^[-*•]\s*/, '')}</li>
              ))}
            </ul>
          </div>
        )}
        {!inclusion && !exclusion && eligText && (
          <EligibilityPanel text={eligText} />
        )}
      </div>
    </div>
  );
}
