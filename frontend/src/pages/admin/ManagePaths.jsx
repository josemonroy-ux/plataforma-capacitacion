import { useState, useEffect } from 'react';
import client from '../../api/client';
import Navbar from '../../components/Navbar';

export default function ManagePaths() {
  const [paths, setPaths] = useState([]);
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedPathId, setSelectedPathId] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', course_ids: [] });
  const [assignForm, setAssignForm] = useState({ user_id: '', path_template_id: '' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [pathsRes, coursesRes, usersRes] = await Promise.all([
        client.get('/paths/'),
        client.get('/courses/'),
        client.get('/users/'),
      ]);
      setPaths(pathsRes.data);
      setCourses(coursesRes.data);
      setUsers(usersRes.data.filter((u) => u.role === 'collaborator'));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePath = async (e) => {
    e.preventDefault();
    try {
      await client.post('/paths/', form);
      setShowCreateModal(false);
      setForm({ name: '', description: '', course_ids: [] });
      loadData();
    } catch (err) {
      alert(err.response?.data?.detail || 'Error al crear ruta');
    }
  };

  const handleDeletePath = async (id) => {
    if (!window.confirm('¿Eliminar esta ruta?')) return;
    try {
      await client.delete(`/paths/${id}`);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const openAssignModal = (pathId) => {
    setSelectedPathId(pathId);
    setAssignForm({ user_id: '', path_template_id: pathId });
    setShowAssignModal(true);
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    try {
      await client.post('/assignments/', {
        user_id: parseInt(assignForm.user_id),
        path_template_id: selectedPathId,
      });
      setShowAssignModal(false);
      alert('Ruta asignada correctamente');
    } catch (err) {
      alert(err.response?.data?.detail || 'Error al asignar ruta');
    }
  };

  const toggleCourseSelection = (courseId) => {
    setForm((prev) => ({
      ...prev,
      course_ids: prev.course_ids.includes(courseId)
        ? prev.course_ids.filter((id) => id !== courseId)
        : [...prev.course_ids, courseId],
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 pb-12">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-slate-800">Rutas de Capacitación</h1>
          <button onClick={() => setShowCreateModal(true)} id="create-path-button"
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all hover:shadow-lg hover:shadow-blue-900/10"
            style={{ background: 'linear-gradient(135deg, var(--brand-blue), var(--brand-purple))' }}>
            + Nueva Ruta
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-2 border-[var(--brand-blue)] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : paths.length === 0 ? (
          <div className="bg-white border border-slate-200 shadow-sm p-12 text-center rounded-2xl">
            <p className="text-slate-500 font-medium">No hay rutas creadas aún.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {paths.map((path) => (
              <div key={path.id} className="glass-card p-6 bg-white border border-slate-200 shadow-sm">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-slate-800 font-semibold text-lg">{path.name}</h3>
                    <p className="text-sm text-slate-500 mt-1">{path.description}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => openAssignModal(path.id)}
                      className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800 transition-colors">
                      Asignar
                    </button>
                    <button onClick={() => handleDeletePath(path.id)}
                      className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 hover:text-red-700 transition-colors">
                      Eliminar
                    </button>
                  </div>
                </div>

                {/* Courses in this path */}
                {path.courses && path.courses.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <p className="text-xs text-slate-400 uppercase tracking-wider font-bold">Cursos incluidos</p>
                    {path.courses.map((pc, i) => (
                      <div key={pc.id} className="flex items-center gap-3 py-2 px-3 rounded-lg bg-slate-50/60 border border-slate-100">
                        <span className="w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold text-slate-500 bg-slate-200/60">
                          {i + 1}
                        </span>
                        <span className="text-sm text-slate-700 font-medium flex-1">{pc.course?.title}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold border ${
                          pc.course?.course_type === 'evaluacion'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-blue-50 text-[var(--brand-blue)] border-blue-200'
                        }`}>
                          {pc.course?.course_type === 'evaluacion' ? '📝 Evaluación' : '📚 Curso'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Create Path Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
            <div className="bg-white border border-slate-200 shadow-2xl rounded-2xl w-full max-w-lg p-6 animate-fade-in-up max-h-[90vh] overflow-y-auto">
              <h2 className="text-lg font-bold text-slate-800 mb-4">Nueva Ruta de Capacitación</h2>
              <form onSubmit={handleCreatePath} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-600 mb-1">Nombre</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[var(--brand-blue)]/50 focus:bg-white transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-600 mb-1">Descripción</label>
                  <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[var(--brand-blue)]/50 focus:bg-white transition-all resize-none" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-600 mb-2">Seleccionar cursos</label>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                    {courses.map((course) => (
                      <label key={course.id} className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all border
                        ${form.course_ids.includes(course.id) ? 'bg-blue-50/60 border-blue-200 text-[var(--brand-blue)]' : 'bg-slate-50/60 border-transparent hover:bg-slate-100 hover:text-slate-800'}`}>
                        <input type="checkbox" checked={form.course_ids.includes(course.id)}
                          onChange={() => toggleCourseSelection(course.id)}
                          className="w-4 h-4 rounded accent-[var(--brand-blue)]" />
                        <span className="text-sm font-medium text-slate-700 flex-1">{course.title}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold border flex-shrink-0 ${
                          course.course_type === 'evaluacion'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-blue-50 text-[var(--brand-blue)] border-blue-200'
                        }`}>
                          {course.course_type === 'evaluacion' ? '📝 Eval' : '📚 Curso'}
                        </span>
                      </label>
                    ))}
                  </div>
                  {courses.length === 0 && <p className="text-sm text-slate-400">Crea cursos primero.</p>}
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="submit" className="px-6 py-2.5 rounded-lg text-white text-sm font-semibold hover:shadow-lg transition-all"
                    style={{ background: 'linear-gradient(135deg, var(--brand-blue), var(--brand-purple))' }}>
                    Crear Ruta
                  </button>
                  <button type="button" onClick={() => setShowCreateModal(false)}
                    className="px-6 py-2.5 rounded-lg text-slate-600 text-sm font-semibold bg-slate-50 border border-slate-200 hover:bg-slate-100 transition-all">
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Assign Path Modal */}
        {showAssignModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
            <div className="bg-white border border-slate-200 shadow-2xl rounded-2xl w-full max-w-md p-6 animate-fade-in-up">
              <h2 className="text-lg font-bold text-slate-800 mb-4">Asignar Ruta a Colaborador</h2>
              <form onSubmit={handleAssign} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-600 mb-1">Colaborador</label>
                  <select value={assignForm.user_id} onChange={(e) => setAssignForm({ ...assignForm, user_id: e.target.value })} required
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[var(--brand-blue)]/50 focus:bg-white transition-all">
                    <option value="">Seleccionar...</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>{u.full_name} ({u.email})</option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="submit" className="px-6 py-2.5 rounded-lg text-white text-sm font-semibold hover:shadow-lg transition-all"
                    style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                    Asignar
                  </button>
                  <button type="button" onClick={() => setShowAssignModal(false)}
                    className="px-6 py-2.5 rounded-lg text-slate-600 text-sm font-semibold bg-slate-50 border border-slate-200 hover:bg-slate-100 transition-all">
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
