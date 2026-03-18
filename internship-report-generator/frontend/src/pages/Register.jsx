import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';

const Field = ({ name, label, type = 'text', required = false, placeholder, value, onChange }) => (
  <div>
    <label className="block text-sm font-medium text-gray-600 mb-1">{label}</label>
    <input name={name} type={type} required={required} value={value} onChange={onChange}
      className="input-field" placeholder={placeholder} />
  </div>
);

export default function Register() {
  const { login } = useAuth();
  const [form, setForm] = useState({
    name: '', email: '', password: '', college: '', course: '', semester: '', rollNumber: '',
  });
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be 6+ characters');
    setLoading(true);
    try {
      const { data } = await API.post('/auth/register', form);
      login(data);
      toast.success('Account created! 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">🎓</div>
          <h1 className="text-3xl font-bold text-gray-800">Create Account</h1>
          <p className="text-gray-500 mt-2">Fill the basics — you can update later</p>
        </div>

        <div className="card">
          <form onSubmit={submit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field name="name"     label="Full Name *"  required placeholder="John Doe" value={form.name} onChange={handle} />
              <Field name="email"    label="Email *"      required placeholder="you@email.com" type="email" value={form.email} onChange={handle} />
              <Field name="password" label="Password *"   required placeholder="Min 6 chars" type="password" value={form.password} onChange={handle} />
              <Field name="college"  label="College"      placeholder="Your College" value={form.college} onChange={handle} />
              <Field name="course"   label="Course"       placeholder="B.Tech / BCA / BBA..." value={form.course} onChange={handle} />
              <Field name="semester" label="Semester"      placeholder="6th" value={form.semester} onChange={handle} />
            </div>
            <Field name="rollNumber" label="Roll Number" placeholder="Optional" value={form.rollNumber} onChange={handle} />

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? 'Creating...' : 'Create Account →'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-600 font-semibold hover:underline">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}