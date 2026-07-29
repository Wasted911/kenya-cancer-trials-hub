import { Activity, Bell } from 'lucide-react';

export default function SpatialHeader() {
  return (
    <header className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex gap-4">
      <div className="glass-panel px-6 py-2.5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#1D9E75] to-[#378ADD] flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-[#1D9E75]/20">
          KE
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-white leading-tight">Kenya Cancer Trials</span>
          <span className="text-[10px] text-white/50 leading-tight uppercase tracking-wider">Research Hub</span>
        </div>
      </div>
      
      <div className="glass-panel px-4 py-2.5 flex items-center gap-3">
        <div className="flex items-center gap-2 text-white/80">
          <Activity size={16} className="text-accent" />
          <span className="text-xs font-medium">System Online</span>
        </div>
      </div>
      
      <div className="glass-panel w-12 flex items-center justify-center cursor-pointer hover:bg-white/10 transition-smooth text-white/80">
        <Bell size={18} />
      </div>
    </header>
  );
}
