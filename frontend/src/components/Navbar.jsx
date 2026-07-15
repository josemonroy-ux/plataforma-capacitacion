import { useAuth } from '../context/AuthContext';
import { Link, useLocation } from 'react-router-dom';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname.startsWith(path);

  return (
    <nav className="glass sticky top-0 z-50 px-6 py-3 mb-8 flex items-center justify-between bg-white/95 border-b border-slate-200/80">
      {/* Logo & Brand */}
      <Link to={isAdmin ? '/admin' : '/dashboard'} className="flex items-center gap-3 group">
        <img
          src="/logo.png"
          alt="Bluetab Logo"
          className="h-9 object-contain"
        />
        <div className="border-l border-slate-200 pl-3">
          <h1 className="text-base font-bold text-slate-800 group-hover:text-[var(--brand-blue)] transition-colors">
            Capacitación
          </h1>
          <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">LMS Interno</p>
        </div>
      </Link>

      {/* Navigation Links (Admin only) */}
      {isAdmin && (
        <div className="hidden md:flex items-center gap-1">
          {[
            { to: '/admin', label: 'Dashboard', icon: '📊' },
            { to: '/admin/users', label: 'Usuarios', icon: '👥' },
            { to: '/admin/courses', label: 'Cursos', icon: '📚' },
            { to: '/admin/paths', label: 'Rutas', icon: '🗺️' },
            { to: '/admin/progress', label: 'Progreso', icon: '📈' },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                isActive(item.to) && location.pathname === item.to
                  ? 'bg-slate-100 text-[var(--brand-blue)]'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <span className="mr-1.5">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </div>
      )}

      {/* User Info & Logout */}
      <div className="flex items-center gap-4">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-semibold text-slate-700">{user?.fullName}</p>
          <p className="text-xs text-slate-400 capitalize">
            {user?.role === 'admin' ? '🛡️ Administrador' : '👤 Colaborador'}
          </p>
        </div>
        <button
          onClick={logout}
          className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-red-600 
                     bg-slate-50 hover:bg-red-50 border border-slate-200 hover:border-red-200
                     rounded-lg transition-all duration-200"
          id="logout-button"
        >
          Salir
        </button>
      </div>
    </nav>
  );
}
