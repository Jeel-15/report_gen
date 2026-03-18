import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../utils/api';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';

export default function ManageReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => API.get('/admin/reports').then(r => setReports(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const del = async (id) => {
    if (!confirm('Delete this report?')) return;
    await API.delete(`/admin/reports/${id}`);
    toast.success('Deleted');
    load();
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="page-title mb-6">All Reports</h1>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-gray-500">
              <th className="pb-3 font-medium">Student</th>
              <th className="pb-3 font-medium">Company</th>
              <th className="pb-3 font-medium">Type</th>
              <th className="pb-3 font-medium">Status</th>
              <th className="pb-3 font-medium">Date</th>
              <th className="pb-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {reports.map(r => (
              <tr key={r._id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="py-3">
                  <p className="font-semibold">{r.user?.name}</p>
                  <p className="text-xs text-gray-400">{r.user?.email}</p>
                </td>
                <td className="py-3 text-gray-600">{r.companyName}</td>
                <td className="py-3 text-gray-500">{r.internshipType?.icon} {r.internshipType?.name}</td>
                <td className="py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium
                    ${r.status === 'generated' || r.status === 'edited' ? 'bg-green-100 text-green-700' :
                      r.status === 'generating' ? 'bg-yellow-100 text-yellow-700' :
                      r.status === 'error' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'}`}>
                    {r.status}
                  </span>
                </td>
                <td className="py-3 text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</td>
                <td className="py-3 space-x-2">
                  <Link to={`/report/${r._id}`} className="text-xs px-3 py-1 rounded-lg bg-indigo-50 text-indigo-600 font-medium hover:bg-indigo-100">
                    View
                  </Link>
                  <button onClick={() => del(r._id)} className="text-xs px-3 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 font-medium">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {reports.length === 0 && <p className="text-center py-8 text-gray-400">No reports yet</p>}
      </div>
    </div>
  );
}