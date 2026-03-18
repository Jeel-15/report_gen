import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';

export default function MyReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => API.get('/reports/my').then(r => setReports(r.data)).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const del = async (id) => {
    if (!confirm('Delete this report?')) return;
    await API.delete(`/reports/${id}`);
    toast.success('Deleted');
    load();
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="page-title">My Reports</h1>
        <Link to="/new-report" className="btn-primary text-sm">+ New Report</Link>
      </div>

      {reports.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <p className="text-5xl mb-4">📭</p>
          <p className="text-lg">No reports yet</p>
          <Link to="/new-report" className="btn-primary inline-block mt-4">Create First Report</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map(r => (
            <div key={r._id} className="card flex items-center justify-between">
              <Link to={`/report/${r._id}`} className="flex items-center gap-3 flex-1">
                <span className="text-3xl">{r.internshipType?.icon || '📄'}</span>
                <div>
                  <p className="font-bold text-gray-800">{r.companyName}</p>
                  <p className="text-sm text-gray-400">
                    {r.internshipType?.name} • {r.projectTitle || 'No project title'} • {new Date(r.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </Link>
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-medium
                  ${r.status === 'generated' || r.status === 'edited' ? 'bg-green-100 text-green-700' :
                    r.status === 'generating' ? 'bg-yellow-100 text-yellow-700' :
                    r.status === 'error' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'}`}>
                  {r.status}
                </span>
                <button onClick={() => del(r._id)} className="text-red-400 hover:text-red-600 text-sm">🗑️</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}