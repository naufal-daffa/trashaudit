import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings, LogOut, Bell,
  ChevronLeft, Menu, Leaf, Users, Shield, Calendar
} from 'lucide-react';

// Nav items per role
const NAV_CONFIGS = {
  operator: [
    { path: '/dashboard/operator', label: 'Meja Sortir', icon: Settings, badge: null },
    { path: '/dashboard/operator/weekly', label: 'Data Mingguan', icon: Calendar, badge: null },
  ],
  koordinator: [
    { path: '/dashboard/koordinator', label: 'Manajemen Logistik', icon: Users, badge: null },
  ],
  kepsek: [
    { path: '/dashboard/kepsek', label: 'Executive Summary', icon: Shield, badge: null },
  ],
};

const ROLE_COLORS = {
  operator:    { bg: 'bg-emerald-500/10', text: 'text-emerald-600', border: 'border-emerald-500/30' },
  koordinator: { bg: 'bg-violet-500/10',  text: 'text-violet-600',  border: 'border-violet-500/30' },
  kepsek:      { bg: 'bg-amber-500/10',   text: 'text-amber-600',   border: 'border-amber-500/30' },
};

const MainLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : { role: 'operator', full_name: 'Guest' };
  const role = (user.role || 'operator').toLowerCase();
  const navItems = NAV_CONFIGS[role] || [];
  const roleStyle = ROLE_COLORS[role] || ROLE_COLORS.operator;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const initials = (user.full_name || user.username || 'U')
    .split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100 text-slate-800 font-sans">

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 z-30 md:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ── SIDEBAR ── */}
      <aside className={`
        sidebar-glass flex-shrink-0 flex flex-col z-40 transition-all duration-300
        fixed md:relative inset-y-0 left-0
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        ${collapsed ? 'w-[72px]' : 'w-60'}
      `}>
        {/* Logo */}
        <div className={`flex items-center gap-3 px-4 py-5 border-b border-slate-200 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-emerald-500/20">
            <Leaf size={18} className="text-white" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="font-bold text-slate-900 text-base leading-none">TrashAudit-AI</div>
              <div className="text-[10px] text-emerald-600 font-semibold mt-0.5 tracking-wide">AI Platform</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {!collapsed && (
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-widest px-2 mb-3">Menu</p>
          )}
          {navItems.map(item => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? item.label : undefined}
                className={`nav-item ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-2' : ''}`}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute left-0 top-1 bottom-1 w-[3px] bg-emerald-500 rounded-r-full"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <item.icon size={18} className={isActive ? 'text-emerald-600' : ''} />
                {!collapsed && <span className="text-sm">{item.label}</span>}
                {!collapsed && item.badge && (
                  <span className="ml-auto badge bg-rose-500/10 text-rose-500 border border-rose-500/25">{item.badge}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User + collapse */}
        <div className="px-3 py-4 border-t border-slate-200 space-y-2">
          {/* User card */}
          {!collapsed && (
            <div className={`flex items-center gap-3 p-3 rounded-xl ${roleStyle.bg} border ${roleStyle.border}`}>
              <div className="w-8 h-8 rounded-lg bg-slate-200 flex items-center justify-center text-sm font-bold text-slate-700 flex-shrink-0">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-slate-800 truncate">{user.full_name || user.username}</div>
                <div className={`text-[10px] font-bold uppercase tracking-wider ${roleStyle.text}`}>{role}</div>
              </div>
            </div>
          )}

          <button
            onClick={handleLogout}
            title="Logout"
            className={`nav-item w-full text-left hover:text-rose-500 hover:bg-rose-50 ${collapsed ? 'justify-center px-2' : ''}`}
          >
            <LogOut size={17} />
            {!collapsed && <span className="text-sm">Keluar</span>}
          </button>

          <button
            onClick={() => setCollapsed(p => !p)}
            className="nav-item w-full text-left hidden md:flex"
            title={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
          >
            <ChevronLeft size={17} className={`transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} />
            {!collapsed && <span className="text-sm text-slate-400">Ciutkan</span>}
          </button>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Header */}
        <header className="header-glass h-16 flex items-center justify-between px-6 z-20 flex-shrink-0">
          <div className="flex items-center gap-4">
            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              onClick={() => setMobileOpen(p => !p)}
            >
              <Menu size={20} />
            </button>
            {/* Page title */}
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                {navItems.find(n => location.pathname.startsWith(n.path))?.label || 'Dashboard'}
              </h2>
              <p className="text-[11px] text-slate-400 capitalize">{role} panel</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notification */}
            <button className="relative w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 transition-colors">
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border border-white" />
            </button>

            {/* Avatar */}
            <div className={`flex items-center gap-2.5 pl-3 border-l border-slate-200`}>
              <div className="text-right hidden sm:block">
                <div className="text-xs font-semibold text-slate-900 leading-none">{user.full_name || user.username}</div>
                <div className={`text-[10px] font-bold mt-0.5 uppercase ${roleStyle.text}`}>{role}</div>
              </div>
              <div className={`w-9 h-9 rounded-xl ${roleStyle.bg} border ${roleStyle.border} flex items-center justify-center text-xs font-bold ${roleStyle.text}`}>
                {initials}
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6 relative">
          <div className="relative z-10">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
