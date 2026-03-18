import { useEffect, useState } from 'react';
import API from '../../utils/api';
import toast from 'react-hot-toast';
import Loader from '../../components/Loader';

export default function ManageIndustries() {
  const [industries, setIndustries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('');

  const load = () => API.get('/admin/industries').then(r => setIndustries(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const save = async (id) => {
    await API.put(`/admin/industries/${id}`, { name: editName });
    toast.success('Updated');
    setEditId(null);
    load();
  };

  const del = async (id) => {
    if (!confirm('Delete this industry?')) return;
    await API.delete(`/admin/industries/${id}`);
    toast.success('Deleted');
    load();
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="page-title mb-2">Manage Industries</h1>
      <p className="text-sm text-gray-500 mb-6">Industries are entered by students during registration. You can edit or delete them here.</p>

      <div className="card divide-y">
        {industries.length === 0 && <p className="text-center py-8 text-gray-400">No industries yet</p>}
        {industries.map(i => (
          <div key={i._id} className="flex items-center justify-between py-3">
            <div>
              {editId === i._id ? (
                <input className="input mr-3" value={editName} onChange={e => setEditName(e.target.value)} />
              ) : (
                <span className="font-medium">{i.name}</span>
              )}
              {i.createdBy && (
                <span className="ml-2 text-xs text-gray-400">by {i.createdBy.name}</span>
              )}
            </div>
            <div className="flex gap-2">
              {editId === i._id ? (
                <>
                  <button onClick={() => save(i._id)} className="text-xs px-3 py-1 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 font-medium">Save</button>
                  <button onClick={() => setEditId(null)} className="text-xs px-3 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 font-medium">Cancel</button>
                </>
              ) : (
                <>
                  <button onClick={() => { setEditId(i._id); setEditName(i.name); }} className="text-xs px-3 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 font-medium">Edit</button>
                  <button onClick={() => del(i._id)} className="text-xs px-3 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 font-medium">Delete</button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
