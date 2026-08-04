import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, Plus, Search, Edit2, History, ChevronRight, X } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import api from '../../services/api';

const TYPE_COLORS = { LAB_ON_CHIP: '#1D9E75', BIOELECTRONIC: '#378ADD', DIAGNOSTIC: '#7F77DD', THERAPEUTIC: '#E24B4A', MONITORING: '#eab308' };
const STATUS_LABELS = {
  CONCEPT: { label: 'Concept', color: '#6b7084', step: 0 },
  DESIGN: { label: 'Design', color: '#378ADD', step: 1 },
  PRECLINICAL: { label: 'Preclinical', color: '#7F77DD', step: 2 },
  CLINICAL_TRIAL: { label: 'Clinical Trial', color: '#eab308', step: 3 },
  REGULATORY_REVIEW: { label: 'Regulatory Review', color: '#f97316', step: 4 },
  APPROVED: { label: 'Approved', color: '#22c55e', step: 5 },
  POST_MARKET: { label: 'Post-Market', color: '#1D9E75', step: 6 },
  WITHDRAWN: { label: 'Withdrawn', color: '#E24B4A', step: -1 },
};

export default function DeviceRegistryPage() {
  const [devices, setDevices] = useState([]);
  const [stats, setStats] = useState(null);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [auditTrail, setAuditTrail] = useState([]);

  const fetchDevices = () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (filterType) params.set('type', filterType);
    api.get(`/devices?${params}`).then(r => {
      setDevices(r.data?.data || []);
      setTotal(r.data?.total || 0);
    }).catch(() => {}).finally(() => setLoading(false));
  };

  const fetchStats = () => {
    api.get('/devices/stats').then(r => setStats(r.data?.data)).catch(() => {});
  };

  useEffect(() => { fetchDevices(); fetchStats(); }, [search, filterType]);

  const createDevice = async (data) => {
    try {
      await api.post('/devices', data);
      fetchDevices(); fetchStats();
      setShowAdd(false);
    } catch (err) { console.error(err); }
  };

  const viewAudit = async (device) => {
    setSelectedDevice(device);
    try {
      const r = await api.get(`/devices/${device.id}/audit`);
      setAuditTrail(r.data?.data || []);
    } catch { setAuditTrail([]); }
  };

  // Pie chart data
  const pieData = stats?.byStatus?.map(s => ({
    name: STATUS_LABELS[s.regulatory_status]?.label || s.regulatory_status,
    value: parseInt(s.count),
    fill: STATUS_LABELS[s.regulatory_status]?.color || '#6b7084',
  })) || [];

  if (loading) return <div className="flex items-center justify-center h-full"><div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="animate-fade-in p-6 max-w-6xl mx-auto w-full space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Device Registry 🔬</h1>
          <p className="text-white/50 text-sm mt-1">Medical device lifecycle tracking for BIND</p>
        </div>
        <button onClick={() => setShowAdd(true)}
          className="bg-accent hover:bg-accent-light text-[#0D0D0D] font-semibold rounded-xl px-4 py-2.5 flex items-center gap-2 text-sm transition-all shadow-[0_0_15px_rgba(29,158,117,0.3)]"
        >
          <Plus size={16} /> Register Device
        </button>
      </div>

      {/* Stats row */}
      {stats && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel p-5 lg:col-span-1">
            <h3 className="text-xs text-white/50 uppercase tracking-wider mb-3">Lifecycle Distribution</h3>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={2} dataKey="value">
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1e2030', border: '1px solid #2e3148', borderRadius: 8, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <p className="text-white/30 text-sm text-center">No data</p>}
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 }} className="glass-panel p-5 lg:col-span-2">
            <h3 className="text-xs text-white/50 uppercase tracking-wider mb-3">By Device Type</h3>
            <div className="grid grid-cols-2 gap-3">
              {stats.byType?.map(t => (
                <div key={t.device_type} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                  <div className="w-3 h-3 rounded-full" style={{ background: TYPE_COLORS[t.device_type] || '#6b7084' }} />
                  <span className="text-sm text-white/70 flex-1">{t.device_type.replace(/_/g, ' ')}</span>
                  <span className="text-sm font-bold text-white">{t.count}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {/* Search & Filter */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/30 focus:border-accent/50 focus:outline-none"
            placeholder="Search devices..." />
        </div>
        <select value={filterType} onChange={e => setFilterType(e.target.value)}
          className="bg-[#1A1A1A] border border-white/10 rounded-xl py-2.5 px-3 text-sm text-white focus:border-accent/50 focus:outline-none"
        >
          <option value="">All Types</option>
          {Object.keys(TYPE_COLORS).map(t => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
        </select>
      </div>

      {/* Device cards */}
      {devices.length === 0 ? (
        <div className="glass-panel p-12 text-center">
          <Cpu className="w-12 h-12 text-white/20 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white/60 mb-2">No devices registered</h3>
          <p className="text-sm text-white/40">Register your first medical device to start lifecycle tracking</p>
        </div>
      ) : (
        <div className="space-y-3">
          {devices.map((d, i) => (
            <motion.div key={d.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="glass-panel p-5"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center border border-white/10 shrink-0"
                  style={{ background: `${TYPE_COLORS[d.device_type] || '#6b7084'}15` }}
                >
                  <Cpu size={20} style={{ color: TYPE_COLORS[d.device_type] || '#6b7084' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-white">{d.device_name}</h3>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-white/30 font-mono">{d.traceability_id}</span>
                  </div>
                  <p className="text-xs text-white/50">{d.manufacturer || 'Unknown manufacturer'} · {d.device_type.replace(/_/g, ' ')}</p>
                  {d.description && <p className="text-sm text-white/40 mt-1 line-clamp-1">{d.description}</p>}

                  {/* Lifecycle progress */}
                  <div className="mt-3">
                    <LifecycleBar status={d.regulatory_status} />
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => viewAudit(d)} className="p-2 rounded-lg hover:bg-white/10 text-white/30 hover:text-white transition-colors" title="Audit trail">
                    <History size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add modal */}
      <AnimatePresence>{showAdd && <AddDeviceModal onCreate={createDevice} onClose={() => setShowAdd(false)} />}</AnimatePresence>
      
      {/* Audit trail modal */}
      <AnimatePresence>{selectedDevice && (
        <AuditModal device={selectedDevice} trail={auditTrail} onClose={() => setSelectedDevice(null)} />
      )}</AnimatePresence>
    </div>
  );
}

function LifecycleBar({ status }) {
  const stages = ['CONCEPT', 'DESIGN', 'PRECLINICAL', 'CLINICAL_TRIAL', 'REGULATORY_REVIEW', 'APPROVED', 'POST_MARKET'];
  const currentIdx = stages.indexOf(status);
  const s = STATUS_LABELS[status] || STATUS_LABELS.CONCEPT;

  return (
    <div className="flex items-center gap-1">
      {stages.map((stage, i) => (
        <div key={stage} className="flex-1 flex flex-col items-center">
          <div className={`w-full h-1.5 rounded-full transition-all ${
            i <= currentIdx ? '' : 'bg-white/10'
          }`} style={i <= currentIdx ? { background: s.color } : {}} />
          <span className={`text-[8px] mt-1 ${i === currentIdx ? 'font-bold' : 'text-white/20'}`}
            style={i === currentIdx ? { color: s.color } : {}}
          >{STATUS_LABELS[stage]?.label?.split(' ')[0]}</span>
        </div>
      ))}
    </div>
  );
}

function AddDeviceModal({ onCreate, onClose }) {
  const [form, setForm] = useState({
    deviceName: '', deviceType: 'LAB_ON_CHIP', manufacturer: '',
    modelNumber: '', description: '', regulatoryStatus: 'CONCEPT',
    trialNctId: '', countryOfOrigin: 'Kenya',
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
        className="glass-panel p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto custom-scrollbar"
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-semibold">Register Device</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10 text-white/40"><X size={18} /></button>
        </div>
        <div className="space-y-3">
          <input value={form.deviceName} onChange={e => setForm(f => ({ ...f, deviceName: e.target.value }))}
            className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl py-2.5 px-4 text-sm text-white placeholder-white/30 focus:border-accent/50 focus:outline-none"
            placeholder="Device name" />
          <select value={form.deviceType} onChange={e => setForm(f => ({ ...f, deviceType: e.target.value }))}
            className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl py-2.5 px-3 text-sm text-white focus:border-accent/50 focus:outline-none"
          >
            {Object.keys(TYPE_COLORS).map(t => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
          </select>
          <input value={form.manufacturer} onChange={e => setForm(f => ({ ...f, manufacturer: e.target.value }))}
            className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl py-2.5 px-4 text-sm text-white placeholder-white/30 focus:border-accent/50 focus:outline-none"
            placeholder="Manufacturer" />
          <div className="grid grid-cols-2 gap-3">
            <input value={form.modelNumber} onChange={e => setForm(f => ({ ...f, modelNumber: e.target.value }))}
              className="bg-[#1A1A1A] border border-white/10 rounded-xl py-2.5 px-4 text-sm text-white placeholder-white/30 focus:border-accent/50 focus:outline-none"
              placeholder="Model number" />
            <input value={form.countryOfOrigin} onChange={e => setForm(f => ({ ...f, countryOfOrigin: e.target.value }))}
              className="bg-[#1A1A1A] border border-white/10 rounded-xl py-2.5 px-4 text-sm text-white placeholder-white/30 focus:border-accent/50 focus:outline-none"
              placeholder="Country" />
          </div>
          <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl py-2.5 px-4 text-sm text-white placeholder-white/30 focus:border-accent/50 focus:outline-none resize-none h-20"
            placeholder="Device description" />
          <select value={form.regulatoryStatus} onChange={e => setForm(f => ({ ...f, regulatoryStatus: e.target.value }))}
            className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl py-2.5 px-3 text-sm text-white focus:border-accent/50 focus:outline-none"
          >
            {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <input value={form.trialNctId} onChange={e => setForm(f => ({ ...f, trialNctId: e.target.value }))}
            className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl py-2.5 px-4 text-sm text-white placeholder-white/30 focus:border-accent/50 focus:outline-none"
            placeholder="Linked trial NCT ID (optional)" />
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/60 text-sm">Cancel</button>
          <button onClick={() => form.deviceName && onCreate(form)} disabled={!form.deviceName}
            className="flex-1 py-2.5 rounded-xl bg-accent text-[#0D0D0D] font-semibold text-sm disabled:opacity-50"
          >Register</button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function AuditModal({ device, trail, onClose }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
        className="glass-panel p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto custom-scrollbar"
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-lg font-semibold">Audit Trail</h3>
            <p className="text-xs text-white/40">{device.device_name} · {device.traceability_id}</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10 text-white/40"><X size={18} /></button>
        </div>
        {trail.length === 0 ? (
          <p className="text-sm text-white/40 text-center py-8">No audit records found</p>
        ) : (
          <div className="space-y-3">
            {trail.map((entry, i) => (
              <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/5">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-accent">{entry.action}</span>
                  <span className="text-[10px] text-white/30">{new Date(entry.created_at).toLocaleString()}</span>
                </div>
                <p className="text-xs text-white/50">{entry.user_name || 'System'}</p>
                {entry.notes && <p className="text-xs text-white/40 mt-1">{entry.notes}</p>}
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
