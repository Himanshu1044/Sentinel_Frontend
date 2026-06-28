import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { SocketProvider } from './context/SocketContext'
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute'
import Layout from './components/Layout'

import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import IncidentsPage from './pages/IncidentsPage'
import IncidentDetailPage from './pages/IncidentDetailPage'
import ReportPage from './pages/ReportPage'
import EditIncidentPage from './pages/EditIncidentPage'
import MyReportsPage from './pages/MyReportsPage'
import ProfilePage from './pages/ProfilePage'
import AdminStatsPage from './pages/AdminStatsPage'
import AdminModerationPage from './pages/AdminModerationPage'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#161B22',
                color: '#F0F6FC',
                border: '1px solid #21262D',
                borderRadius: '10px',
                fontSize: '14px',
              },
              success: {
                iconTheme: { primary: '#16A34A', secondary: '#161B22' },
              },
              error: {
                iconTheme: { primary: '#DC2626', secondary: '#161B22' },
              },
            }}
          />
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* Protected routes */}
            <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/incidents" element={<IncidentsPage />} />
              <Route path="/incidents/:id" element={<IncidentDetailPage />} />
              <Route path="/incidents/:id/edit" element={<EditIncidentPage />} />
              <Route path="/report" element={<ReportPage />} />
              <Route path="/my-reports" element={<MyReportsPage />} />
              <Route path="/profile" element={<ProfilePage />} />

              {/* Admin routes */}
              <Route path="/admin" element={<AdminRoute><AdminStatsPage /></AdminRoute>} />
              <Route path="/admin/moderate" element={<AdminRoute><AdminModerationPage /></AdminRoute>} />
            </Route>

            {/* 404 */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
