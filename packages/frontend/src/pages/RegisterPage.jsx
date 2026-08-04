import { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, Mail, Lock, User, Stethoscope, Shield, Building2, ArrowRight, Loader2, Heart, Microscope } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ROLES = [
  { value: 'PATIENT', label: 'Patient', icon: Heart, color: '#E24B4A', desc: 'Track your treatment journey and find clinical trials' },
  { value: 'ONCOLOGIST', label: 'Oncologist', icon: Stethoscope, color: '#1D9E75', desc: 'Manage patients and review matched treatment plans' },
  { value: 'ADMIN', label: 'Administrator', icon: Shield, color: '#378ADD', desc: 'System administration and device registry' },
];

export default function RegisterPage() {
  const [step, setStep] = useState(1); // 1: role, 2: details
  const [role, setRole] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [profileData, setProfileData] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { user, register } = useAuth();
  const navigate = useNavigate();

  if (user) return <Navigate to="/" replace />;

  const handleRoleSelect = (r) => { setRole(r); setStep(2); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match'); return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters'); return;
    }

    setIsSubmitting(true);
    try {
      const result = await register({
        email: form.email, password: form.password,
        role, name: form.name, profileData,
      });
      const dashPath = role === 'PATIENT' ? '/patient/dashboard'
        : role === 'ONCOLOGIST' ? '/oncologist/dashboard' : '/admin/dashboard';
      navigate(dashPath);
    } catch (err) {
      setError(err?.response?.data?.message || 'Registration failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 relative">
      <div className="absolute inset-0 bg-[#0D0D0D]/40 backdrop-blur-[2px]" />

      <motion.div
        initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-lg relative z-10"
      >
        <div className="glass-panel p-8 relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[150%] h-[150%] bg-accent/5 blur-[100px] rounded-full pointer-events-none" />

          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div key="step1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="text-center mb-8 relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-4">
                    <UserPlus className="text-accent w-8 h-8" />
                  </div>
                  <h1 className="text-2xl font-bold tracking-tight mb-2">Create Account</h1>
                  <p className="text-white/50 text-sm">Select your role to get started</p>
                </div>

                <div className="space-y-3 relative z-10">
                  {ROLES.map((r) => (
                    <button key={r.value} onClick={() => handleRoleSelect(r.value)}
                      className="w-full p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-white/25 hover:bg-white/10 transition-all flex items-center gap-4 text-left group"
                    >
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center border border-white/10" style={{ background: `${r.color}15` }}>
                        <r.icon size={22} style={{ color: r.color }} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-white group-hover:text-accent transition-colors">{r.label}</h3>
                        <p className="text-xs text-white/40 mt-0.5">{r.desc}</p>
                      </div>
                      <ArrowRight size={16} className="text-white/20 group-hover:text-accent transition-colors" />
                    </button>
                  ))}
                </div>

                <div className="mt-6 text-center text-sm text-white/40 relative z-10">
                  Already have an account? <Link to="/login" className="text-accent hover:underline">Sign in</Link>
                </div>
              </motion.div>
            ) : (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                <div className="text-center mb-6 relative z-10">
                  <button onClick={() => setStep(1)} className="text-xs text-white/40 hover:text-accent mb-4 block mx-auto">← Change role</button>
                  <h1 className="text-xl font-bold tracking-tight mb-1">
                    Register as <span className="text-accent">{ROLES.find(r => r.value === role)?.label}</span>
                  </h1>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
                  {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-3 rounded-lg text-center">{error}</div>
                  )}

                  <InputField icon={User} label="Full Name" value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} placeholder="Dr. Sarah Connor" />
                  <InputField icon={Mail} label="Email" type="email" value={form.email} onChange={v => setForm(f => ({ ...f, email: v }))} placeholder="user@hospital.or.ke" />
                  <InputField icon={Lock} label="Password" type="password" value={form.password} onChange={v => setForm(f => ({ ...f, password: v }))} placeholder="Minimum 8 characters" />
                  <InputField icon={Lock} label="Confirm Password" type="password" value={form.confirmPassword} onChange={v => setForm(f => ({ ...f, confirmPassword: v }))} placeholder="Repeat password" />

                  {role === 'PATIENT' && (
                    <div className="grid grid-cols-2 gap-3">
                      <SelectField label="Cancer Type" value={profileData.cancerType || ''} onChange={v => setProfileData(d => ({ ...d, cancerType: v }))}
                        options={['Breast Cancer', 'Cervical Cancer', 'Lung Cancer', 'Prostate Cancer', 'Colorectal Cancer', 'Liver Cancer', 'Leukemia', 'Lymphoma', 'Other']} />
                      <SelectField label="Stage" value={profileData.cancerStage || ''} onChange={v => setProfileData(d => ({ ...d, cancerStage: v }))}
                        options={['I', 'IA', 'IB', 'II', 'IIA', 'IIB', 'III', 'IIIA', 'IIIB', 'IIIC', 'IV']} />
                    </div>
                  )}

                  {role === 'ONCOLOGIST' && (
                    <InputField icon={Building2} label="Facility" value={profileData.facility || ''} onChange={v => setProfileData(d => ({ ...d, facility: v }))} placeholder="Kenyatta National Hospital" />
                  )}

                  <button type="submit" disabled={isSubmitting}
                    className="w-full bg-accent hover:bg-accent-light text-[#0D0D0D] font-semibold rounded-xl py-3 flex items-center justify-center gap-2 transition-all disabled:opacity-70 shadow-[0_0_20px_rgba(29,158,117,0.3)]"
                  >
                    {isSubmitting ? <><Loader2 className="w-5 h-5 animate-spin" /><span>Creating Account...</span></>
                      : <><span>Create Account</span><ArrowRight className="w-4 h-4" /></>}
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

function InputField({ icon: Icon, label, type = 'text', value, onChange, placeholder }) {
  return (
    <div className="space-y-1">
      <label className="text-xs text-white/50 uppercase tracking-wider ml-1">{label}</label>
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Icon className="w-4 h-4 text-white/40 group-focus-within:text-accent transition-colors" />
        </div>
        <input type={type} value={value} onChange={e => onChange(e.target.value)}
          className="w-full bg-[#1A1A1A]/80 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/20 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/50 transition-all"
          placeholder={placeholder} />
      </div>
    </div>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <div className="space-y-1">
      <label className="text-xs text-white/50 uppercase tracking-wider ml-1">{label}</label>
      <select value={value} onChange={e => onChange(e.target.value)}
        className="w-full bg-[#1A1A1A]/80 border border-white/10 rounded-xl py-2.5 px-3 text-sm text-white focus:outline-none focus:border-accent/50 transition-all"
      >
        <option value="">Select...</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}
