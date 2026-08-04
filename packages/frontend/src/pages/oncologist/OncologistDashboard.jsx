import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Stethoscope, Users, Clock, CheckCircle, AlertTriangle, Activity, TrendingUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function OncologistDashboard() {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/oncologist/patients').then(r => setPatients(r.data?.data || []))
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  const pending = patients.filter(p => p.status === 'PENDING');
  const accepted = patients.filter(p => p.status === 'ACCEPTED');
  const stageIV = patients.filter(p => p.cancer_stage?.startsWith('IV'));

  if (loading) return <div className="flex items-center justify-center h-full"><div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="animate-fade-in p-6 max-w-6xl mx-auto w-full space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Welcome, Dr. {user?.name?.split(' ').pop()} 🩺</h1>
          <p className="text-white/50 text-sm mt-1">Your patient management dashboard</p>
        </div>
        <Link to="/oncologist/patients"
          className="bg-white/5 border border-white/10 hover:border-accent/30 text-white/70 hover:text-accent px-4 py-2 rounded-xl text-sm font-medium transition-all"
        >
          View All Patients →
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={Users} color="#1D9E75" label="Total Patients" value={patients.length} />
        <KpiCard icon={Clock} color="#eab308" label="Pending Review" value={pending.length} />
        <KpiCard icon={CheckCircle} color="#22c55e" label="Active Patients" value={accepted.length} />
        <KpiCard icon={AlertTriangle} color="#E24B4A" label="Stage IV Urgent" value={stageIV.length} />
      </div>

      {/* Priority Queue */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-panel p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#E24B4A]" />
            <h3 className="font-semibold">Priority Patient Queue</h3>
          </div>
          <span className="text-xs text-white/40">Sorted by urgency</span>
        </div>

        {patients.length === 0 ? (
          <p className="text-white/40 text-sm text-center py-8">No patients matched to you yet.</p>
        ) : (
          <div className="space-y-3">
            {patients.slice(0, 8).map((p, i) => (
              <Link key={p.match_id || i} to={`/oncologist/patients/${p.patient_id}`}
                className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/15 transition-all group"
              >
                {/* Urgency indicator */}
                <div className={`w-2 h-2 rounded-full shrink-0 ${
                  p.cancer_stage?.startsWith('IV') ? 'bg-red-400 animate-pulse-glow' :
                  p.cancer_stage?.startsWith('III') ? 'bg-orange-400' :
                  p.cancer_stage?.startsWith('II') ? 'bg-yellow-400' : 'bg-green-400'
                }`} />

                <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent font-bold text-sm shrink-0">
                  {(p.patient_name || '?')[0]}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-white group-hover:text-accent transition-colors">{p.patient_name}</p>
                    <StatusPill status={p.status} />
                  </div>
                  <p className="text-xs text-white/40 mt-0.5">
                    {p.cancer_type || 'Unknown'} {p.cancer_stage ? `• Stage ${p.cancer_stage}` : ''}
                    {p.journey_stage ? ` • ${p.journey_stage}` : ''}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-xs font-medium text-accent">{Math.round((p.score || 0) * 100)}% match</p>
                  <p className="text-[10px] text-white/30">{new Date(p.matched_at).toLocaleDateString()}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}

function KpiCard({ icon: Icon, color, label, value }) {
  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center border border-white/10" style={{ background: `${color}15` }}>
          <Icon size={18} style={{ color }} />
        </div>
        <div>
          <p className="text-2xl font-bold text-white">{value}</p>
          <p className="text-xs text-white/50">{label}</p>
        </div>
      </div>
    </motion.div>
  );
}

function StatusPill({ status }) {
  const cfg = {
    PENDING: 'bg-yellow-500/10 text-yellow-400',
    ACCEPTED: 'bg-green-500/10 text-green-400',
    DECLINED: 'bg-red-500/10 text-red-400',
  };
  return (
    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${cfg[status] || cfg.PENDING}`}>
      {status}
    </span>
  );
}
