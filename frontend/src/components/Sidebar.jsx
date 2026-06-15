import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, Link as LinkIcon, BarChart3, LogOut, ShieldAlert } from 'lucide-react';
import useAuth from '../hooks/useAuth';

export const Sidebar = () => {
  const { logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Create Link', path: '/create', icon: PlusCircle },
    { name: 'My Links', path: '/links', icon: LinkIcon },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 glass-panel border-r border-white/5 h-[calc(100vh-4rem)] sticky top-16 p-4">
      {/* Navigation links */}
      <nav className="space-y-1.5 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/20 shadow-md shadow-blue-500/5'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer / Info section */}
      <div className="pt-4 border-t border-white/5">
        <div className="rounded-xl bg-slate-900/60 border border-white/5 p-3.5 mb-3 flex items-center space-x-2">
          <ShieldAlert className="w-4 h-4 text-purple-400 shrink-0" />
          <div className="text-[11px] text-slate-400 leading-normal">
            Secure sandbox environment active. 256-bit SSL equivalent token management.
          </div>
        </div>

        <button
          onClick={logout}
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
