import { useEffect, useState } from 'react';
import API from '../../utils/api';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';

const emptySection = { key: '', title: '', description: '' };

const emptyForm = {
  name: '', description: '', aiPromptContext: '', icon: '📄',
  reportSections: [{ ...emptySection }], isActive: true,
};

export default function ManageTypes() {
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);

  const load = () => API.get('/internship-types/all').then(r => setTypes(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const resetForm = () => { setForm({ ...emptyForm, reportSections: [{ ...emptySection }] }); setEditId(null); setShowForm(false); };

  const startEdit = (t) => {
    setForm({
      name: t.name, description: t.description, aiPromptContext: t.aiPromptContext,
      icon: t.icon, reportSections: t.reportSections.length ? t.reportSections : [{ ...emptySection }],
      isActive: t.isActive,
    });
    setEditId(t._id);
    setShowForm(true);
  };

  const addSection = () => setForm(f => ({ ...f, reportSections: [...f.reportSections, { ...emptySection }] }));

  const removeSection = (i) => setForm(f => ({
    ...f, reportSections: f.reportSections.filter((_, idx) => idx !== i),
  }));

  const updateSection = (i, field, value) => {
    setForm(f => {
      const secs = [...f.reportSections];
      secs[i] = { ...secs[i], [field]: value };
      // Auto-generate key from title
      if (field === 'title') {
        secs[i].key = value.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 30);
      }
      return { ...f, reportSections: secs };
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.aiPromptContext) return toast.error('Fill required fields');
    setSaving(true);
    try {
      if (editId) {
        await API.put(`/internship-types/${editId}`, form);
        toast.success('Updated!');
      } else {
        await API.post('/internship-types', form);
        toast.success('Created!');
      }
      resetForm();
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    }
    setSaving(false);
  };

  const del = async (id) => {
    if (!confirm('Delete this internship type?')) return;
    await API.delete(`/internship-types/${id}`);
    toast.success('Deleted');
    load();
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="page-title">Internship Types</h1>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="btn-primary text-sm">
          + Add New Type
        </button>
      </div>

      {/* List */}
      <div className="grid gap-4 mb-8">
        {types.map(t => (
          <div key={t._id} className="card flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-4xl">{t.icon}</span>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-bold text-gray-800">{t.name}</p>
                  <span className={`px-2 py-0.5 rounded-full text-xs ${t.isActive ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                    {t.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="text-sm text-gray-400 mt-1">{t.description}</p>
                <p className="text-xs text-gray-300 mt-1">{t.reportSections?.length || 0} sections</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => startEdit(t)} className="btn-secondary text-xs px-3 py-1">✏️ Edit</button>
              <button onClick={() => del(t._id)} className="btn-danger text-xs px-3 py-1">🗑️</button>
            </div>
          </div>
        ))}
        {types.length === 0 && <p className="text-center py-8 text-gray-400">No types created yet</p>}
      </div>

      {/* Modal/Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl my-8">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold">{editId ? '✏️ Edit' : '➕ Add'} Internship Type</h2>
              <button onClick={resetForm} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
            </div>

            <form onSubmit={submit} className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="sm:col-span-1">
                  <label className="block text-sm font-medium mb-1">Icon</label>
                  <input value={form.icon} onChange={e => setForm(f => ({ ...f, icon: e.target.value }))}
                    className="input-field text-center text-3xl" />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-sm font-medium mb-1">Name *</label>
                  <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    className="input-field" placeholder="IT / Software Development" required />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Short Description</label>
                <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  className="input-field" placeholder="One-line description for students" />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">AI Prompt Context * <span className="text-gray-400">(This goes to AI for report generation)</span></label>
                <textarea value={form.aiPromptContext} onChange={e => setForm(f => ({ ...f, aiPromptContext: e.target.value }))}
                  className="input-field min-h-[150px]" required
                  placeholder="Describe what this type of internship involves, what topics the report should cover, what terminology to use..." />
              </div>

              {/* Sections */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-bold">Report Sections</label>
                  <button type="button" onClick={addSection}
                    className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1 rounded-lg font-medium hover:bg-indigo-100">
                    + Add Section
                  </button>
                </div>

                <div className="space-y-3">
                  {form.reportSections.map((sec, i) => (
                    <div key={i} className="flex gap-2 items-start bg-gray-50 p-3 rounded-xl">
                      <span className="text-gray-300 font-bold mt-3 text-sm">{i + 1}</span>
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input value={sec.title} onChange={e => updateSection(i, 'title', e.target.value)}
                          className="input-field text-sm" placeholder="Section Title (e.g. Introduction)" />
                        <input value={sec.description} onChange={e => updateSection(i, 'description', e.target.value)}
                          className="input-field text-sm" placeholder="What this section should contain" />
                      </div>
                      {form.reportSections.length > 1 && (
                        <button type="button" onClick={() => removeSection(i)}
                          className="text-red-400 hover:text-red-600 mt-3">✕</button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input type="checkbox" checked={form.isActive}
                  onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))}
                  className="w-4 h-4 rounded" id="active" />
                <label htmlFor="active" className="text-sm font-medium">Active (visible to students)</label>
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? 'Saving...' : editId ? 'Update Type' : 'Create Type'}
                </button>
                <button type="button" onClick={resetForm} className="btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}