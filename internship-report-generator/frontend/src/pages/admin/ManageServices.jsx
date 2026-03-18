import { useEffect, useState } from 'react';
import API from '../../utils/api';
import toast from 'react-hot-toast';
import Loader from '../../components/Loader';

export default function ManageServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', type: 'resume', basePrice: '' });
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const load = () => API.get('/admin/services').then(r => setServices(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    await API.post('/admin/services', { ...form, basePrice: Number(form.basePrice) });
    toast.success('Service added');
    setForm({ name: '', type: 'resume', basePrice: '' });
    load();
  };

  const save = async (id) => {
    await API.put(`/admin/services/${id}`, { ...editForm, basePrice: Number(editForm.basePrice) });
    toast.success('Updated');
    setEditId(null);
    load();
  };

  const del = async (id) => {
    if (!confirm('Delete this service?')) return;
    await API.delete(`/admin/services/${id}`);
    toast.success('Deleted');
    load();
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="page-title mb-6">Manage Services</h1>

      <form onSubmit={add} className="card flex gap-3 mb-6 flex-wrap">
        <input
          className="input flex-1 min-w-[140px]"
          placeholder="Service name"
          value={form.name}
          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
        />
        <select className="input" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
          <option value="resume">Resume</option>
          <option value="tasks">Tasks</option>
          <option value="report">Report</option>
          <option value="other">Other</option>
        </select>
        <input
          className="input w-28"
          type="number"
          placeholder="Base Price ₹"
          value={form.basePrice}
          onChange={e => setForm(f => ({ ...f, basePrice: e.target.value }))}
        />
        <button className="btn-primary px-6">Add</button>
      </form>

      <div className="card divide-y">
        {services.length === 0 && <p className="text-center py-8 text-gray-400">No services yet</p>}
        {services.map(s => (
          <div key={s._id} className="py-3">
            {editId === s._id ? (
              <div className="flex gap-3 flex-wrap items-center">
                <input className="input flex-1 min-w-[120px]" value={editForm.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} />
                <select className="input" value={editForm.type} onChange={e => setEditForm(f => ({ ...f, type: e.target.value }))}>
                  <option value="resume">Resume</option>
                  <option value="tasks">Tasks</option>
                  <option value="report">Report</option>
                  <option value="other">Other</option>
                </select>
                <input className="input w-28" type="number" value={editForm.basePrice} onChange={e => setEditForm(f => ({ ...f, basePrice: e.target.value }))} />
                <button onClick={() => save(s._id)} className="text-xs px-3 py-1 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 font-medium">Save</button>
                <button onClick={() => setEditId(null)} className="text-xs px-3 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 font-medium">Cancel</button>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-medium">{s.name}</span>
                  <span className="ml-2 text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full capitalize">{s.type}</span>
                  <span className="ml-2 text-sm text-green-700 font-semibold">₹{s.basePrice}</span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { setEditId(s._id); setEditForm({ name: s.name, type: s.type, basePrice: s.basePrice }); }}
                    className="text-xs px-3 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 font-medium">Edit</button>
                  <button onClick={() => del(s._id)} className="text-xs px-3 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 font-medium">Delete</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
