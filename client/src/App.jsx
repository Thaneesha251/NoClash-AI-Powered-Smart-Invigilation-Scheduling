import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import MyDuties from './pages/MyDuties';
import FacultyManagement from './pages/FacultyManagement';
import ExamManagement from './pages/ExamManagement';
import RoomManagement from './pages/RoomManagement';
import FacultyLeaveManagement from './pages/FacultyLeaveManagement';
import AdminLeaveManagement from './pages/AdminLeaveManagement';
import AiRuleEngine from './pages/AiRuleEngine';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* Protected Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/dashboard/faculty" element={<FacultyManagement />} />
            <Route path="/dashboard/exams" element={<ExamManagement />} />
            <Route path="/dashboard/rooms" element={<RoomManagement />} />
            <Route path="/dashboard/leaves" element={<AdminLeaveManagement />} />
            <Route path="/dashboard/schedule" element={<AiRuleEngine />} />
          </Route>

          {/* Protected Faculty Routes */}
          <Route element={<ProtectedRoute allowedRoles={['faculty']} />}>
            <Route path="/my-duties" element={<MyDuties />} />
            <Route path="/leaves" element={<FacultyLeaveManagement />} />
          </Route>

          {/* Catch-all fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
