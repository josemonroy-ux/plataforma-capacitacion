import { useState, useEffect } from 'react';
import client from '../../api/client';
import Navbar from '../../components/Navbar';

export default function ViewProgress() {
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProgress = async () => {
      try {
        const res = await client.get('/progress/admin/users');
        setProgress(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadProgress();
  }, []);

  const getStatusColor = (pct) => {
    if (pct >= 100) return { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', gradient: 'linear-gradient(90deg, #10b981, #059669)' };
    if (pct >= 50) return { bg: 'bg-blue-50', text: 'text-[var(--brand-blue)]', border: 'border-blue-200', gradient: 'linear-gradient(90deg, var(--brand-blue), var(--brand-purple))' };
    return { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', gradient: 'linear-gradient(90deg, var(--brand-orange-red), var(--brand-orange))' };
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 pb-12">
        <h1 className="text-2xl font-bold text-slate-800 mb-6">Progreso de Colaboradores</h1>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-2 border-[var(--brand-blue)] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : progress.length === 0 ? (
          <div className="bg-white border border-slate-200 shadow-sm p-12 text-center rounded-2xl">
            <div className="text-5xl mb-4">📊</div>
            <p className="text-slate-500 font-medium">No hay datos de progreso aún.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {progress.map((user) => {
              const colors = getStatusColor(user.progress_percentage);
              return (
                <div key={user.user_id} className="glass-card p-6 bg-white border border-slate-200 shadow-sm">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-slate-800 font-semibold">{user.full_name}</h3>
                      <p className="text-xs text-slate-400 mt-0.5 font-medium">{user.email}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${colors.bg} ${colors.text} border ${colors.border}`}>
                      {user.progress_percentage}%
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="h-3 bg-slate-100 rounded-full overflow-hidden mb-2">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.max(user.progress_percentage, 3)}%`,
                        background: colors.gradient,
                      }}
                    />
                  </div>

                  <p className="text-xs text-slate-500 font-medium">
                    {user.completed_courses} de {user.total_courses} cursos completados
                    {user.progress_percentage >= 100 && ' 🎉'}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
