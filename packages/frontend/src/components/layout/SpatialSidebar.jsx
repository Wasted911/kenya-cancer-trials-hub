import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FlaskConical, LineChart, Map, Info, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function SpatialSidebar() {
  const { user } = useAuth();

  const links = [
    { to: '/', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { to: '/trials', label: 'Trials', icon: <FlaskConical size={20} /> },
    { to: '/analytics', label: 'Analytics', icon: <LineChart size={20} /> },
    { to: '/map', label: 'Map', icon: <Map size={20} /> },
    { to: '/about', label: 'About', icon: <Info size={20} /> },
  ];

  return (
    <aside className="fixed left-6 top-1/2 -translate-y-1/2 z-50">
      <nav className="glass-panel py-6 px-3 flex flex-col items-center gap-6">
        
        {/* Profile / Top Icon */}
        <NavLink 
          to={user ? "/profile" : "/login"}
          title={user ? "Profile" : "Log In"}
          className={({ isActive }) => 
            `w-10 h-10 rounded-full flex items-center justify-center border shadow-inner mb-2 transition-smooth ${
              isActive 
                ? 'bg-accent/20 text-accent border-accent/50 shadow-[0_0_15px_rgba(29,158,117,0.3)]' 
                : 'bg-white/10 text-white/80 border-white/20 hover:bg-white/20'
            }`
          }
        >
          {user?.avatarUrl ? (
            <img src={user.avatarUrl} alt="User" className="w-full h-full rounded-full object-cover" />
          ) : (
            <User size={18} />
          )}
        </NavLink>

        <div className="w-8 h-px bg-white/10" />

        {/* Nav Links */}
        <div className="flex flex-col gap-4">
          {links.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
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
            </NavLink>
          ))}
        </div>
      </nav>
    </aside>
  );
}
