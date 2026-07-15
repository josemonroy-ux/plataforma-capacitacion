import { useState, useEffect } from 'react';
import client from '../api/client';
import Navbar from '../components/Navbar';
import ProgressBar from '../components/ProgressBar';
import CourseAccordion from '../components/CourseAccordion';

export default function CollaboratorDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingIds, setUpdatingIds] = useState(new Set());

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await client.get('/progress/dashboard');
      setDashboard(response.data);
    } catch (err) {
      setError('Error al cargar el dashboard');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleComplete = async (progressId, completed) => {
    setUpdatingIds((prev) => new Set(prev).add(progressId));

    try {
      const response = await client.put(`/progress/${progressId}/complete`, { completed });
      const updated = response.data;

      // Update local state immediately for responsive UI
      setDashboard((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          progress_percentage: updated.progress_percentage,
          total_courses: updated.total_courses,
          completed_courses: updated.completed_courses,
          paths: prev.paths.map((path) => ({
            ...path,
            courses: path.courses.map((course) =>
              course.progress_id === progressId
                ? {
                    ...course,
                    completed: updated.completed,
                    completed_at: updated.completed_at,
                  }
                : course
            ),
          })),
        };
      });
    } catch (err) {
      console.error('Error updating progress:', err);
      // Revert on error by refetching
      fetchDashboard();
    } finally {
      setUpdatingIds((prev) => {
        const next = new Set(prev);
        next.delete(progressId);
        return next;
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="max-w-3xl mx-auto px-4">
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="w-10 h-10 border-2 border-[var(--brand-blue)] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-slate-500 font-medium">Cargando tu capacitación...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="max-w-3xl mx-auto px-4">
          <div className="bg-white border border-slate-200 shadow-md p-8 text-center rounded-2xl">
            <p className="text-red-600 font-medium mb-4">{error}</p>
            <button
              onClick={() => {
                setError('');
                setLoading(true);
                fetchDashboard();
              }}
              className="px-5 py-2.5 rounded-lg bg-blue-50 text-[var(--brand-blue)] border border-blue-200 hover:bg-blue-100/70 font-semibold transition-colors"
            >
              Reintentar
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-3xl mx-auto px-4 pb-12">
        {/* Welcome Header */}
        <div className="mb-6 animate-fade-in-up">
          <h1 className="text-2xl font-bold text-slate-800">
            ¡Hola, {dashboard?.user?.full_name?.split(' ')[0]}! 👋
          </h1>
          <p className="text-slate-500 mt-1">
            Aquí está tu ruta de capacitación. Completa cada curso para avanzar.
          </p>
        </div>

        {/* Progress Bar */}
        <div className="animate-fade-in-up" style={{ animationDelay: '100ms' }}>
          <ProgressBar
            percentage={dashboard?.progress_percentage || 0}
            total={dashboard?.total_courses || 0}
            completed={dashboard?.completed_courses || 0}
          />
        </div>

        {/* Learning Paths */}
        {dashboard?.paths?.map((path) => (
          <div key={path.path_id} className="mb-8 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
            {/* Path Header */}
            <div className="mb-4">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-sm shadow-sm"
                  style={{ background: 'linear-gradient(135deg, var(--brand-blue) 0%, var(--brand-purple) 100%)' }}
                >
                  🗺️
                </span>
                {path.path_name}
              </h2>
              {path.path_description && (
                <p className="text-sm text-slate-500 mt-1 ml-10">
                  {path.path_description}
                </p>
              )}
            </div>

            {/* Course Checklist */}
            <div className="space-y-3 ml-2">
              {path.courses.map((course, index) => (
                <div
                  key={course.progress_id}
                  className="animate-fade-in-up"
                  style={{ animationDelay: `${300 + index * 80}ms` }}
                >
                  <CourseAccordion
                    course={course}
                    onToggleComplete={handleToggleComplete}
                    isUpdating={updatingIds.has(course.progress_id)}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Empty State */}
        {(!dashboard?.paths || dashboard.paths.length === 0) && (
          <div className="bg-white border border-slate-200 shadow-sm p-12 text-center rounded-2xl">
            <div className="text-5xl mb-4">📚</div>
            <h3 className="text-lg font-semibold text-slate-800 mb-2">Sin cursos asignados</h3>
            <p className="text-slate-500 text-sm">
              Tu administrador aún no te ha asignado una ruta de capacitación.
              Contacta a tu supervisor para más información.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
