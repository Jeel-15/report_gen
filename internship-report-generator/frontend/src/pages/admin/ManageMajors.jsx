import { useEffect, useState } from 'react';
import API from '../../utils/api';
import toast from 'react-hot-toast';
import Loader from '../../components/Loader';

export default function ManageMajors() {
  const [majors, setMajors] = useState([]);
  const [degrees, setDegrees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [degree, setDegree] = useState('');
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('');
  const [filterDegree, setFilterDegree] = useState('');

  const load = () => {
    const params = filterDegree ? { degree: filterDegree } : {};
    return API.get('/admin/majors', { params }).then(r => setMajors(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => {
    API.get('/admin/degrees').then(r => setDegrees(r.data));
    load();
  }, []);

  useEffect(() => { load(); }, [filterDegree]);

  const add = async (e) => {
    e.preventDefault();
    if (!name.trim() || !degree) return toast.error('Select a degree');
    await API.post('/admin/majors', { name, degree });
    toast.success('Major added');
    setName('');
    load();
  };

  const save = async (id) => {
    await API.put(`/admin/majors/${id}`, { name: editName });
    toast.success('Updated');
    setEditId(null);
    load();
  };

  const del = async (id) => {
    if (!confirm('Delete this major?')) return;
    await API.delete(`/admin/majors/${id}`);
    toast.success('Deleted');
    load();
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="page-title mb-6">Manage Majors</h1>

      <form onSubmit={add} className="card flex gap-3 mb-4">
        <select className="input" value={degree} onChange={e => setDegree(e.target.value)}>
          <option value="">Select Degree</option>
          {degrees.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
        </select>
        <input
          className="input flex-1"
          placeholder="Major name (e.g. BSC IT)"
          value={name}
          onChange={e => setName(e.target.value)}
        />
        <button className="btn-primary px-6">Add</button>
      </form>

      <div className="card mb-4 flex items-center gap-3">
        <label className="text-sm text-gray-500 font-medium">Filter:</label>
        <select className="input flex-1" value={filterDegree} onChange={e => setFilterDegree(e.target.value)}>
          <option value="">All Degrees</option>
          {degrees.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
        </select>
      </div>

      <div className="card divide-y">
        {majors.length === 0 && <p className="text-center py-8 text-gray-400">No majors yet</p>}
        {majors.map(m => (
          <div key={m._id} className="flex items-center justify-between py-3">
            <div>
              {editId === m._id ? (
                <input className="input mr-3" value={editName} onChange={e => setEditName(e.target.value)} />
              ) : (
                <span className="font-medium">{m.name}</span>
              )}
              <span className="ml-2 text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                {m.degree?.name || '—'}
              </span>
            </div>
            <div className="flex gap-2">
              {editId === m._id ? (
                <>
                  <button onClick={() => save(m._id)} className="text-xs px-3 py-1 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 font-medium">Save</button>
                  <button onClick={() => setEditId(null)} className="text-xs px-3 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 font-medium">Cancel</button>
                </>
              ) : (
                <>
                  <button onClick={() => { setEditId(m._id); setEditName(m.name); }} className="text-xs px-3 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 font-medium">Edit</button>
                  <button onClick={() => del(m._id)} className="text-xs px-3 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 font-medium">Delete</button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
