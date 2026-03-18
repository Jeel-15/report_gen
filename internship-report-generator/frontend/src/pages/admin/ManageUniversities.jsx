import { useEffect, useState } from 'react';
import API from '../../utils/api';
import toast from 'react-hot-toast';
import Loader from '../../components/Loader';

export default function ManageUniversities() {
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('');

  const load = () => API.get('/admin/universities').then(r => setUniversities(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const save = async (id) => {
    await API.put(`/admin/universities/${id}`, { name: editName });
    toast.success('Updated');
    setEditId(null);
    load();
  };

  const del = async (id) => {
    if (!confirm('Delete this university?')) return;
    await API.delete(`/admin/universities/${id}`);
    toast.success('Deleted');
    load();
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="page-title mb-2">Manage Universities</h1>
      <p className="text-sm text-gray-500 mb-6">Universities are created by students during registration. You can edit or delete them here.</p>

      <div className="card divide-y">
        {universities.length === 0 && <p className="text-center py-8 text-gray-400">No universities yet</p>}
        {universities.map(u => (
          <div key={u._id} className="flex items-center justify-between py-3">
            <div>
              {editId === u._id ? (
                <input className="input mr-3" value={editName} onChange={e => setEditName(e.target.value)} />
              ) : (
                <span className="font-medium">{u.name}</span>
              )}
              {u.createdBy && (
                <span className="ml-2 text-xs text-gray-400">by {u.createdBy.name}</span>
              )}
            </div>
            <div className="flex gap-2">
              {editId === u._id ? (
                <>
                  <button onClick={() => save(u._id)} className="text-xs px-3 py-1 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 font-medium">Save</button>
                  <button onClick={() => setEditId(null)} className="text-xs px-3 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 font-medium">Cancel</button>
                </>
              ) : (
                <>
                  <button onClick={() => { setEditId(u._id); setEditName(u.name); }} className="text-xs px-3 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 font-medium">Edit</button>
                  <button onClick={() => del(u._id)} className="text-xs px-3 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 font-medium">Delete</button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
