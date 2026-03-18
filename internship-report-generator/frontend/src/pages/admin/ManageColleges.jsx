import { useEffect, useState } from 'react';
import API from '../../utils/api';
import toast from 'react-hot-toast';
import Loader from '../../components/Loader';

export default function ManageColleges() {
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('');

  const load = () => API.get('/admin/colleges').then(r => setColleges(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const save = async (id) => {
    await API.put(`/admin/colleges/${id}`, { name: editName });
    toast.success('Updated');
    setEditId(null);
    load();
  };

  const del = async (id) => {
    if (!confirm('Delete this college?')) return;
    await API.delete(`/admin/colleges/${id}`);
    toast.success('Deleted');
    load();
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="page-title mb-2">Manage Colleges</h1>
      <p className="text-sm text-gray-500 mb-6">Colleges are created by students during registration. You can edit or delete them here.</p>

      <div className="card divide-y">
        {colleges.length === 0 && <p className="text-center py-8 text-gray-400">No colleges yet</p>}
        {colleges.map(c => (
          <div key={c._id} className="flex items-center justify-between py-3">
            <div>
              {editId === c._id ? (
                <input className="input mr-3" value={editName} onChange={e => setEditName(e.target.value)} />
              ) : (
                <span className="font-medium">{c.name}</span>
              )}
              {c.university && (
                <span className="ml-2 text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                  {c.university.name}
                </span>
              )}
            </div>
            <div className="flex gap-2">
              {editId === c._id ? (
                <>
                  <button onClick={() => save(c._id)} className="text-xs px-3 py-1 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 font-medium">Save</button>
                  <button onClick={() => setEditId(null)} className="text-xs px-3 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 font-medium">Cancel</button>
                </>
              ) : (
                <>
                  <button onClick={() => { setEditId(c._id); setEditName(c.name); }} className="text-xs px-3 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 font-medium">Edit</button>
                  <button onClick={() => del(c._id)} className="text-xs px-3 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 font-medium">Delete</button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
