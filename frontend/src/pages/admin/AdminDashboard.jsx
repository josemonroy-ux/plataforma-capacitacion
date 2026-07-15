import { useState, useEffect } from 'react';
import client from '../../api/client';
import Navbar from '../../components/Navbar';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ users: 0, courses: 0, paths: 0 });
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [usersRes, coursesRes, pathsRes, progressRes] = await Promise.all([
        client.get('/users/'),
        client.get('/courses/'),
        client.get('/paths/'),
        client.get('/progress/admin/users'),
      ]);
      setStats({
        users: usersRes.data.length,
        courses: coursesRes.data.length,
        paths: pathsRes.data.length,
      });
      setProgress(progressRes.data);
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: 'Usuarios', value: stats.users, icon: '👥', gradient: 'linear-gradient(135deg, var(--brand-blue), var(--brand-purple))' },
    { label: 'Cursos', value: stats.courses, icon: '📚', gradient: 'linear-gradient(135deg, var(--brand-orange-red), var(--brand-orange))' },
    { label: 'Rutas', value: stats.paths, icon: '🗺️', gradient: 'linear-gradient(135deg, #059669, #10b981)' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-[var(--brand-blue)] border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 pb-12">
        <h1 className="text-2xl font-bold text-slate-800 mb-6">Panel de Administración</h1>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {statCards.map((card) => (
            <div key={card.label} className="glass-card p-6 bg-white border border-slate-200/80 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500">{card.label}</p>
                  <p className="text-3xl font-bold text-slate-800 mt-1">{card.value}</p>
                </div>
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-xl text-white shadow-sm"
                  style={{ background: card.gradient }}
                >
                  {card.icon}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* User Progress Table */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4">Progreso de Colaboradores</h2>
          {progress.length === 0 ? (
            <p className="text-slate-500 text-sm">No hay colaboradores con cursos asignados.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-slate-500">Colaborador</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-slate-500">Email</th>
                    <th className="text-center py-3 px-4 text-sm font-semibold text-slate-500">Completados</th>
                    <th className="text-center py-3 px-4 text-sm font-semibold text-slate-500">Progreso</th>
                  </tr>
                </thead>
                <tbody>
                  {progress.map((user) => (
                    <tr key={user.user_id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-4 text-sm text-slate-800 font-semibold">{user.full_name}</td>
                      <td className="py-3 px-4 text-sm text-slate-500">{user.email}</td>
                      <td className="py-3 px-4 text-sm text-center text-slate-600 font-medium">
                        {user.completed_courses}/{user.total_courses}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${user.progress_percentage}%`,
                                background: user.progress_percentage >= 100
                                  ? 'linear-gradient(90deg, #10b981, #059669)'
                                  : 'linear-gradient(90deg, var(--brand-blue), var(--brand-purple))',
                              }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-slate-500 w-10 text-right">
                            {user.progress_percentage}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
