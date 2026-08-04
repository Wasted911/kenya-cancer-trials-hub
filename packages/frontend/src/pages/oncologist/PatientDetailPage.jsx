import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, User, Pill, BookOpen, FlaskConical, CheckCircle, XCircle, Send, Stethoscope, MapPin } from 'lucide-react';
import api from '../../services/api';

const MOODS = { GREAT: '😊', GOOD: '🙂', OKAY: '😐', BAD: '😔', TERRIBLE: '😞' };

export default function PatientDetailPage() {
  const { patientId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [noteText, setNoteText] = useState('');
  const [sending, setSending] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchData = () => {
    api.get(`/oncologist/patients/${patientId}`).then(r => setData(r.data?.data))
      .catch(err => console.error(err)).finally(() => setLoading(false));
  };

  useEffect(fetchData, [patientId]);

  const addNote = async () => {
    if (!noteText.trim()) return;
    setSending(true);
    try {
      await api.post(`/oncologist/patients/${patientId}/notes`, { clinicianNotes: noteText });
      setNoteText('');
      fetchData();
    } catch (err) { console.error(err); }
    finally { setSending(false); }
  };

  const updateMatchStatus = async (matchId, status) => {
    setActionLoading(matchId);
    try {
      await api.put(`/oncologist/matches/${matchId}`, { status });
      fetchData();
    } catch (err) { console.error(err); }
    finally { setActionLoading(null); }
  };

  if (loading) return <div className="flex items-center justify-center h-full"><div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" /></div>;
  if (!data) return <div className="p-6 text-center text-white/40">Patient not found or access denied.</div>;

  const { patient, journal, matches } = data;
  const medications = patient?.medications || [];

  return (
    <div className="animate-fade-in p-6 max-w-6xl mx-auto w-full space-y-6">
      {/* Back link */}
      <Link to="/oncologist/patients" className="flex items-center gap-2 text-sm text-white/40 hover:text-accent transition-colors">
        <ArrowLeft size={16} /> Back to Patient List
      </Link>

      {/* Patient header */}
      <div className="glass-panel p-6">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent font-bold text-2xl shrink-0">
            {(patient?.name || '?')[0]}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-white">{patient?.name}</h1>
            <p className="text-sm text-white/50 mt-1">{patient?.email}</p>
            <div className="flex flex-wrap gap-3 mt-3">
              {patient?.cancer_type && (
                <span className="text-xs px-3 py-1 rounded-full bg-[#E24B4A]/10 text-[#E24B4A] border border-[#E24B4A]/20">
                  {patient.cancer_type}
                </span>
              )}
              {patient?.cancer_stage && (
                <span className={`text-xs px-3 py-1 rounded-full border font-medium ${
                  patient.cancer_stage.startsWith('IV') ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                  patient.cancer_stage.startsWith('III') ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                  'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                }`}>Stage {patient.cancer_stage}</span>
              )}
              {patient?.journey_stage && (
                <span className="text-xs px-3 py-1 rounded-full bg-accent/10 text-accent border border-accent/20">
                  {patient.journey_stage}
                </span>
              )}
              {patient?.county && (
                <span className="text-xs text-white/40 flex items-center gap-1"><MapPin size={12} />{patient.county}{patient.city ? `, ${patient.city}` : ''}</span>
              )}
            </div>
          </div>
        </div>

        {/* Biomarkers */}
        {patient?.biomarkers && Object.keys(patient.biomarkers).length > 0 && (
          <div className="mt-4 pt-4 border-t border-white/5">
            <p className="text-xs text-white/40 uppercase tracking-wider mb-2">Biomarkers</p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(patient.biomarkers).map(([k, v]) => (
                <span key={k} className="text-xs px-2 py-1 rounded-lg bg-[#7F77DD]/10 text-[#7F77DD] border border-[#7F77DD]/20">
                  {k}: {v}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Journal & Notes */}
        <div className="lg:col-span-2 space-y-4">
          {/* Add clinical note */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-5">
            <div className="flex items-center gap-2 mb-3">
              <Stethoscope size={16} className="text-[#378ADD]" />
              <h3 className="font-semibold text-sm">Add Clinical Note</h3>
            </div>
            <div className="flex gap-3">
              <textarea value={noteText} onChange={e => setNoteText(e.target.value)}
                className="flex-1 bg-[#1A1A1A] border border-white/10 rounded-xl py-2.5 px-4 text-sm text-white placeholder-white/30 focus:border-accent/50 focus:outline-none resize-none h-20"
                placeholder="Add clinical observations, treatment notes..." />
              <button onClick={addNote} disabled={sending || !noteText.trim()}
                className="self-end bg-accent text-[#0D0D0D] font-semibold px-4 py-2.5 rounded-xl text-sm disabled:opacity-50 hover:bg-accent-light transition-all flex items-center gap-2"
              >
                <Send size={14} /> Send
              </button>
            </div>
          </motion.div>

          {/* Recovery journal */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-panel p-5">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen size={16} className="text-[#378ADD]" />
              <h3 className="font-semibold text-sm">Recovery Journal</h3>
              <span className="text-xs text-white/30 ml-auto">{journal.length} entries</span>
            </div>
            {journal.length === 0 ? (
              <p className="text-white/40 text-sm">No journal entries shared by this patient.</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
                {journal.map((entry, i) => (
                  <div key={entry.id || i} className="p-3 rounded-xl bg-white/5 border border-white/5">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{MOODS[entry.mood] || '📝'}</span>
                        <span className="text-xs text-white/50">{new Date(entry.entry_date).toLocaleDateString()}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-white/30">{entry.author_name}</span>
                      </div>
                      {entry.pain_level != null && (
                        <span className={`text-xs px-2 py-0.5 rounded-full ${entry.pain_level > 6 ? 'bg-red-500/10 text-red-400' : 'bg-white/5 text-white/40'}`}>
                          Pain {entry.pain_level}/10
                        </span>
                      )}
                    </div>
                    {entry.notes && <p className="text-sm text-white/60">{entry.notes}</p>}
                    {entry.clinician_notes && (
                      <div className="mt-2 p-2 rounded-lg bg-[#378ADD]/5 border border-[#378ADD]/10">
                        <p className="text-xs text-[#378ADD]/70">Dr. Note: {entry.clinician_notes}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Right sidebar: Medications & Matches */}
        <div className="space-y-4">
          {/* Medications */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-panel p-5">
            <div className="flex items-center gap-2 mb-3">
              <Pill size={16} className="text-[#E24B4A]" />
              <h3 className="font-semibold text-sm">Medications ({medications.length})</h3>
            </div>
            {medications.length === 0 ? (
              <p className="text-xs text-white/40">No medications recorded.</p>
            ) : (
              <div className="space-y-2">
                {medications.map((med, i) => (
                  <div key={i} className="p-2.5 rounded-lg bg-white/5 border border-white/5">
                    <p className="text-sm font-medium text-white">{med.name}</p>
                    <p className="text-[10px] text-white/40">{med.dosage} · {med.frequency}</p>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Match Actions */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-panel p-5">
            <div className="flex items-center gap-2 mb-3">
              <FlaskConical size={16} className="text-accent" />
              <h3 className="font-semibold text-sm">Match Status</h3>
            </div>
            {matches.length === 0 ? (
              <p className="text-xs text-white/40">No match records.</p>
            ) : (
              <div className="space-y-2">
                {matches.map((m) => (
                  <div key={m.id} className="p-3 rounded-lg bg-white/5 border border-white/5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-white/50">{m.match_type}</span>
                      <span className="text-xs font-medium text-accent">{Math.round(m.score * 100)}%</span>
                    </div>
                    {m.status === 'PENDING' && (
                      <div className="flex gap-2">
                        <button onClick={() => updateMatchStatus(m.id, 'ACCEPTED')} disabled={actionLoading === m.id}
                          className="flex-1 py-1.5 rounded-lg bg-green-500/10 text-green-400 text-xs font-medium hover:bg-green-500/20 transition-all flex items-center justify-center gap-1"
                        ><CheckCircle size={12} /> Accept</button>
                        <button onClick={() => updateMatchStatus(m.id, 'DECLINED')} disabled={actionLoading === m.id}
                          className="flex-1 py-1.5 rounded-lg bg-red-500/10 text-red-400 text-xs font-medium hover:bg-red-500/20 transition-all flex items-center justify-center gap-1"
                        ><XCircle size={12} /> Decline</button>
                      </div>
                    )}
                    {m.status !== 'PENDING' && (
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        m.status === 'ACCEPTED' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                      }`}>{m.status}</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
