import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Pill, Plus, Trash2, Check, Clock, AlertTriangle, Edit2, Save, X } from 'lucide-react';
import api from '../../services/api';

export default function MedicationsPage() {
  const [medications, setMedications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editIdx, setEditIdx] = useState(-1);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/patient/profile').then(r => {
      setMedications(r.data?.data?.medications || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const saveMedications = async (meds) => {
    setSaving(true);
    try {
      await api.put('/patient/medications', { medications: meds });
      setMedications(meds);
    } catch (err) {
      console.error('Failed to save:', err);
    } finally {
      setSaving(false);
    }
  };

  const addMedication = (med) => {
    const updated = [...medications, { ...med, startDate: new Date().toISOString().slice(0, 10), adherence: [] }];
    saveMedications(updated);
    setShowAdd(false);
  };

  const removeMedication = (idx) => {
    saveMedications(medications.filter((_, i) => i !== idx));
  };

  const updateMedication = (idx, data) => {
    const updated = [...medications];
    updated[idx] = { ...updated[idx], ...data };
    saveMedications(updated);
    setEditIdx(-1);
  };

  const toggleAdherence = (medIdx, date) => {
    const updated = [...medications];
    const med = { ...updated[medIdx] };
    med.adherence = med.adherence || [];
    const idx = med.adherence.indexOf(date);
    if (idx >= 0) med.adherence.splice(idx, 1);
    else med.adherence.push(date);
    updated[medIdx] = med;
    saveMedications(updated);
  };

  // Generate last 7 days for adherence tracker
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    return d.toISOString().slice(0, 10);
  });

  if (loading) return <div className="flex items-center justify-center h-full"><div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="animate-fade-in p-6 max-w-5xl mx-auto w-full space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Medications</h1>
          <p className="text-white/50 text-sm mt-1">Manage your prescriptions and track adherence</p>
        </div>
        <button onClick={() => setShowAdd(true)}
          className="bg-accent hover:bg-accent-light text-[#0D0D0D] font-semibold rounded-xl px-4 py-2.5 flex items-center gap-2 text-sm transition-all shadow-[0_0_15px_rgba(29,158,117,0.3)]"
        >
          <Plus size={16} /> Add Medication
        </button>
      </div>

      {/* Add medication modal */}
      <AnimatePresence>
        {showAdd && <AddMedicationModal onAdd={addMedication} onClose={() => setShowAdd(false)} />}
      </AnimatePresence>

      {/* Medications list */}
      {medications.length === 0 ? (
        <div className="glass-panel p-12 text-center">
          <Pill className="w-12 h-12 text-white/20 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white/60 mb-2">No medications added</h3>
          <p className="text-sm text-white/40">Click "Add Medication" to start tracking your prescriptions</p>
        </div>
      ) : (
        <div className="space-y-4">
          {medications.map((med, idx) => (
            <motion.div key={idx} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="glass-panel p-5"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#E24B4A]/10 border border-[#E24B4A]/20 flex items-center justify-center">
                    <Pill size={18} className="text-[#E24B4A]" />
                  </div>
                  <div>
                    {editIdx === idx ? (
                      <EditMedForm med={med} onSave={(d) => updateMedication(idx, d)} onCancel={() => setEditIdx(-1)} />
                    ) : (
                      <>
                        <h3 className="font-semibold text-white">{med.name}</h3>
                        <p className="text-xs text-white/50">{med.dosage} · {med.frequency}</p>
                        {med.notes && <p className="text-xs text-white/40 mt-1">{med.notes}</p>}
                      </>
                    )}
                  </div>
                </div>
                {editIdx !== idx && (
                  <div className="flex items-center gap-2">
                    <button onClick={() => setEditIdx(idx)} className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-colors">
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => removeMedication(idx)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-white/40 hover:text-red-400 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>

              {/* Adherence tracker */}
              <div className="border-t border-white/5 pt-3 mt-3">
                <p className="text-xs text-white/40 mb-2 flex items-center gap-1">
                  <Clock size={12} /> 7-day adherence
                </p>
                <div className="flex gap-2">
                  {last7Days.map(date => {
                    const taken = (med.adherence || []).includes(date);
                    const dayLabel = new Date(date).toLocaleDateString('en', { weekday: 'short' });
                    return (
                      <button key={date} onClick={() => toggleAdherence(idx, date)}
                        className={`flex-1 flex flex-col items-center gap-1 p-2 rounded-lg transition-all ${
                          taken ? 'bg-accent/10 border border-accent/30' : 'bg-white/5 border border-white/5 hover:border-white/15'
                        }`}
                      >
                        <span className="text-[10px] text-white/40">{dayLabel}</span>
                        {taken ? <Check size={14} className="text-accent" /> : <span className="w-3.5 h-3.5 rounded-full border border-white/20" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Start date */}
              <p className="text-[10px] text-white/30 mt-2">Started: {med.startDate || 'N/A'}</p>
            </motion.div>
          ))}
        </div>
      )}

      {saving && (
        <div className="fixed bottom-6 right-6 bg-accent/20 border border-accent/30 text-accent text-sm px-4 py-2 rounded-xl">
          Saving...
        </div>
      )}
    </div>
  );
}

function AddMedicationModal({ onAdd, onClose }) {
  const [form, setForm] = useState({ name: '', dosage: '', frequency: 'Once daily', notes: '' });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
        className="glass-panel p-6 w-full max-w-md"
      >
        <h3 className="text-lg font-semibold mb-4">Add Medication</h3>
        <div className="space-y-3">
          <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl py-2.5 px-4 text-sm text-white placeholder-white/30 focus:border-accent/50 focus:outline-none"
            placeholder="Medication name (e.g. Tamoxifen)" />
          <input value={form.dosage} onChange={e => setForm(f => ({ ...f, dosage: e.target.value }))}
            className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl py-2.5 px-4 text-sm text-white placeholder-white/30 focus:border-accent/50 focus:outline-none"
            placeholder="Dosage (e.g. 20mg)" />
          <select value={form.frequency} onChange={e => setForm(f => ({ ...f, frequency: e.target.value }))}
            className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl py-2.5 px-4 text-sm text-white focus:border-accent/50 focus:outline-none"
          >
            {['Once daily', 'Twice daily', 'Three times daily', 'Weekly', 'Every 2 weeks', 'Monthly', 'As needed'].map(f => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
          <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
            className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl py-2.5 px-4 text-sm text-white placeholder-white/30 focus:border-accent/50 focus:outline-none resize-none h-20"
            placeholder="Notes (e.g. take with food)" />
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/60 hover:text-white transition-all text-sm">Cancel</button>
          <button onClick={() => form.name && onAdd(form)} disabled={!form.name}
            className="flex-1 py-2.5 rounded-xl bg-accent text-[#0D0D0D] font-semibold text-sm disabled:opacity-50 hover:bg-accent-light transition-all"
          >Add Medication</button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function EditMedForm({ med, onSave, onCancel }) {
  const [form, setForm] = useState({ name: med.name, dosage: med.dosage, frequency: med.frequency, notes: med.notes || '' });
  return (
    <div className="flex flex-col gap-2">
      <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
        className="bg-[#1A1A1A] border border-white/10 rounded-lg py-1.5 px-3 text-sm text-white focus:border-accent/50 focus:outline-none" />
      <div className="flex gap-2">
        <input value={form.dosage} onChange={e => setForm(f => ({ ...f, dosage: e.target.value }))}
          className="bg-[#1A1A1A] border border-white/10 rounded-lg py-1.5 px-3 text-sm text-white focus:border-accent/50 focus:outline-none flex-1" placeholder="Dosage" />
        <button onClick={() => onSave(form)} className="p-1.5 rounded-lg bg-accent/20 text-accent hover:bg-accent/30"><Save size={14} /></button>
        <button onClick={onCancel} className="p-1.5 rounded-lg bg-white/10 text-white/60 hover:text-white"><X size={14} /></button>
      </div>
    </div>
  );
}
