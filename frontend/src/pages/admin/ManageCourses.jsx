import { useState, useEffect } from 'react';
import client from '../../api/client';
import Navbar from '../../components/Navbar';

export default function ManageCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', url: '', order: 0, course_type: 'curso' });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await client.get('/courses/');
      setCourses(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditingCourse(null);
    setForm({ title: '', description: '', url: '', order: courses.length });
    setShowModal(true);
  };

  const openEdit = (course) => {
    setEditingCourse(course);
    setForm({ title: course.title, description: course.description || '', url: course.url || '', order: course.order, course_type: course.course_type || 'curso' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCourse) {
        await client.put(`/courses/${editingCourse.id}`, form);
      } else {
        await client.post('/courses/', form);
      }
      setShowModal(false);
      fetchCourses();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este curso?')) return;
    try {
      await client.delete(`/courses/${id}`);
      fetchCourses();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 pb-12">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-slate-800">Gestión de Cursos</h1>
          <button
            onClick={openCreate}
            id="create-course-button"
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all duration-200 hover:shadow-lg hover:shadow-blue-900/10"
            style={{ background: 'linear-gradient(135deg, var(--brand-blue), var(--brand-purple))' }}
          >
            + Nuevo Curso
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-2 border-[var(--brand-blue)] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : courses.length === 0 ? (
          <div className="bg-white border border-slate-200 shadow-sm p-12 text-center rounded-2xl">
            <p className="text-slate-500 font-medium">No hay cursos creados aún.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {courses.map((course) => (
              <div key={course.id} className="glass-card p-5 flex items-start gap-4 bg-white border border-slate-200 shadow-sm">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg, var(--brand-blue), var(--brand-purple))' }}>
                  {course.order}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-slate-800 font-semibold">{course.title}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold border ${
                      course.course_type === 'evaluacion'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-blue-50 text-[var(--brand-blue)] border-blue-200'
                    }`}>
                      {course.course_type === 'evaluacion' ? '📝 Evaluación' : '📚 Curso'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 mt-1 line-clamp-2">{course.description}</p>
                  {course.url && (
                    <a href={course.url} target="_blank" rel="noopener noreferrer" className="text-xs text-[var(--brand-blue)] hover:underline mt-1 inline-block font-semibold">
                      {course.url}
                    </a>
                  )}
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button onClick={() => openEdit(course)} className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-800 transition-colors">
                    Editar
                  </button>
                  <button onClick={() => handleDelete(course.id)} className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 hover:text-red-700 transition-colors">
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
            <div className="bg-white border border-slate-200 shadow-2xl rounded-2xl w-full max-w-lg p-6 animate-fade-in-up">
              <h2 className="text-lg font-bold text-slate-800 mb-4">
                {editingCourse ? 'Editar Curso' : 'Nuevo Curso'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-600 mb-1">Título</label>
                  <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[var(--brand-blue)]/50 focus:bg-white transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-600 mb-1">Descripción</label>
                  <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[var(--brand-blue)]/50 focus:bg-white transition-all resize-none" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-600 mb-1">URL del curso</label>
                  <input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[var(--brand-blue)]/50 focus:bg-white transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-600 mb-2">Tipo</label>
                  <div className="flex gap-3">
                    <label className={`flex items-center gap-2 px-4 py-2.5 rounded-lg cursor-pointer border transition-all text-sm font-medium ${
                      form.course_type === 'curso'
                        ? 'bg-blue-50 border-blue-300 text-[var(--brand-blue)]'
                        : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                    }`}>
                      <input type="radio" name="course_type" value="curso"
                        checked={form.course_type === 'curso'}
                        onChange={() => setForm({ ...form, course_type: 'curso' })}
                        className="accent-[var(--brand-blue)]" />
                      📚 Curso
                    </label>
                    <label className={`flex items-center gap-2 px-4 py-2.5 rounded-lg cursor-pointer border transition-all text-sm font-medium ${
                      form.course_type === 'evaluacion'
                        ? 'bg-amber-50 border-amber-300 text-amber-700'
                        : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                    }`}>
                      <input type="radio" name="course_type" value="evaluacion"
                        checked={form.course_type === 'evaluacion'}
                        onChange={() => setForm({ ...form, course_type: 'evaluacion' })}
                        className="accent-amber-500" />
                      📝 Evaluación
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-600 mb-1">Orden</label>
                  <input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: parseInt(e.target.value) || 0 })}
                    className="w-24 px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[var(--brand-blue)]/50 focus:bg-white transition-all" />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="submit" className="px-6 py-2.5 rounded-lg text-white text-sm font-semibold hover:shadow-lg transition-all"
                    style={{ background: 'linear-gradient(135deg, var(--brand-blue), var(--brand-purple))' }}>
                    {editingCourse ? 'Guardar' : 'Crear'}
                  </button>
                  <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2.5 rounded-lg text-slate-600 text-sm font-semibold bg-slate-50 border border-slate-200 hover:bg-slate-100 transition-all">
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
