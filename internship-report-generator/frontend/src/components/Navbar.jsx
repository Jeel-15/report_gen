import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  if (!user) return null;
  const isAdmin = user.role === 'admin';
  const handleLogout = () => { logout(); nav('/login'); };

  return (
    <nav className="bg-white/80 backdrop-blur-xl border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to={isAdmin ? '/admin' : '/dashboard'} className="flex items-center gap-2">
            <span className="text-2xl">📝</span>
            <span className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">ReportGen</span>
          </Link>

          <div className="flex items-center gap-1 overflow-x-auto">
            {isAdmin ? (
              <>
                <NL to="/admin">Dashboard</NL>
                <NL to="/admin/degrees">Degrees</NL>
                <NL to="/admin/majors">Majors</NL>
                <NL to="/admin/universities">Universities</NL>
                <NL to="/admin/colleges">Colleges</NL>
                <NL to="/admin/industries">Industries</NL>
                <NL to="/admin/users">Students</NL>
                <NL to="/admin/services">Services</NL>
                <NL to="/admin/payments">Payments</NL>
                <NL to="/admin/reports">Reports</NL>
              </>
            ) : (
              <>
                <NL to="/dashboard">Home</NL>
                <NL to="/profile">Profile</NL>
                <NL to="/my-reports">Reports</NL>
                <NL to="/new-report">New Report</NL>
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-gray-600 hidden sm:block">{user.name}</span>
            <button onClick={handleLogout} className="bg-gray-100 hover:bg-red-50 hover:text-red-600 text-gray-600 px-3 py-1.5 rounded-lg text-sm font-medium transition-all">Logout</button>
          </div>
        </div>
      </div>
    </nav>
  );
}

function NL({ to, children }) {
  return <Link to={to} className="px-2 py-1.5 rounded-lg text-xs font-medium text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 transition-all whitespace-nowrap">{children}</Link>;
}