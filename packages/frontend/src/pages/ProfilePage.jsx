import { Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogOut, User, Building2, Mail, ShieldCheck, Settings, Activity } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, logout } = useAuth();

  // Protect route
  if (!user) {
    return <Navigate to="/login" replace />;
  }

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
            {/* Background glow */}
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-accent/10 blur-[50px] rounded-full pointer-events-none" />

            <div className="flex flex-col items-center text-center">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-accent/20 to-[#378ADD]/20 border border-white/10 flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(29,158,117,0.15)] relative">
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.name} className="w-full h-full rounded-full object-cover" />
                ) : (
                  <User className="w-10 h-10 text-accent/80" />
                )}
                <div className="absolute bottom-0 right-0 w-6 h-6 bg-[#1A1A1A] rounded-full flex items-center justify-center border border-white/10">
                  <ShieldCheck className="w-3.5 h-3.5 text-accent" />
                </div>
              </div>
              
              <h2 className="text-xl font-bold text-white mb-1">{user.name}</h2>
              <p className="text-accent text-sm font-medium mb-4">{user.role}</p>
              
              <div className="w-full border-t border-white/10 pt-4 space-y-3 text-left">
                <div className="flex items-center gap-3 text-sm text-white/70">
                  <Mail className="w-4 h-4 text-white/40" />
                  <span>{user.email}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-white/70">
                  <Building2 className="w-4 h-4 text-white/40" />
                  <span>{user.facility}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-white/70">
                  <ShieldCheck className="w-4 h-4 text-white/40" />
                  <span>Clearance Level: Alpha</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Column: Activity and Settings */}
        <div className="lg:col-span-2 space-y-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="glass-panel p-6"
          >
            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-white/5">
              <Activity className="w-5 h-5 text-[#378ADD]" />
              <h3 className="font-semibold text-lg">Recent Activity</h3>
            </div>
            
            <div className="space-y-4">
              {[
                { action: 'Reviewed trial protocol', target: 'NCT01234567', time: '2 hours ago' },
                { action: 'Updated patient recruitment status', target: 'NCT07654321', time: 'Yesterday at 14:30' },
                { action: 'Exported analytics report', target: 'Q3 Summary', time: 'Aug 15, 2026' }
              ].map((item, idx) => (
                <div key={idx} className="flex justify-between items-center p-3 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                  <div>
                    <p className="text-sm text-white/90">{item.action} <span className="text-accent font-medium">{item.target}</span></p>
                  </div>
                  <span className="text-xs text-white/40 whitespace-nowrap ml-4">{item.time}</span>
                </div>
              ))}
            </div>
          </motion.div>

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
