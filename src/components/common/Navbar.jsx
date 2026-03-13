import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, BookOpen, BarChart2, Bookmark, Brain, Award, User, LogOut, Shield, Menu, X } from 'lucide-react';
import { clsx } from 'clsx';
import { useAuthStore } from '../../store/authStore';
import { useAuth } from '../../hooks/useAuth';
import Button from './Button';

const navItems = [
  { to: '/dashboard', icon: <LayoutDashboard size={16} />, label: 'Dashboard' },
  { to: '/history', icon: <BookOpen size={16} />, label: 'History' },
  { to: '/analytics', icon: <BarChart2 size={16} />, label: 'Analytics' },
  { to: '/bookmarks', icon: <Bookmark size={16} />, label: 'Bookmarks' },
  { to: '/smart-review', icon: <Brain size={16} />, label: 'Review' },
  { to: '/certificates', icon: <Award size={16} />, label: 'Certs' },
];

const Navbar = () => {
  const { user } = useAuthStore();
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-surface-2/90 backdrop-blur-md border-b border-slate-700/50">
      <div className="max-w-6xl mx-auto h-full px-4 flex items-center justify-between">
        <span
          className="font-heading font-bold text-lg text-white cursor-pointer"
          onClick={() => navigate('/dashboard')}
        >
          Testy<span className="text-brand-400">Checker</span>
        </span>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => clsx(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                isActive ? 'bg-brand-500/20 text-brand-300' : 'text-slate-400 hover:text-white hover:bg-surface-4'
              )}
            >
              {item.icon} {item.label}
            </NavLink>
          ))}
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={({ isActive }) => clsx('flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors', isActive ? 'bg-brand-500/20 text-brand-300' : 'text-slate-400 hover:text-white hover:bg-surface-4')}>
              <Shield size={16} /> Admin
            </NavLink>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={() => navigate('/profile')}>
            <User size={15} /> {user?.name?.split(' ')[0]}
          </Button>
          <Button size="sm" variant="ghost" onClick={signOut}>
            <LogOut size={15} />
          </Button>
        </div>

        {/* Mobile menu button */}
        <button className="md:hidden p-2 text-slate-400 hover:text-white" onClick={() => setOpen(!open)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden absolute top-16 left-0 right-0 bg-surface-2 border-b border-slate-700/50 p-4 space-y-1">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} onClick={() => setOpen(false)}
              className={({ isActive }) => clsx('flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-colors w-full', isActive ? 'bg-brand-500/20 text-brand-300' : 'text-slate-400 hover:text-white hover:bg-surface-4')}>
              {item.icon} {item.label}
            </NavLink>
          ))}
          <div className="flex gap-2 pt-2 border-t border-slate-700/50">
            <Button size="sm" variant="secondary" className="flex-1" onClick={() => { navigate('/profile'); setOpen(false); }}>Profile</Button>
            <Button size="sm" variant="danger" className="flex-1" onClick={signOut}>Logout</Button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
