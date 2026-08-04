import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FlaskConical, LineChart, Map, Info, User, Heart, Pill, BookOpen, Users, Stethoscope, Shield, Cpu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function SpatialSidebar() {
  const { user } = useAuth();
  const role = user?.role;

  // Build links based on role
  const links = [];

  if (role === 'PATIENT') {
    links.push(
      { to: '/patient/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
      { to: '/patient/matches', label: 'My Matches', icon: <Heart size={20} /> },
      { to: '/patient/medications', label: 'Medications', icon: <Pill size={20} /> },
      { to: '/patient/journal', label: 'Journal', icon: <BookOpen size={20} /> },
    );
  } else if (role === 'ONCOLOGIST') {
    links.push(
      { to: '/oncologist/dashboard', label: 'Dashboard', icon: <Stethoscope size={20} /> },
      { to: '/oncologist/patients', label: 'My Patients', icon: <Users size={20} /> },
    );
  } else if (role === 'ADMIN') {
    links.push(
      { to: '/admin/dashboard', label: 'Dashboard', icon: <Shield size={20} /> },
      { to: '/admin/devices', label: 'Devices', icon: <Cpu size={20} /> },
    );
  } else {
    // Guest / not logged in
    links.push(
      { to: '/', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    );
  }

  // Common links for everyone
  links.push(
    { to: '/trials', label: 'Trials', icon: <FlaskConical size={20} /> },
    { to: '/analytics', label: 'Analytics', icon: <LineChart size={20} /> },
    { to: '/map', label: 'Map', icon: <Map size={20} /> },
    { to: '/about', label: 'About', icon: <Info size={20} /> },
  );

  return (
    <aside className="fixed left-6 top-1/2 -translate-y-1/2 z-50">
      <nav className="glass-panel py-6 px-3 flex flex-col items-center gap-6">
        
        {/* Profile / Top Icon */}
        <NavLink 
          to={user ? "/profile" : "/login"}
          title={user ? `${user.name} (${user.role})` : "Log In"}
          className={({ isActive }) => 
            `w-10 h-10 rounded-full flex items-center justify-center border shadow-inner mb-2 transition-smooth ${
              isActive 
                ? 'bg-accent/20 text-accent border-accent/50 shadow-[0_0_15px_rgba(29,158,117,0.3)]' 
                : 'bg-white/10 text-white/80 border-white/20 hover:bg-white/20'
            }`
          }
        >
          <User size={18} />
        </NavLink>

        {/* Role badge */}
        {user && (
          <div className={`text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full border ${
            role === 'PATIENT' ? 'text-[#E24B4A] border-[#E24B4A]/30 bg-[#E24B4A]/10' :
            role === 'ONCOLOGIST' ? 'text-accent border-accent/30 bg-accent/10' :
            'text-[#378ADD] border-[#378ADD]/30 bg-[#378ADD]/10'
          }`}>
            {role?.[0]}
          </div>
        )}

        <div className="w-8 h-px bg-white/10" />

        {/* Nav Links */}
        <div className="flex flex-col gap-4">
          {links.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/' || to === '/patient/dashboard' || to === '/oncologist/dashboard' || to === '/admin/dashboard'}
              title={label}
              className={({ isActive }) =>
                `w-10 h-10 rounded-xl flex items-center justify-center transition-smooth relative group ${
                  isActive
                    ? 'bg-accent/20 text-accent shadow-[0_0_15px_rgba(29,158,117,0.3)] border border-accent/30'
                    : 'text-white/60 hover:text-white hover:bg-white/10 border border-transparent'
                }`
              }
            >
              {icon}
              {/* Tooltip */}
              <div className="absolute left-full ml-3 px-2 py-1 bg-[#1e2030] border border-white/10 rounded-lg text-xs text-white whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity">
                {label}
              </div>
            </NavLink>
          ))}
        </div>
      </nav>
    </aside>
  );
}
