import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Pill, BookOpen, Users, FlaskConical, ChevronRight, Activity } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const JOURNEY_STAGES = [
  { key: 'INTAKE', label: 'Intake', icon: '📋' },
  { key: 'MATCHED', label: 'Matched', icon: '🔗' },
  { key: 'CONSULTATION', label: 'Consultation', icon: '🩺' },
  { key: 'TREATMENT', label: 'Treatment', icon: '💊' },
  { key: 'RECOVERY', label: 'Recovery', icon: '🌱' },
  { key: 'REMISSION', label: 'Remission', icon: '🎉' },
];

export default function PatientDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [matches, setMatches] = useState([]);
  const [journal, setJournal] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/patient/profile').then(r => r.data?.data).catch(() => null),
      api.get('/patient/matches').then(r => r.data?.data || []).catch(() => []),
      api.get('/patient/journal?limit=5').then(r => r.data?.data || []).catch(() => []),
    ]).then(([p, m, j]) => {
      setProfile(p);
      setMatches(m);
      setJournal(j);
    }).finally(() => setLoading(false));
  }, []);

  const currentStage = profile?.journey_stage || 'INTAKE';
  const currentIdx = JOURNEY_STAGES.findIndex(s => s.key === currentStage);
  const medications = profile?.medications || [];

  if (loading) {
    return <div className="flex items-center justify-center h-full"><div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="animate-fade-in p-6 max-w-6xl mx-auto w-full space-y-6">
      {/* Welcome header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-white/50 text-sm mt-1">Your treatment journey at a glance</p>
        </div>
        <div className="px-3 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-medium">
          {profile?.cancer_type || 'Complete your intake'} {profile?.cancer_stage ? `• Stage ${profile.cancer_stage}` : ''}
        </div>
      </div>

      {/* Journey Tracker */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-6">
        <h2 className="text-sm font-semibold text-white/70 uppercase tracking-wider mb-5">Treatment Journey</h2>
        <div className="flex items-center justify-between relative">
          {/* Progress bar */}
          <div className="absolute top-5 left-8 right-8 h-0.5 bg-white/10" />
          <div className="absolute top-5 left-8 h-0.5 bg-accent transition-all" style={{ width: `${(currentIdx / (JOURNEY_STAGES.length - 1)) * 100}%`, maxWidth: 'calc(100% - 64px)' }} />
          
          {JOURNEY_STAGES.map((stage, i) => {
            const isActive = i === currentIdx;
            const isComplete = i < currentIdx;
            return (
              <div key={stage.key} className="flex flex-col items-center z-10 relative">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg border-2 transition-all ${
                  isActive ? 'border-accent bg-accent/20 shadow-[0_0_15px_rgba(29,158,117,0.4)] scale-110' :
                  isComplete ? 'border-accent bg-accent/10' : 'border-white/10 bg-[#1A1A1A]'
                }`}>
                  {isComplete ? '✓' : stage.icon}
                </div>
                <span className={`text-xs mt-2 font-medium ${isActive ? 'text-accent' : isComplete ? 'text-white/60' : 'text-white/30'}`}>
                  {stage.label}
                </span>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Medications Card */}
        <DashCard to="/patient/medications" icon={Pill} color="#E24B4A" title="Medications"
          count={medications.length} subtitle={`${medications.length} active medications`} delay={0.1} />

        {/* Matches Card */}
        <DashCard to="/patient/matches" icon={Users} color="#1D9E75" title="My Matches"
          count={matches.filter(m => m.match_type === 'ONCOLOGIST').length}
          subtitle={`${matches.filter(m => m.match_type === 'TRIAL').length} eligible trials`} delay={0.15} />

        {/* Recovery Journal Card */}
        <DashCard to="/patient/journal" icon={BookOpen} color="#378ADD" title="Recovery Journal"
          count={journal.length} subtitle="recent entries" delay={0.2} />
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Latest journal entries */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="glass-panel p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#378ADD]" />
              <h3 className="font-semibold text-sm">Recent Journal Entries</h3>
            </div>
            <Link to="/patient/journal" className="text-xs text-accent hover:underline">View all →</Link>
          </div>
          {journal.length === 0 ? (
            <p className="text-white/40 text-sm">No journal entries yet. Start tracking your recovery!</p>
          ) : (
            <div className="space-y-3">
              {journal.slice(0, 3).map((entry, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                  <span className="text-lg">{getMoodEmoji(entry.mood)}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white/80 truncate">{entry.notes || 'No notes'}</p>
                    <p className="text-xs text-white/40">{new Date(entry.entry_date).toLocaleDateString()}</p>
                  </div>
                  {entry.pain_level != null && (
                    <span className={`text-xs px-2 py-0.5 rounded-full ${entry.pain_level <= 3 ? 'bg-green-500/10 text-green-400' : entry.pain_level <= 6 ? 'bg-yellow-500/10 text-yellow-400' : 'bg-red-500/10 text-red-400'}`}>
                      Pain: {entry.pain_level}/10
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Matched Oncologists */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-panel p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4 text-[#E24B4A]" />
              <h3 className="font-semibold text-sm">Matched Oncologists</h3>
            </div>
            <Link to="/patient/matches" className="text-xs text-accent hover:underline">View all →</Link>
          </div>
          {matches.filter(m => m.match_type === 'ONCOLOGIST').length === 0 ? (
            <p className="text-white/40 text-sm">No matches yet. Complete your intake profile to get matched!</p>
          ) : (
            <div className="space-y-3">
              {matches.filter(m => m.match_type === 'ONCOLOGIST').slice(0, 3).map((m, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                  <div className="w-9 h-9 rounded-full bg-accent/10 flex items-center justify-center text-accent font-bold text-sm">
                    {(m.oncologist_name || '?')[0]}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white/90">{m.oncologist_name}</p>
                    <p className="text-xs text-white/40">{m.facility || m.specialisation?.join(', ') || 'Oncologist'}</p>
                  </div>
                  <span className="text-xs font-medium text-accent">{Math.round(m.score * 100)}%</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

function DashCard({ to, icon: Icon, color, title, count, subtitle, delay }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>
      <Link to={to} className="glass-panel p-5 block hover:bg-white/5 transition-all group">
        <div className="flex items-center justify-between mb-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center border border-white/10" style={{ background: `${color}15` }}>
            <Icon size={20} style={{ color }} />
          </div>
          <ChevronRight size={16} className="text-white/20 group-hover:text-accent transition-colors" />
        </div>
        <h3 className="font-semibold text-lg text-white">{count}</h3>
        <p className="text-xs text-white/50 mt-0.5">{subtitle}</p>
        <p className="text-sm font-medium text-white/70 mt-1">{title}</p>
      </Link>
    </motion.div>
  );
}

function getMoodEmoji(mood) {
  const map = { GREAT: '😊', GOOD: '🙂', OKAY: '😐', BAD: '😔', TERRIBLE: '😞' };
  return map[mood] || '📝';
}
