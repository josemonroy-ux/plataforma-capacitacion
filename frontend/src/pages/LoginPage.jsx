import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
    } catch (err) {
      setError(err.response?.data?.detail || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-slate-50">
      {/* Background Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute w-96 h-96 rounded-full opacity-10 blur-3xl"
          style={{ background: 'linear-gradient(135deg, var(--brand-blue), var(--brand-purple))', top: '10%', left: '20%' }}
        />
        <div
          className="absolute w-80 h-80 rounded-full opacity-10 blur-3xl"
          style={{ background: 'linear-gradient(135deg, var(--brand-orange-red), var(--brand-orange))', bottom: '10%', right: '15%' }}
        />
      </div>

      {/* Login Card */}
      <div className="glass w-full max-w-md p-8 animate-fade-in-up relative z-10 bg-white border border-slate-200 shadow-xl rounded-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <img
            src="/logo.png"
            alt="Bluetab Logo"
            className="h-14 object-contain mx-auto mb-4"
          />
          <h1 className="text-2xl font-bold text-slate-800">Capacitación</h1>
          <p className="text-slate-500 text-sm mt-2">
            Plataforma de Onboarding y Capacitación
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
              Correo electrónico
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="usuario@empresa.com"
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 
                         placeholder-slate-400 focus:outline-none focus:border-[var(--brand-blue)]/50 focus:bg-white
                         transition-all duration-200"
            />
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 
                         placeholder-slate-400 focus:outline-none focus:border-[var(--brand-blue)]/50 focus:bg-white
                         transition-all duration-200"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm animate-fade-in-up">
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            id="login-button"
            className="w-full py-3 rounded-xl text-white font-semibold text-sm
                       transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed
                       hover:shadow-lg hover:shadow-blue-900/20 hover:-translate-y-0.5
                       active:translate-y-0"
            style={{ background: 'linear-gradient(135deg, var(--brand-blue) 0%, var(--brand-purple) 100%)' }}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Iniciando sesión...
              </span>
            ) : (
              'Iniciar Sesión'
            )}
          </button>
        </form>

        {/* Demo Credentials */}
        <div className="mt-6 pt-6 border-t border-slate-100">
          <p className="text-xs text-slate-400 text-center mb-3">Credenciales de prueba</p>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <button
              type="button"
              onClick={() => {
                setEmail('admin@empresa.com');
                setPassword('admin123');
              }}
              className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 
                         hover:bg-slate-100 hover:text-slate-800 transition-all duration-200 text-center"
            >
              <span className="block font-medium">🛡️ Admin</span>
              <span className="text-slate-400">admin@empresa.com</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('colaborador@empresa.com');
                setPassword('colab123');
              }}
              className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 
                         hover:bg-slate-100 hover:text-slate-800 transition-all duration-200 text-center"
            >
              <span className="block font-medium">👤 Colaborador</span>
              <span className="text-slate-400">colaborador@empresa.com</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
