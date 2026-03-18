import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import Loader from '../components/Loader';

const STATUS_MAP = {
  generating: { bg: 'bg-yellow-100', text: 'text-yellow-700', label: '⏳ Generating' },
  generated:  { bg: 'bg-green-100',  text: 'text-green-700',  label: '✅ Ready' },
  edited:     { bg: 'bg-blue-100',   text: 'text-blue-700',   label: '✏️ Edited' },
  error:      { bg: 'bg-red-100',    text: 'text-red-700',    label: '❌ Error' },
  pending:    { bg: 'bg-gray-100',   text: 'text-gray-700',   label: '🕐 Pending' },
};

export default function Dashboard() {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/reports/my').then(r => setReports(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Welcome */}
      <div className="card mb-8 bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-0">
        <h1 className="text-2xl font-bold">Welcome, {user.name}! 👋</h1>
        <p className="text-indigo-100 mt-1">
          {user.college && `${user.college} • `}{user.course && `${user.course} • `}Semester {user.semester || '—'}
        </p>
        <Link to="/new-report" className="inline-block mt-4 bg-white text-indigo-600 px-6 py-2.5 rounded-xl font-semibold hover:bg-indigo-50 transition-all">
          ✨ Generate New Report
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Reports" value={reports.length} emoji="📄" />
        <StatCard label="Ready" value={reports.filter(r => ['generated','edited'].includes(r.status)).length} emoji="✅" />
        <StatCard label="Generating" value={reports.filter(r => r.status === 'generating').length} emoji="⏳" />
        <StatCard label="Errors" value={reports.filter(r => r.status === 'error').length} emoji="❌" />
      </div>

      {/* Recent Reports */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-800">Recent Reports</h2>
          <Link to="/my-reports" className="text-sm text-indigo-600 font-medium hover:underline">View All →</Link>
        </div>

        {reports.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p className="text-4xl mb-3">📭</p>
            <p>No reports yet. Create your first one!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {reports.slice(0, 5).map(r => {
              const s = STATUS_MAP[r.status] || STATUS_MAP.pending;
              return (
                <Link key={r._id} to={`/report/${r._id}`}
                  className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:bg-gray-50 transition-all">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{r.internshipType?.icon || '📄'}</span>
                    <div>
                      <p className="font-semibold text-gray-800">{r.companyName}</p>
                      <p className="text-sm text-gray-400">{r.internshipType?.name} • {new Date(r.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>{s.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, emoji }) {
  return (
    <div className="card text-center">
      <p className="text-2xl">{emoji}</p>
      <p className="text-2xl font-bold text-gray-800 mt-1">{value}</p>
      <p className="text-xs text-gray-400 mt-1">{label}</p>
    </div>
  );
}