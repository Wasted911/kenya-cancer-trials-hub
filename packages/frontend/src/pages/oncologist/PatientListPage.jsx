import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, Users, ChevronRight } from 'lucide-react';
import api from '../../services/api';

export default function PatientListPage() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStage, setFilterStage] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    api.get('/oncologist/patients').then(r => setPatients(r.data?.data || []))
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = patients.filter(p => {
    if (search && !(p.patient_name || '').toLowerCase().includes(search.toLowerCase())) return false;
    if (filterStage && p.cancer_stage !== filterStage) return false;
    if (filterStatus && p.status !== filterStatus) return false;
    return true;
  });

  if (loading) return <div className="flex items-center justify-center h-full"><div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="animate-fade-in p-6 max-w-6xl mx-auto w-full space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Patients</h1>
        <p className="text-white/50 text-sm mt-1">{patients.length} patients assigned to you</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/30 focus:border-accent/50 focus:outline-none"
            placeholder="Search patients..." />
        </div>
        <select value={filterStage} onChange={e => setFilterStage(e.target.value)}
          className="bg-[#1A1A1A] border border-white/10 rounded-xl py-2.5 px-3 text-sm text-white focus:border-accent/50 focus:outline-none"
        >
          <option value="">All Stages</option>
          {['I', 'II', 'IIA', 'IIB', 'III', 'IIIA', 'IIIB', 'IIIC', 'IV'].map(s => <option key={s} value={s}>Stage {s}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="bg-[#1A1A1A] border border-white/10 rounded-xl py-2.5 px-3 text-sm text-white focus:border-accent/50 focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="ACCEPTED">Accepted</option>
          <option value="DECLINED">Declined</option>
        </select>
      </div>

      {/* Patient table */}
      <div className="glass-panel overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-12 h-12 text-white/20 mx-auto mb-4" />
            <p className="text-sm text-white/40">No patients match your filters</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10 text-xs text-white/40 uppercase tracking-wider">
                  <th className="text-left p-4">Patient</th>
                  <th className="text-left p-4">Cancer</th>
                  <th className="text-left p-4">Stage</th>
                  <th className="text-left p-4">Journey</th>
                  <th className="text-left p-4">Match</th>
                  <th className="text-left p-4">Status</th>
                  <th className="p-4"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, i) => (
                  <motion.tr key={p.match_id || i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center text-accent font-bold text-xs">
                          {(p.patient_name || '?')[0]}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{p.patient_name}</p>
                          <p className="text-[10px] text-white/30">{p.patient_email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-sm text-white/70">{p.cancer_type || '—'}</td>
                    <td className="p-4">
                      <StageBadge stage={p.cancer_stage} />
                    </td>
                    <td className="p-4 text-xs text-white/50">{p.journey_stage || '—'}</td>
                    <td className="p-4 text-sm font-medium text-accent">{Math.round((p.score || 0) * 100)}%</td>
                    <td className="p-4">
                      <StatusPill status={p.status} />
                    </td>
                    <td className="p-4">
                      <Link to={`/oncologist/patients/${p.patient_id}`}
                        className="p-2 rounded-lg hover:bg-white/10 text-white/30 hover:text-accent transition-colors inline-flex"
                      >
                        <ChevronRight size={16} />
                      </Link>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StageBadge({ stage }) {
  if (!stage) return <span className="text-white/30 text-xs">—</span>;
  const color = stage.startsWith('IV') ? 'bg-red-500/10 text-red-400 border-red-500/20'
    : stage.startsWith('III') ? 'bg-orange-500/10 text-orange-400 border-orange-500/20'
    : stage.startsWith('II') ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
    : 'bg-green-500/10 text-green-400 border-green-500/20';
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium border ${color}`}>{stage}</span>;
}

function StatusPill({ status }) {
  const cfg = {
    PENDING: 'bg-yellow-500/10 text-yellow-400',
    ACCEPTED: 'bg-green-500/10 text-green-400',
    DECLINED: 'bg-red-500/10 text-red-400',
  };
  return <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${cfg[status] || cfg.PENDING}`}>{status}</span>;
}
