import { NavLink } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

/**
 * Left navigation. Links are filtered by the current user's role so users only
 * see destinations they can actually open (the Illnesses route is gated to
 * admin + clinician, matching the router guard).
 */
const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: '🏠', roles: ['admin', 'clinician', 'receptionist'] },
  { to: '/patients', label: 'Patients', icon: '🧑‍🤝‍🧑', roles: ['admin', 'clinician', 'receptionist'] },
  { to: '/doctors', label: 'Doctors', icon: '🩺', roles: ['admin', 'clinician', 'receptionist'] },
  { to: '/illnesses', label: 'Illnesses', icon: '📋', roles: ['admin', 'clinician'] },
];

export default function Sidebar() {
  const { user } = useAuth();
  const items = NAV_ITEMS.filter((item) => item.roles.includes(user?.role));

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-white md:flex">
      <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-4">
        <span className="text-2xl">🏥</span>
        <div>
          <p className="text-lg font-bold leading-none text-brand-700">TYBT</p>
          <p className="text-xs text-slate-400">CareTrack Clinic</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`
            }
          >
            <span aria-hidden="true">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-3 text-center text-xs text-slate-400">
        MRMS v1.0
      </div>
    </aside>
  );
}
