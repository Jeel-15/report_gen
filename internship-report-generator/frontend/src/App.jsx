import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import StudentProfile from './pages/StudentProfile';
import ReportForm from './pages/ReportForm';
import ReportView from './pages/ReportView';
import MyReports from './pages/MyReports';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManageDegrees from './pages/admin/ManageDegrees';
import ManageMajors from './pages/admin/ManageMajors';
import ManageUniversities from './pages/admin/ManageUniversities';
import ManageColleges from './pages/admin/ManageColleges';
import ManageIndustries from './pages/admin/ManageIndustries';
import ManageServices from './pages/admin/ManageServices';
import ManagePayments from './pages/admin/ManagePayments';
import ManageReports from './pages/admin/ManageReports';

export default function App() {
  const { user } = useAuth();
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Routes>
        <Route path="/login" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />

        <Route path="/dashboard"    element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/profile"      element={<ProtectedRoute><StudentProfile /></ProtectedRoute>} />
        <Route path="/new-report"   element={<ProtectedRoute><ReportForm /></ProtectedRoute>} />
        <Route path="/report/:id"   element={<ProtectedRoute><ReportView /></ProtectedRoute>} />
        <Route path="/my-reports"   element={<ProtectedRoute><MyReports /></ProtectedRoute>} />

        <Route path="/admin"               element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/admin/users"         element={<AdminRoute><ManageUsers /></AdminRoute>} />
        <Route path="/admin/degrees"       element={<AdminRoute><ManageDegrees /></AdminRoute>} />
        <Route path="/admin/majors"        element={<AdminRoute><ManageMajors /></AdminRoute>} />
        <Route path="/admin/universities"  element={<AdminRoute><ManageUniversities /></AdminRoute>} />
        <Route path="/admin/colleges"      element={<AdminRoute><ManageColleges /></AdminRoute>} />
        <Route path="/admin/industries"    element={<AdminRoute><ManageIndustries /></AdminRoute>} />
        <Route path="/admin/services"      element={<AdminRoute><ManageServices /></AdminRoute>} />
        <Route path="/admin/payments"      element={<AdminRoute><ManagePayments /></AdminRoute>} />
        <Route path="/admin/reports"       element={<AdminRoute><ManageReports /></AdminRoute>} />

        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </div>
  );
}