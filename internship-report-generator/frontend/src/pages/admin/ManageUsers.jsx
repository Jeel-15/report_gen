import { useEffect, useState } from 'react';
import API from '../../utils/api';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => API.get('/admin/users').then(r => setUsers(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const toggle = async (id) => {
    await API.put(`/admin/users/${id}/toggle`);
    toast.success('Updated');
    load();
  };

  const del = async (id) => {
    if (!confirm('Delete this user and ALL their reports?')) return;
    await API.delete(`/admin/users/${id}`);
    toast.success('Deleted');
    load();
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="page-title mb-6">Manage Students</h1>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-gray-500">
              <th className="pb-3 font-medium">Name</th>
              <th className="pb-3 font-medium">Email</th>
              <th className="pb-3 font-medium">College</th>
              <th className="pb-3 font-medium">Course</th>
              <th className="pb-3 font-medium">Status</th>
              <th className="pb-3 font-medium">Joined</th>
              <th className="pb-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u._id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="py-3 font-semibold">{u.name}</td>
                <td className="py-3 text-gray-500">{u.email}</td>
                <td className="py-3 text-gray-500">{u.college || '—'}</td>
                <td className="py-3 text-gray-500">{u.course || '—'}</td>
                <td className="py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium
                    ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {u.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="py-3 text-gray-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                <td className="py-3 space-x-2">
                  <button onClick={() => toggle(u._id)}
                    className="text-xs px-3 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 font-medium">
                    {u.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  <button onClick={() => del(u._id)} className="text-xs px-3 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 font-medium">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && <p className="text-center py-8 text-gray-400">No students yet</p>}
      </div>
    </div>
  );
}