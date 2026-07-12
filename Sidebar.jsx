import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Brain, LayoutDashboard, ClipboardList, Sparkles, Map, User, LogOut, BookmarkCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: ClipboardList, label: 'Assessment', path: '/assessment' },
  { icon: Sparkles, label: 'My Predictions', path: '/results' },
  { icon: Map, label: 'Career Roadmap', path: '/roadmap' },
  { icon: User, label: 'Profile', path: '/profile' },
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <motion.aside
      initial={{ x: -280 }}
      animate={{ x: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 25 }}
      className="fixed left-0 top-0 h-full w-64 z-40 flex flex-col"
      style={{ background: 'linear-gradient(180deg, #0D1117 0%, #080B14 100%)', borderRight: '1px solid rgba(30,45,69,0.8)' }}
    >
      {/* Logo */}
      <div className="p-5 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/20 border border-primary/40 flex items-center justify-center shrink-0 glow-purple">
            <Brain className="w-4 h-4 text-primary-light" />
          </div>
          <div>
            <h2 className="font-display font-bold text-sm text-white leading-none">CareerPath</h2>
            <p className="text-primary text-xs font-mono mt-0.5">AI</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto no-scrollbar">
        <p className="text-[10px] font-mono text-text-faint uppercase tracking-widest px-3 py-2">Navigation</p>
        {navItems.map(({ icon: Icon, label, path }) => {
          const active = location.pathname === path;
          return (
            <Link key={path} to={path}>
              <motion.div
                whileHover={{ x: 4 }}
                className={`nav-item ${active ? 'active' : ''}`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
                {active && (
                  <motion.div
                    layoutId="sidebar-indicator"
                    className="ml-auto w-1.5 h-1.5 rounded-full bg-primary"
                  />
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* User card at bottom */}
      <div className="p-3 border-t border-border space-y-2">
        <div className="glass rounded-xl p-3 flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0"
            style={{ background: user?.avatar_color || '#7C3AED' }}
          >
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
            <p className="text-[10px] text-text-muted truncate font-mono">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full nav-item text-danger/70 hover:text-danger hover:bg-danger/10"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </motion.aside>
  );
}
