import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, FlaskConical, MapPin, Award, CheckCircle, Clock, XCircle } from 'lucide-react';
import api from '../../services/api';

export default function MyMatchesPage() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('oncologists'); // oncologists | trials

  useEffect(() => {
    api.get('/patient/matches').then(r => setMatches(r.data?.data || []))
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  const oncologistMatches = matches.filter(m => m.match_type === 'ONCOLOGIST');
  const trialMatches = matches.filter(m => m.match_type === 'TRIAL');

  if (loading) return <div className="flex items-center justify-center h-full"><div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="animate-fade-in p-6 max-w-5xl mx-auto w-full space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Matches</h1>
        <p className="text-white/50 text-sm mt-1">Oncologists and clinical trials matched to your profile</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <button onClick={() => setTab('oncologists')}
          className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-all ${
            tab === 'oncologists' ? 'bg-accent/20 text-accent border border-accent/30' : 'bg-white/5 text-white/50 border border-white/10 hover:text-white'
          }`}
        >
          <Users size={16} /> Oncologists ({oncologistMatches.length})
        </button>
        <button onClick={() => setTab('trials')}
          className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-all ${
            tab === 'trials' ? 'bg-[#378ADD]/20 text-[#378ADD] border border-[#378ADD]/30' : 'bg-white/5 text-white/50 border border-white/10 hover:text-white'
          }`}
        >
          <FlaskConical size={16} /> Clinical Trials ({trialMatches.length})
        </button>
      </div>

      {tab === 'oncologists' && (
        <div className="space-y-4">
          {oncologistMatches.length === 0 ? (
            <EmptyState icon={Users} text="No oncologist matches yet. Complete your intake to get matched!" />
          ) : (
            oncologistMatches.map((m, i) => (
              <motion.div key={m.id || i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="glass-panel p-5"
              >
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent font-bold text-xl shrink-0">
                    {(m.oncologist_name || '?')[0]}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-semibold text-white text-lg">{m.oncologist_name || 'Unknown'}</h3>
                      <MatchScore score={m.score} />
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs text-white/50 mb-3">
                      {m.facility && <span className="flex items-center gap-1"><MapPin size={12} />{m.facility}</span>}
                      {m.specialisation?.length > 0 && (
                        <span className="flex items-center gap-1"><Award size={12} />{m.specialisation.join(', ')}</span>
                      )}
                    </div>
                    {m.rationale && (
                      <p className="text-sm text-white/60 mb-3 leading-relaxed">{m.rationale}</p>
                    )}
                    <div className="flex items-center gap-2">
                      <StatusBadge status={m.status} />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {tab === 'trials' && (
        <div className="space-y-4">
          {trialMatches.length === 0 ? (
            <EmptyState icon={FlaskConical} text="No eligible clinical trials found yet." />
          ) : (
            trialMatches.map((m, i) => (
              <motion.div key={m.id || i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="glass-panel p-5"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <span className="text-xs text-accent font-mono">{m.trial_nct_id}</span>
                    <h3 className="font-semibold text-white mt-1">{m.rationale || m.trial_nct_id}</h3>
                  </div>
                  <MatchScore score={m.score} />
                </div>
                <StatusBadge status={m.status} />
              </motion.div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function MatchScore({ score }) {
  const pct = Math.round((score || 0) * 100);
  const color = pct >= 80 ? '#22c55e' : pct >= 60 ? '#eab308' : '#f97316';
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-16 h-1.5 rounded-full bg-white/10 overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="text-xs font-bold" style={{ color }}>{pct}%</span>
    </div>
  );
}

function StatusBadge({ status }) {
  const cfg = {
    PENDING: { icon: Clock, text: 'Pending Review', cls: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' },
    ACCEPTED: { icon: CheckCircle, text: 'Accepted', cls: 'bg-green-500/10 text-green-400 border-green-500/20' },
    DECLINED: { icon: XCircle, text: 'Declined', cls: 'bg-red-500/10 text-red-400 border-red-500/20' },
    EXPIRED: { icon: Clock, text: 'Expired', cls: 'bg-white/5 text-white/40 border-white/10' },
  };
  const c = cfg[status] || cfg.PENDING;
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${c.cls}`}>
      <c.icon size={12} /> {c.text}
    </span>
  );
}

function EmptyState({ icon: Icon, text }) {
  return (
    <div className="glass-panel p-12 text-center">
      <Icon className="w-12 h-12 text-white/20 mx-auto mb-4" />
      <p className="text-sm text-white/40">{text}</p>
    </div>
  );
}
