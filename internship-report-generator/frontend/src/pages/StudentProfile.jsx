import { useEffect, useState } from 'react';
import API from '../utils/api';
import toast from 'react-hot-toast';
import Loader from '../components/Loader';

const Field = ({ label, value, onChange, placeholder, required }) => (
  <div>
    <label className="block text-sm font-medium text-gray-600 mb-1">{label}{required && ' *'}</label>
    <input className="input-field" value={value || ''} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
  </div>
);

export default function StudentProfile() {
  const [profile, setProfile] = useState(null);
  const [degrees, setDegrees] = useState([]);
  const [majors, setMajors] = useState([]);
  const [universities, setUniversities] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [industries, setIndustries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState('');
  const [activeSection, setActiveSection] = useState('personal');

  // Form states
  const [personal, setPersonal] = useState({});
  const [collegeForm, setCollegeForm] = useState({});
  const [industryForm, setIndustryForm] = useState({});

  // For creating new entities inline
  const [newUni, setNewUni] = useState('');
  const [newCollege, setNewCollege] = useState('');
  const [newIndustry, setNewIndustry] = useState('');

  useEffect(() => {
    Promise.all([
      API.get('/student/profile'),
      API.get('/student/degrees'),
    ]).then(([pRes, dRes]) => {
      const p = pRes.data;
      setProfile(p);
      setDegrees(dRes.data);
      setPersonal({ name: p.name, villageCityName: p.villageCityName, tehsil: p.tehsil, district: p.district, state: p.state, phone: p.phone, whatsapp: p.whatsapp });
      setCollegeForm({ university: p.university?._id || '', college: p.college?._id || '', degree: p.degree?._id || '', major: p.major?._id || '', rollNumber: p.rollNumber, enrollmentNumber: p.enrollmentNumber });
      setIndustryForm({ industry: p.industry?._id || '', supervisorName: p.supervisorName, supervisorContact: p.supervisorContact });
      if (p.degree?._id) loadMajors(p.degree._id);
      loadUniversities();
      if (p.university?._id) loadColleges(p.university._id);
      loadIndustries();
    }).finally(() => setLoading(false));
  }, []);

  const loadMajors = (degId) => API.get(`/student/majors/${degId}`).then(r => setMajors(r.data));
  const loadUniversities = (q = '') => API.get(`/student/universities?q=${q}`).then(r => setUniversities(r.data));
  const loadColleges = (uniId) => API.get(`/student/colleges?university=${uniId}`).then(r => setColleges(r.data));
  const loadIndustries = (q = '') => API.get(`/student/industries?q=${q}`).then(r => setIndustries(r.data));

  const savePersonal = async () => {
    setSaving('personal');
    try {
      await API.put('/student/profile/personal', personal);
      toast.success('Personal details saved! ✅');
    } catch (e) { toast.error('Failed to save'); }
    setSaving('');
  };

  const saveCollege = async () => {
    setSaving('college');
    try {
      await API.put('/student/profile/college', collegeForm);
      toast.success('College details saved! ✅');
    } catch (e) { toast.error('Failed to save'); }
    setSaving('');
  };

  const saveIndustry = async () => {
    setSaving('industry');
    try {
      await API.put('/student/profile/industry', industryForm);
      toast.success('Industry details saved! ✅');
    } catch (e) { toast.error('Failed to save'); }
    setSaving('');
  };

  const createUniversity = async () => {
    if (!newUni.trim()) return;
    const { data } = await API.post('/student/universities', { name: newUni.trim() });
    setCollegeForm(f => ({ ...f, university: data._id }));
    loadUniversities();
    loadColleges(data._id);
    setNewUni('');
    toast.success('University added!');
  };

  const createCollege = async () => {
    if (!newCollege.trim() || !collegeForm.university) return toast.error('Select university first');
    const { data } = await API.post('/student/colleges', { name: newCollege.trim(), university: collegeForm.university });
    setCollegeForm(f => ({ ...f, college: data._id }));
    loadColleges(collegeForm.university);
    setNewCollege('');
    toast.success('College added!');
  };

  const createIndustry = async () => {
    if (!newIndustry.trim()) return;
    const { data } = await API.post('/student/industries', { name: newIndustry.trim() });
    setIndustryForm(f => ({ ...f, industry: data._id }));
    loadIndustries();
    setNewIndustry('');
    toast.success('Industry added!');
  };

  if (loading) return <Loader />;

  const tabs = [
    { key: 'personal', icon: '👤', label: 'Personal Details' },
    { key: 'college',  icon: '🎓', label: 'College Details' },
    { key: 'industry', icon: '🏢', label: 'Industry Details' },
  ];

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="page-title mb-6">My Profile</h1>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setActiveSection(t.key)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm whitespace-nowrap transition-all
              ${activeSection === t.key ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-gray-600 border hover:bg-gray-50'}`}>
            <span>{t.icon}</span> {t.label}
          </button>
        ))}
      </div>

      {/* Section 1: Personal */}
      {activeSection === 'personal' && (
        <div className="card">
          <h2 className="text-lg font-bold mb-4">👤 Personal Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Name (as per record)" value={personal.name} onChange={v => setPersonal(p => ({...p, name: v}))} required />
            <Field label="Village/City" value={personal.villageCityName} onChange={v => setPersonal(p => ({...p, villageCityName: v}))} placeholder="Your city/village" />
            <Field label="Tehsil" value={personal.tehsil} onChange={v => setPersonal(p => ({...p, tehsil: v}))} />
            <Field label="District" value={personal.district} onChange={v => setPersonal(p => ({...p, district: v}))} />
            <Field label="State" value={personal.state} onChange={v => setPersonal(p => ({...p, state: v}))} />
            <Field label="Phone" value={personal.phone} onChange={v => setPersonal(p => ({...p, phone: v}))} />
            <Field label="WhatsApp" value={personal.whatsapp} onChange={v => setPersonal(p => ({...p, whatsapp: v}))} />
          </div>
          <button onClick={savePersonal} disabled={saving === 'personal'} className="btn-primary mt-6 w-full">
            {saving === 'personal' ? 'Saving...' : '💾 Save Personal Details'}
          </button>
        </div>
      )}

      {/* Section 2: College */}
      {activeSection === 'college' && (
        <div className="card">
          <h2 className="text-lg font-bold mb-4">🎓 College/Institute Details</h2>
          <div className="space-y-4">
            {/* University */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">University/Board Name</label>
              <select className="input-field" value={collegeForm.university}
                onChange={e => { setCollegeForm(f => ({...f, university: e.target.value, college: ''})); if(e.target.value) loadColleges(e.target.value); }}>
                <option value="">Select University</option>
                {universities.map(u => <option key={u._id} value={u._id}>{u.name}</option>)}
              </select>
              <div className="flex gap-2 mt-2">
                <input className="input-field text-sm" placeholder="Or add new university..." value={newUni} onChange={e => setNewUni(e.target.value)} />
                <button onClick={createUniversity} className="btn-primary text-xs px-3 whitespace-nowrap">+ Add</button>
              </div>
            </div>

            {/* College */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">College/Institute Name</label>
              <select className="input-field" value={collegeForm.college} onChange={e => setCollegeForm(f => ({...f, college: e.target.value}))}>
                <option value="">Select College</option>
                {colleges.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
              <div className="flex gap-2 mt-2">
                <input className="input-field text-sm" placeholder="Or add new college..." value={newCollege} onChange={e => setNewCollege(e.target.value)} />
                <button onClick={createCollege} className="btn-primary text-xs px-3 whitespace-nowrap">+ Add</button>
              </div>
            </div>

            {/* Degree & Major */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Degree</label>
                <select className="input-field" value={collegeForm.degree}
                  onChange={e => { setCollegeForm(f => ({...f, degree: e.target.value, major: ''})); if(e.target.value) loadMajors(e.target.value); }}>
                  <option value="">Select Degree</option>
                  {degrees.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Major</label>
                <select className="input-field" value={collegeForm.major} onChange={e => setCollegeForm(f => ({...f, major: e.target.value}))}>
                  <option value="">Select Major</option>
                  {majors.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Roll Number" value={collegeForm.rollNumber} onChange={v => setCollegeForm(f => ({...f, rollNumber: v}))} placeholder="Not compulsory" />
              <Field label="Enrollment Number" value={collegeForm.enrollmentNumber} onChange={v => setCollegeForm(f => ({...f, enrollmentNumber: v}))} placeholder="Not compulsory" />
            </div>
          </div>
          <button onClick={saveCollege} disabled={saving === 'college'} className="btn-primary mt-6 w-full">
            {saving === 'college' ? 'Saving...' : '💾 Save College Details'}
          </button>
        </div>
      )}

      {/* Section 3: Industry */}
      {activeSection === 'industry' && (
        <div className="card">
          <h2 className="text-lg font-bold mb-4">🏢 Industry/Company Details</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Industry/Company Name</label>
              <select className="input-field" value={industryForm.industry} onChange={e => setIndustryForm(f => ({...f, industry: e.target.value}))}>
                <option value="">Select Industry</option>
                {industries.map(i => <option key={i._id} value={i._id}>{i.name}</option>)}
              </select>
              <div className="flex gap-2 mt-2">
                <input className="input-field text-sm" placeholder="Or add new industry/company..." value={newIndustry} onChange={e => setNewIndustry(e.target.value)} />
                <button onClick={createIndustry} className="btn-primary text-xs px-3 whitespace-nowrap">+ Add</button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Supervisor Name" value={industryForm.supervisorName} onChange={v => setIndustryForm(f => ({...f, supervisorName: v}))} placeholder="Not compulsory" />
              <Field label="Supervisor Contact" value={industryForm.supervisorContact} onChange={v => setIndustryForm(f => ({...f, supervisorContact: v}))} placeholder="Not compulsory" />
            </div>
          </div>
          <button onClick={saveIndustry} disabled={saving === 'industry'} className="btn-primary mt-6 w-full">
            {saving === 'industry' ? 'Saving...' : '💾 Save Industry Details'}
          </button>
        </div>
      )}
    </div>
  );
}