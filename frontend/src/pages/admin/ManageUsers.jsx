import { useState, useEffect } from 'react';
import client from '../../api/client';
import Navbar from '../../components/Navbar';

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ email: '', full_name: '', password: '', role: 'collaborator' });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await client.get('/users/');
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await client.post('/users/', form);
      setShowModal(false);
      setForm({ email: '', full_name: '', password: '', role: 'collaborator' });
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.detail || 'Error al crear usuario');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar este usuario?')) return;
    try {
      await client.delete(`/users/${id}`);
      fetchUsers();
    } catch (err) {
      console.error(err);
    }
  };

  const getRoleBadge = (role) => {
    if (role === 'admin') {
      return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/15 text-amber-400 border border-amber-500/20">🛡️ Admin</span>;
    }
    return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-purple-500/15 text-purple-300 border border-purple-500/20">👤 Colaborador</span>;
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 pb-12">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-slate-800">Gestión de Usuarios</h1>
          <button onClick={() => setShowModal(true)} id="create-user-button"
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all hover:shadow-lg hover:shadow-blue-900/10"
            style={{ background: 'linear-gradient(135deg, var(--brand-blue), var(--brand-purple))' }}>
            + Nuevo Usuario
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-2 border-[var(--brand-blue)] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-5 text-sm font-semibold text-slate-500">Nombre</th>
                  <th className="text-left py-3 px-5 text-sm font-semibold text-slate-500">Email</th>
                  <th className="text-center py-3 px-5 text-sm font-semibold text-slate-500">Rol</th>
                  <th className="text-right py-3 px-5 text-sm font-semibold text-slate-500">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-5 text-sm text-slate-800 font-semibold">{user.full_name}</td>
                    <td className="py-3 px-5 text-sm text-slate-500">{user.email}</td>
                    <td className="py-3 px-5 text-center">{getRoleBadge(user.role)}</td>
                    <td className="py-3 px-5 text-right">
                      <button onClick={() => handleDelete(user.id)}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 hover:text-red-700 transition-colors">
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Create User Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
            <div className="bg-white border border-slate-200 shadow-2xl rounded-2xl w-full max-w-md p-6 animate-fade-in-up">
              <h2 className="text-lg font-bold text-slate-800 mb-4">Nuevo Usuario</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-600 mb-1">Nombre completo</label>
                  <input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[var(--brand-blue)]/50 focus:bg-white transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-600 mb-1">Email</label>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[var(--brand-blue)]/50 focus:bg-white transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-600 mb-1">Contraseña</label>
                  <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={6}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[var(--brand-blue)]/50 focus:bg-white transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-600 mb-1">Rol</label>
                  <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[var(--brand-blue)]/50 focus:bg-white transition-all">
                    <option value="collaborator">Colaborador</option>
                    <option value="admin">Administrador</option>
                  </select>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="submit" className="px-6 py-2.5 rounded-lg text-white text-sm font-semibold hover:shadow-lg transition-all"
                    style={{ background: 'linear-gradient(135deg, var(--brand-blue), var(--brand-purple))' }}>
                    Crear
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
