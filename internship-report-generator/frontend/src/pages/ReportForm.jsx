import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../utils/api';
import toast from 'react-hot-toast';
import Loader from '../components/Loader';

export default function ReportForm() {
  const nav = useNavigate();
  const [profile, setProfile] = useState(null);
  const [degrees, setDegrees] = useState([]);
  const [majors, setMajors] = useState([]);
  const [industries, setIndustries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedMajor, setSelectedMajor] = useState(null);

  const [form, setForm] = useState({
    degree: '', major: '', industry: '',
    projectTitle: '', internshipTitle: '', academicYear: '',
    positionTitle: '', duration: '', startDate: '', endDate: '',
    supervisorName: '', supervisorContact: '',
    briefDescription: '', keySkills: '',
  });

  useEffect(() => {
    Promise.all([
      API.get('/student/profile'),
      API.get('/student/degrees'),
      API.get('/student/industries'),
    ]).then(([pRes, dRes, iRes]) => {
      const p = pRes.data;
      setProfile(p);
      setDegrees(dRes.data);
      setIndustries(iRes.data);
      // Pre-fill from profile
      setForm(f => ({
        ...f,
        degree: p.degree?._id || '',
        major: p.major?._id || '',
        industry: p.industry?._id || '',
        supervisorName: p.supervisorName || '',
        supervisorContact: p.supervisorContact || '',
        rollNumber: p.rollNumber || '',
      }));
      if (p.degree?._id) loadMajors(p.degree._id);
      if (p.major?._id) {
        API.get(`/student/major/${p.major._id}`).then(r => setSelectedMajor(r.data));
      }
    }).finally(() => setLoading(false));
  }, []);

  const loadMajors = (degId) => API.get(`/student/majors/${degId}`).then(r => setMajors(r.data));

  const handle = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (name === 'degree') {
      setForm(f => ({ ...f, major: '' }));
      setSelectedMajor(null);
      if (value) loadMajors(value);
    }
    if (name === 'major' && value) {
      API.get(`/student/major/${value}`).then(r => setSelectedMajor(r.data));
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.major) return toast.error('Select your major');
    if (!form.projectTitle) return toast.error('Enter project title');
    if (!form.briefDescription) return toast.error('Describe what you did');
    setSubmitting(true);
    try {
      const { data } = await API.post('/reports', form);
      toast.success('Report generation started! ✨');
      nav(`/report/${data.reportId}`);
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    setSubmitting(false);
  };

  if (loading) return <Loader />;

  if (!profile?.profileCompleted) {
    return (
      <div className="max-w-md mx-auto p-6 text-center">
        <div className="card">
          <p className="text-5xl mb-4">⚠️</p>
          <h2 className="text-xl font-bold mb-2">Complete Your Profile First</h2>
          <p className="text-gray-500 mb-4">Fill personal, college & industry details before generating report.</p>
          <button onClick={() => nav('/profile')} className="btn-primary">Go to Profile →</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="text-center mb-8">
        <h1 className="page-title">Generate Internship Report</h1>
        <p className="text-gray-500 mt-2">Your profile data is auto-filled. Just add project details! ✨</p>
      </div>

      <form onSubmit={submit} className="space-y-6">
        {/* Auto-filled info */}
        <div className="card bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
          <h3 className="font-bold text-green-800 mb-2">✅ Auto-filled from Profile</h3>
          <div className="text-sm text-green-700 grid grid-cols-2 gap-2">
            <p>📛 {profile.name}</p>
            <p>🎓 {profile.college?.name || 'Set in profile'}</p>
            <p>📚 {profile.degree?.name || 'Set degree'} — {profile.major?.name || 'Set major'}</p>
            <p>🏢 {profile.industry?.name || 'Set industry'}</p>
          </div>
        </div>

        {/* Degree & Major (can override) */}
        <div className="card">
          <h2 className="text-lg font-bold mb-4">① Degree & Major</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Degree *</label>
              <select name="degree" value={form.degree} onChange={handle} className="input-field" required>
                <option value="">Select</option>
                {degrees.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Major *</label>
              <select name="major" value={form.major} onChange={handle} className="input-field" required>
                <option value="">Select</option>
                {majors.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
              </select>
            </div>
          </div>
          {selectedMajor && (
            <div className="mt-3 bg-indigo-50 p-3 rounded-lg text-sm text-indigo-700">
              📝 Report Language: <strong>{selectedMajor.reportLanguage}</strong> | Content: <strong>{selectedMajor.reportContentType}</strong>
            </div>
          )}
        </div>

        {/* Project Details */}
        <div className="card">
          <h2 className="text-lg font-bold mb-4">② Project & Internship</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-1">Project Title *</label>
              <input name="projectTitle" value={form.projectTitle} onChange={handle} className="input-field" required placeholder="e.g., Inventory Management System" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Internship Title</label>
              <input name="internshipTitle" value={form.internshipTitle} onChange={handle} className="input-field" placeholder="e.g., Summer Internship" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Academic Year</label>
              <input name="academicYear" value={form.academicYear} onChange={handle} className="input-field" placeholder="2025-2026" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Position/Role</label>
              <input name="positionTitle" value={form.positionTitle} onChange={handle} className="input-field" placeholder="e.g., Intern Developer" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Duration</label>
              <input name="duration" value={form.duration} onChange={handle} className="input-field" placeholder="e.g., 6 weeks" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Start Date</label>
              <input name="startDate" type="date" value={form.startDate} onChange={handle} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">End Date</label>
              <input name="endDate" type="date" value={form.endDate} onChange={handle} className="input-field" />
            </div>
          </div>
        </div>

        {/* Brief Description */}
        <div className="card">
          <h2 className="text-lg font-bold mb-4">③ What did you do? (2-3 lines)</h2>
          <textarea name="briefDescription" value={form.briefDescription} onChange={handle}
            className="input-field min-h-[100px]" required
            placeholder="Write briefly about your work. AI will expand this into a full report based on your degree/major context!" />
          <div className="mt-3">
            <label className="block text-sm font-medium mb-1">Key Skills (optional)</label>
            <input name="keySkills" value={form.keySkills} onChange={handle} className="input-field" placeholder="React, Python, Tally, Chemistry Lab..." />
          </div>
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full text-lg py-4">
          {submitting ? '⏳ Submitting...' : '🚀 Generate My Report'}
        </button>
      </form>
    </div>
  );
}