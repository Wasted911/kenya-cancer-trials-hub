import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogOut, User, Building2, Mail, ShieldCheck, Settings, Activity, Stethoscope, Heart, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (!user) return;
    api.get('/auth/me').then(r => setProfile(r.data?.data?.profile))
      .catch(() => {});
  }, [user]);

  if (!user) return <Navigate to="/login" replace />;

  const roleConfig = {
    PATIENT: { icon: Heart, color: '#E24B4A', label: 'Patient' },
    ONCOLOGIST: { icon: Stethoscope, color: '#1D9E75', label: 'Oncologist' },
    ADMIN: { icon: Shield, color: '#378ADD', label: 'Administrator' },
  };
  const rc = roleConfig[user.role] || roleConfig.PATIENT;

  return (
    <div className="h-full flex flex-col p-6 animate-fade-in max-w-5xl mx-auto w-full">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">User Profile</h1>
          <p className="text-white/50 text-sm">Manage your account and preferences</p>
        </div>
        <button
          onClick={logout}
          className="bg-white/5 hover:bg-red-500/10 border border-white/10 hover:border-red-500/30 text-white/70 hover:text-red-400 px-4 py-2 rounded-lg flex items-center gap-2 transition-all text-sm font-medium"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Identity Card */}
        <div className="lg:col-span-1 space-y-6">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="glass-panel p-6 relative overflow-hidden"
          >
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-accent/10 blur-[50px] rounded-full pointer-events-none" />

            <div className="flex flex-col items-center text-center">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-accent/20 to-[#378ADD]/20 border border-white/10 flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(29,158,117,0.15)] relative">
                <User className="w-10 h-10 text-accent/80" />
                <div className="absolute bottom-0 right-0 w-6 h-6 bg-[#1A1A1A] rounded-full flex items-center justify-center border border-white/10">
                  <rc.icon className="w-3.5 h-3.5" style={{ color: rc.color }} />
                </div>
              </div>
              
              <h2 className="text-xl font-bold text-white mb-1">{user.name}</h2>
              <p className="text-sm font-medium mb-4" style={{ color: rc.color }}>{rc.label}</p>
              
              <div className="w-full border-t border-white/10 pt-4 space-y-3 text-left">
                <div className="flex items-center gap-3 text-sm text-white/70">
                  <Mail className="w-4 h-4 text-white/40" />
                  <span>{user.email}</span>
                </div>
                {user.role === 'ONCOLOGIST' && profile?.facility && (
                  <div className="flex items-center gap-3 text-sm text-white/70">
                    <Building2 className="w-4 h-4 text-white/40" />
                    <span>{profile.facility}</span>
                  </div>
                )}
                {user.role === 'PATIENT' && profile?.cancer_type && (
                  <div className="flex items-center gap-3 text-sm text-white/70">
                    <Heart className="w-4 h-4 text-white/40" />
                    <span>{profile.cancer_type} {profile.cancer_stage ? `• Stage ${profile.cancer_stage}` : ''}</span>
                  </div>
                )}
                <div className="flex items-center gap-3 text-sm text-white/70">
                  <ShieldCheck className="w-4 h-4 text-white/40" />
                  <span>Role: {rc.label}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Role-specific info */}
          {user.role === 'PATIENT' && profile && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-panel p-6">
              <div className="flex items-center gap-2 mb-6 pb-4 border-b border-white/5">
                <Heart className="w-5 h-5 text-[#E24B4A]" />
                <h3 className="font-semibold text-lg">Medical Profile</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <InfoItem label="Cancer Type" value={profile.cancer_type} />
                <InfoItem label="Cancer Stage" value={profile.cancer_stage} />
                <InfoItem label="Journey Stage" value={profile.journey_stage} />
                <InfoItem label="Intake Status" value={profile.intake_status} />
                <InfoItem label="County" value={profile.county} />
                <InfoItem label="City" value={profile.city} />
              </div>
              {profile.biomarkers && Object.keys(profile.biomarkers).length > 0 && (
                <div className="mt-4 pt-4 border-t border-white/5">
                  <p className="text-xs text-white/40 mb-2">Biomarkers</p>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(profile.biomarkers).map(([k, v]) => (
                      <span key={k} className="px-2 py-1 rounded-lg bg-[#7F77DD]/10 text-[#7F77DD] border border-[#7F77DD]/20 text-xs">{k}: {v}</span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {user.role === 'ONCOLOGIST' && profile && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-panel p-6">
              <div className="flex items-center gap-2 mb-6 pb-4 border-b border-white/5">
                <Stethoscope className="w-5 h-5 text-accent" />
                <h3 className="font-semibold text-lg">Professional Profile</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <InfoItem label="NPI" value={profile.npi} />
                <InfoItem label="Facility" value={profile.facility} />
                <InfoItem label="Years Experience" value={profile.years_experience} />
                <InfoItem label="Accepting Patients" value={profile.accepting_patients ? 'Yes' : 'No'} />
              </div>
              {profile.specialisation?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-white/5">
                  <p className="text-xs text-white/40 mb-2">Specialisations</p>
                  <div className="flex flex-wrap gap-2">
                    {profile.specialisation.map((s, i) => (
                      <span key={i} className="px-2 py-1 rounded-lg bg-accent/10 text-accent border border-accent/20 text-xs">{s}</span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="glass-panel p-6"
          >
            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-white/5">
              <Settings className="w-5 h-5 text-[#7F77DD]" />
              <h3 className="font-semibold text-lg">System Preferences</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex justify-between items-center cursor-not-allowed opacity-70">
                <div>
                  <h4 className="text-sm font-medium text-white/90">Email Notifications</h4>
                  <p className="text-xs text-white/50 mt-1">Receive updates on watched trials</p>
                </div>
                <div className="w-10 h-6 bg-accent/20 rounded-full flex items-center p-1 border border-accent/30">
                  <div className="w-4 h-4 bg-accent rounded-full translate-x-4" />
                </div>
              </div>
              
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex justify-between items-center cursor-not-allowed opacity-70">
                <div>
                  <h4 className="text-sm font-medium text-white/90">Spatial UI Mode</h4>
                  <p className="text-xs text-white/50 mt-1">Enable advanced 3D visualisations</p>
                </div>
                <div className="w-10 h-6 bg-accent/20 rounded-full flex items-center p-1 border border-accent/30">
                  <div className="w-4 h-4 bg-accent rounded-full translate-x-4" />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function InfoItem({ label, value }) {
  return (
    <div className="p-3 rounded-lg bg-white/5">
      <p className="text-[10px] text-white/40 uppercase tracking-wider">{label}</p>
      <p className="text-sm text-white/80 font-medium mt-0.5">{value || '—'}</p>
    </div>
  );
}
