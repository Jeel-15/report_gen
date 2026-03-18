import { useEffect, useState } from 'react';
import API from '../../utils/api';
import toast from 'react-hot-toast';
import Loader from '../../components/Loader';

export default function ManageDegrees() {
  const [degrees, setDegrees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('');

  const load = () => API.get('/admin/degrees').then(r => setDegrees(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    await API.post('/admin/degrees', { name });
    toast.success('Degree added');
    setName('');
    load();
  };

  const save = async (id) => {
    await API.put(`/admin/degrees/${id}`, { name: editName });
    toast.success('Updated');
    setEditId(null);
    load();
  };

  const del = async (id) => {
    if (!confirm('Delete this degree and all its majors?')) return;
    await API.delete(`/admin/degrees/${id}`);
    toast.success('Deleted');
    load();
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="page-title mb-6">Manage Degrees</h1>

      <form onSubmit={add} className="card flex gap-3 mb-6">
        <input
          className="input flex-1"
          placeholder="New degree name (e.g. Science)"
          value={name}
          onChange={e => setName(e.target.value)}
        />
        <button className="btn-primary px-6">Add</button>
      </form>

      <div className="card divide-y">
        {degrees.length === 0 && <p className="text-center py-8 text-gray-400">No degrees yet</p>}
        {degrees.map(d => (
          <div key={d._id} className="flex items-center justify-between py-3">
            {editId === d._id ? (
              <input
                className="input flex-1 mr-3"
                value={editName}
                onChange={e => setEditName(e.target.value)}
              />
            ) : (
              <span className="font-medium">{d.name}</span>
            )}
            <div className="flex gap-2">
              {editId === d._id ? (
                <>
                  <button onClick={() => save(d._id)} className="text-xs px-3 py-1 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 font-medium">Save</button>
                  <button onClick={() => setEditId(null)} className="text-xs px-3 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 font-medium">Cancel</button>
                </>
              ) : (
                <>
                  <button onClick={() => { setEditId(d._id); setEditName(d.name); }} className="text-xs px-3 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 font-medium">Edit</button>
                  <button onClick={() => del(d._id)} className="text-xs px-3 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 font-medium">Delete</button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
