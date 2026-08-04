import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Plus, Smile, Frown, Meh, Heart, ThermometerSun, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import api from '../../services/api';

const MOODS = [
  { value: 'GREAT', emoji: '😊', label: 'Great', color: '#22c55e' },
  { value: 'GOOD', emoji: '🙂', label: 'Good', color: '#84cc16' },
  { value: 'OKAY', emoji: '😐', label: 'Okay', color: '#eab308' },
  { value: 'BAD', emoji: '😔', label: 'Bad', color: '#f97316' },
  { value: 'TERRIBLE', emoji: '😞', label: 'Terrible', color: '#ef4444' },
];

export default function RecoveryJournalPage() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  const fetchEntries = () => {
    api.get('/patient/journal?limit=50').then(r => setEntries(r.data?.data || []))
      .catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(fetchEntries, []);

  const addEntry = async (entry) => {
    try {
      await api.post('/patient/journal', entry);
      fetchEntries();
      setShowAdd(false);
    } catch (err) {
      console.error('Failed to add entry:', err);
    }
  };

  // Prepare chart data (last 14 entries, reversed for chronological order)
  const chartData = [...entries].reverse().slice(-14).map(e => ({
    date: new Date(e.entry_date).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    pain: e.pain_level ?? 0,
    mood: MOODS.findIndex(m => m.value === e.mood) >= 0 ? 5 - MOODS.findIndex(m => m.value === e.mood) : 3,
  }));

  if (loading) return <div className="flex items-center justify-center h-full"><div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="animate-fade-in p-6 max-w-5xl mx-auto w-full space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Recovery Journal</h1>
          <p className="text-white/50 text-sm mt-1">Track symptoms, mood, and progress daily</p>
        </div>
        <button onClick={() => setShowAdd(true)}
          className="bg-accent hover:bg-accent-light text-[#0D0D0D] font-semibold rounded-xl px-4 py-2.5 flex items-center gap-2 text-sm transition-all shadow-[0_0_15px_rgba(29,158,117,0.3)]"
        >
          <Plus size={16} /> New Entry
        </button>
      </div>

      {/* Trend Charts */}
      {chartData.length >= 3 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-5">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={14} className="text-[#378ADD]" />
              <h3 className="text-sm font-semibold text-white/70">Pain Level Trend</h3>
            </div>
            <ResponsiveContainer width="100%" height={140}>
              <AreaChart data={chartData}>
                <defs><linearGradient id="painGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#E24B4A" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#E24B4A" stopOpacity={0} />
                </linearGradient></defs>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#6b7084' }} />
                <YAxis domain={[0, 10]} tick={{ fontSize: 10, fill: '#6b7084' }} />
                <Tooltip contentStyle={{ background: '#1e2030', border: '1px solid #2e3148', borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="pain" stroke="#E24B4A" fill="url(#painGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-panel p-5">
            <div className="flex items-center gap-2 mb-3">
              <Heart size={14} className="text-accent" />
              <h3 className="text-sm font-semibold text-white/70">Mood Trend</h3>
            </div>
            <ResponsiveContainer width="100%" height={140}>
              <AreaChart data={chartData}>
                <defs><linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1D9E75" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#1D9E75" stopOpacity={0} />
                </linearGradient></defs>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#6b7084' }} />
                <YAxis domain={[0, 5]} tick={{ fontSize: 10, fill: '#6b7084' }} tickFormatter={v => ['😞','😔','😐','🙂','😊',''][v] || ''} />
                <Tooltip contentStyle={{ background: '#1e2030', border: '1px solid #2e3148', borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="mood" stroke="#1D9E75" fill="url(#moodGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>
        </div>
      )}

      {/* Add Entry Modal */}
      <AnimatePresence>
        {showAdd && <JournalEntryModal onSubmit={addEntry} onClose={() => setShowAdd(false)} />}
      </AnimatePresence>

      {/* Entries timeline */}
      {entries.length === 0 ? (
        <div className="glass-panel p-12 text-center">
          <BookOpen className="w-12 h-12 text-white/20 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white/60 mb-2">No entries yet</h3>
          <p className="text-sm text-white/40">Start journaling your recovery to track progress over time</p>
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry, i) => (
            <motion.div key={entry.id || i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
              className="glass-panel p-5"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{MOODS.find(m => m.value === entry.mood)?.emoji || '📝'}</span>
                  <div>
                    <p className="text-sm font-semibold text-white">{new Date(entry.entry_date).toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
                    <p className="text-xs text-white/40">{entry.author_role === 'ONCOLOGIST' ? `Clinician note by ${entry.author_name}` : 'Patient entry'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {entry.pain_level != null && (
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      entry.pain_level <= 3 ? 'bg-green-500/10 text-green-400' :
                      entry.pain_level <= 6 ? 'bg-yellow-500/10 text-yellow-400' : 'bg-red-500/10 text-red-400'
                    }`}>Pain {entry.pain_level}/10</span>
                  )}
                  {entry.mood && (
                    <span className="text-xs px-2 py-1 rounded-full bg-white/5 text-white/50">{MOODS.find(m => m.value === entry.mood)?.label}</span>
                  )}
                </div>
              </div>

              {entry.notes && <p className="text-sm text-white/70 mb-2">{entry.notes}</p>}
              {entry.clinician_notes && (
                <div className="mt-2 p-3 rounded-lg bg-[#378ADD]/5 border border-[#378ADD]/15">
                  <p className="text-xs text-[#378ADD] font-medium mb-1">Clinician Note</p>
                  <p className="text-sm text-white/70">{entry.clinician_notes}</p>
                </div>
              )}

              {Array.isArray(entry.symptoms) && entry.symptoms.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {entry.symptoms.map((s, j) => (
                    <span key={j} className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-xs text-white/50">{s}</span>
                  ))}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function JournalEntryModal({ onSubmit, onClose }) {
  const [form, setForm] = useState({
    mood: '', painLevel: 5, notes: '', symptoms: '',
    isShared: true,
  });

  const SYMPTOM_PRESETS = ['Fatigue', 'Nausea', 'Pain', 'Insomnia', 'Appetite loss', 'Headache', 'Dizziness', 'Numbness', 'Swelling', 'Fever'];
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);

  const toggleSymptom = (s) => {
    setSelectedSymptoms(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  };

  const handleSubmit = () => {
    onSubmit({
      mood: form.mood || null,
      painLevel: form.painLevel,
      notes: form.notes,
      symptoms: selectedSymptoms,
      isShared: form.isShared,
    });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
        className="glass-panel p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto custom-scrollbar"
      >
        <h3 className="text-lg font-semibold mb-5">New Journal Entry</h3>

        {/* Mood selector */}
        <p className="text-xs text-white/50 uppercase tracking-wider mb-2">How are you feeling?</p>
        <div className="flex gap-2 mb-5">
          {MOODS.map(m => (
            <button key={m.value} onClick={() => setForm(f => ({ ...f, mood: m.value }))}
              className={`flex-1 flex flex-col items-center gap-1 p-3 rounded-xl border transition-all ${
                form.mood === m.value ? 'border-accent bg-accent/10' : 'border-white/10 bg-white/5 hover:bg-white/10'
              }`}
            >
              <span className="text-xl">{m.emoji}</span>
              <span className="text-[10px] text-white/50">{m.label}</span>
            </button>
          ))}
        </div>

        {/* Pain level slider */}
        <p className="text-xs text-white/50 uppercase tracking-wider mb-2">Pain level: <span className="text-white font-bold">{form.painLevel}/10</span></p>
        <input type="range" min="0" max="10" value={form.painLevel}
          onChange={e => setForm(f => ({ ...f, painLevel: parseInt(e.target.value) }))}
          className="w-full mb-5 accent-accent" />

        {/* Symptoms */}
        <p className="text-xs text-white/50 uppercase tracking-wider mb-2">Symptoms</p>
        <div className="flex flex-wrap gap-2 mb-5">
          {SYMPTOM_PRESETS.map(s => (
            <button key={s} onClick={() => toggleSymptom(s)}
              className={`px-3 py-1.5 rounded-full text-xs border transition-all ${
                selectedSymptoms.includes(s) ? 'border-accent bg-accent/10 text-accent' : 'border-white/10 text-white/50 hover:text-white'
              }`}
            >{s}</button>
          ))}
        </div>

        {/* Notes */}
        <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
          className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl py-3 px-4 text-sm text-white placeholder-white/30 focus:border-accent/50 focus:outline-none resize-none h-24 mb-4"
          placeholder="How are you feeling today? Any observations..." />

        {/* Share toggle */}
        <label className="flex items-center gap-2 text-sm text-white/60 mb-5 cursor-pointer">
          <input type="checkbox" checked={form.isShared}
            onChange={e => setForm(f => ({ ...f, isShared: e.target.checked }))}
            className="accent-accent" />
          Share with my oncologist
        </label>

        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/60 hover:text-white transition-all text-sm">Cancel</button>
          <button onClick={handleSubmit}
            className="flex-1 py-2.5 rounded-xl bg-accent text-[#0D0D0D] font-semibold text-sm hover:bg-accent-light transition-all"
          >Save Entry</button>
        </div>
      </motion.div>
    </motion.div>
  );
}
