import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { HomePage } from './pages/HomePage';
import { AuthPage } from './pages/AuthPage';
import { StudentDashboard } from './pages/StudentDashboard';
import { TeacherDashboard } from './pages/TeacherDashboard';
import { TechnicianDashboard } from './pages/TechnicianDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { SharedProtocolPage } from './pages/SharedProtocolPage';
// @ts-ignore
import { VirtualLabPage } from './pages/VirtualLabPage';
// @ts-ignore
import { ScientificDictionaryPage } from './pages/ScientificDictionaryPage';
// @ts-ignore
import { TechniqueAnimationsPage } from './pages/TechniqueAnimationsPage';
import { PageTransitionProvider } from './components/effects/PageTransitionProvider';
import type { UserRole } from './types';

const ProtectedRoute: React.FC<{
  allowedRoles: UserRole[];
  children: React.ReactNode;
}> = ({ allowedRoles, children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-[#EAF8F0] flex items-center justify-center text-sm font-semibold text-[#0B8F68]">
        Loading AAYVAGAM...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user.role) && user.role !== 'admin') {
    return <Navigate to={`/${user.role}`} replace />;
  }
  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <PageTransitionProvider>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<AuthPage />} />
            <Route path="/virtual-lab" element={<VirtualLabPage />} />
            <Route path="/dictionary" element={<ScientificDictionaryPage />} />
            <Route path="/techniques" element={<TechniqueAnimationsPage />} />
            <Route
              path="/student/*"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/teacher/*"
              element={
                <ProtectedRoute allowedRoles={['teacher']}>
                  <TeacherDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/technician/*"
              element={
                <ProtectedRoute allowedRoles={['technician']}>
                  <TechnicianDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/*"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/protocol/:token"
              element={
                <ProtectedRoute allowedRoles={['student', 'teacher', 'technician', 'admin']}>
                  <SharedProtocolPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </PageTransitionProvider>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
