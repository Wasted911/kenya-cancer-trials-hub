import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Users, Activity, Database, Cpu, RefreshCw, Lock, Unlock, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ users: [], totalUsers: 0 });
  const [deviceStats, setDeviceStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch basic stats — we use the existing analytics endpoint for trial data
    // and construct user stats from available data
    Promise.all([
      api.get('/analytics').then(r => r.data).catch(() => null),
      api.get('/devices/stats').then(r => r.data?.data).catch(() => null),
    ]).then(([analytics, devStats]) => {
      setStats({ analytics });
      setDeviceStats(devStats);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-full"><div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" /></div>;

  const summary = stats.analytics?.summary || {};

  return (
    <div className="animate-fade-in p-6 max-w-6xl mx-auto w-full space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Admin Console 🛡️</h1>
          <p className="text-white/50 text-sm mt-1">System overview and management</p>
        </div>
      </div>

      {/* System KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={Database} color="#1D9E75" label="Total Trials" value={summary.totalTrials || 0} />
        <KpiCard icon={Activity} color="#378ADD" label="Active Trials" value={summary.recruiting || 0} />
        <KpiCard icon={Cpu} color="#7F77DD" label="Devices Registered" value={deviceStats?.total || 0} />
        <KpiCard icon={Users} color="#E24B4A" label="Unique Conditions" value={summary.uniqueConditions || 0} />
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Sync status */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-panel p-6">
          <div className="flex items-center gap-2 mb-4">
            <RefreshCw size={16} className="text-accent" />
            <h3 className="font-semibold text-sm">Data Sync</h3>
          </div>
          {stats.analytics?.lastSync ? (
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Last sync</span>
                <span className="text-white">{new Date(stats.analytics.lastSync.completed_at).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Status</span>
                <span className={stats.analytics.lastSync.status === 'SUCCESS' ? 'text-green-400' : 'text-red-400'}>
                  {stats.analytics.lastSync.status}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Records fetched</span>
                <span className="text-white">{stats.analytics.lastSync.records_fetched}</span>
              </div>
            </div>
          ) : (
            <p className="text-white/40 text-sm">No sync data available</p>
          )}
        </motion.div>

        {/* Device Registry Summary */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-panel p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Cpu size={16} className="text-[#7F77DD]" />
              <h3 className="font-semibold text-sm">Device Registry</h3>
            </div>
            <Link to="/admin/devices" className="text-xs text-accent hover:underline">Manage →</Link>
          </div>
          {deviceStats ? (
            <div className="space-y-2">
              {deviceStats.byType?.map(t => (
                <div key={t.device_type} className="flex justify-between items-center text-sm">
                  <span className="text-white/50">{t.device_type.replace(/_/g, ' ')}</span>
                  <span className="text-white font-medium">{t.count}</span>
                </div>
              ))}
              {(!deviceStats.byType || deviceStats.byType.length === 0) && (
                <p className="text-white/40 text-sm">No devices registered yet</p>
              )}
            </div>
          ) : (
            <p className="text-white/40 text-sm">No device data available</p>
          )}
        </motion.div>
      </div>

      {/* Navigation cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <NavCard to="/admin/devices" icon={Cpu} color="#7F77DD" title="Device Registry" desc="Manage medical devices and lifecycle tracking" />
        <NavCard to="/trials" icon={Activity} color="#1D9E75" title="Clinical Trials" desc="Browse and manage synced trial data" />
        <NavCard to="/analytics" icon={Database} color="#378ADD" title="Analytics" desc="View trial analytics and reports" />
      </div>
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

function NavCard({ to, icon: Icon, color, title, desc }) {
  return (
    <Link to={to}>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-5 hover:bg-white/5 transition-all group cursor-pointer"
      >
        <div className="w-10 h-10 rounded-xl flex items-center justify-center border border-white/10 mb-3" style={{ background: `${color}15` }}>
          <Icon size={18} style={{ color }} />
        </div>
        <h3 className="font-semibold text-white group-hover:text-accent transition-colors">{title}</h3>
        <p className="text-xs text-white/40 mt-1">{desc}</p>
      </motion.div>
    </Link>
  );
}
