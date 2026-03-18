import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../utils/api';
import Loader from '../../components/Loader';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/admin/stats').then(r => setStats(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const cards = [
    { label: 'Total Students',    value: stats?.totalUsers,   emoji: '👨‍🎓', to: '/admin/users',   color: 'from-blue-500 to-blue-600' },
    { label: 'Internship Types',  value: stats?.totalTypes,   emoji: '📋', to: '/admin/types',   color: 'from-purple-500 to-purple-600' },
    { label: 'Total Reports',     value: stats?.totalReports, emoji: '📄', to: '/admin/reports', color: 'from-green-500 to-green-600' },
    { label: 'Generated',         value: stats?.generated,    emoji: '✅', to: '/admin/reports', color: 'from-emerald-500 to-emerald-600' },
    { label: 'Pending',           value: stats?.pending,      emoji: '⏳', to: '/admin/reports', color: 'from-yellow-500 to-orange-500' },
  ];

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="page-title mb-8">Admin Dashboard</h1>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {cards.map(c => (
          <Link key={c.label} to={c.to}
            className={`bg-gradient-to-br ${c.color} text-white rounded-2xl p-5 hover:scale-105 transition-transform`}>
            <p className="text-3xl">{c.emoji}</p>
            <p className="text-3xl font-bold mt-2">{c.value}</p>
            <p className="text-sm opacity-80 mt-1">{c.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link to="/admin/users"   className="card hover:shadow-md transition-all text-center">
          <p className="text-4xl mb-2">👨‍🎓</p><p className="font-bold">Manage Users</p>
        </Link>
        <Link to="/admin/types"   className="card hover:shadow-md transition-all text-center">
          <p className="text-4xl mb-2">📋</p><p className="font-bold">Manage Internship Types</p>
        </Link>
        <Link to="/admin/reports" className="card hover:shadow-md transition-all text-center">
          <p className="text-4xl mb-2">📄</p><p className="font-bold">View All Reports</p>
        </Link>
      </div>
    </div>
  );
}