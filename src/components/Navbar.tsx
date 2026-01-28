import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuthStore } from '../stores/authStore';
import { Film, Heart, Users, LogOut, User, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from './ui/Button';
import { cn } from '../lib/utils';

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/', label: 'Explorar', icon: <Film size={18} /> },
    { path: '/favorites', label: 'Favoritos', icon: <Heart size={18} /> },
    { path: '/matches', label: 'Matches', icon: <Users size={18} /> },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/5 bg-slate-950/80 backdrop-blur-xl supports-[backdrop-filter]:bg-slate-950/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-fuchsia-600 shadow-lg shadow-violet-500/20 group-hover:shadow-violet-500/40 transition-all duration-300">
              <Film className="text-white w-4 h-4" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 group-hover:from-violet-200 group-hover:to-fuchsia-200 transition-all">
              MovieMatch
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Link key={item.path} to={item.path}>
                <div className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                  location.pathname === item.path
                    ? "bg-white/10 text-white"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                )}>
                  {item.icon}
                  {item.label}
                </div>
              </Link>
            ))}
          </div>

          {/* User Profile & Logout (Desktop) */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <>
                <Link to="/profile" className="flex items-center gap-3 px-4 py-1.5 rounded-full bg-slate-900/50 border border-slate-800 hover:bg-slate-800 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white text-xs font-bold overflow-hidden">
                    {user.profileImage ? (
                      <img src={user.profileImage} alt={user.username} className="w-full h-full object-cover" />
                    ) : (
                      (user?.firstName?.charAt(0) || user?.username?.charAt(0) || 'U').toUpperCase()
                    )}
                  </div>
                  <span className="text-sm font-medium text-slate-300">
                    {user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : user?.username || 'Usuario'}
                  </span>
                </Link>
                <Button variant="ghost" size="sm" onClick={handleLogout} className="text-slate-400 hover:text-red-400">
                  <LogOut size={18} />
                </Button>
              </>
            ) : (
              <div className="w-8 h-8 rounded-full bg-slate-800 animate-pulse" />
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 text-slate-400 hover:text-white transition-colors"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="md:hidden border-b border-white/5 bg-slate-950"
        >
          <div className="px-4 pt-2 pb-6 space-y-2">
            {user ? (
              <Link 
                to="/profile"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 mb-4 rounded-xl bg-slate-900/50 border border-slate-800 hover:bg-slate-800 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-bold overflow-hidden">
                  {user.profileImage ? (
                    <img src={user.profileImage} alt={user.username} className="w-full h-full object-cover" />
                  ) : (
                    (user?.firstName?.charAt(0) || user?.username?.charAt(0) || 'U').toUpperCase()
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-white">
                    {user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : user?.username || 'Usuario'}
                  </p>
                  <p className="text-xs text-slate-400">{user?.email}</p>
                </div>
              </Link>
            ) : (
              <div className="px-4 py-3 rounded-xl bg-slate-900/50 border border-slate-800">
                <div className="h-10 rounded-full bg-slate-700 animate-pulse" />
              </div>
            )}

            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium transition-colors",
                  location.pathname === item.path
                    ? "bg-violet-600/10 text-violet-400 border border-violet-600/20"
                    : "text-slate-400 hover:bg-slate-900 hover:text-white"
                )}
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
            
            <div className="pt-4 mt-4 border-t border-slate-800">
              <button
                onClick={() => {
                  handleLogout();
                  setIsMobileMenuOpen(false);
                }}
                className="flex w-full items-center gap-3 px-4 py-3 rounded-xl text-base font-medium text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <LogOut size={18} />
                Cerrar Sesión
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </nav>
  );
}
