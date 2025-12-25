import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import { Layout } from './components/common/Layout'
import { ProtectedRoute } from './components/common/ProtectedRoute'
import { RoleBased } from './components/common/RoleBased'

// Pages
import CourseStudents from './pages/Teacher/CourseStudents'
import AssignmentReview from './pages/Teacher/AssignmentReview'
import SystemStatistics from './pages/Admin/SystemStatistics' // Новая страница
import Login from './pages/Auth/Login'
import Register from './pages/Auth/Register'
import Dashboard from './pages/Dashboard'
import Courses from './pages/Dashboard/Courses'
import Assignments from './pages/Dashboard/Assignments'
import Essays from './pages/Essays'
import CreateEssay from './pages/Essays/Create'
import Analysis from './pages/Analysis'
import Classification from './pages/Analysis/Classification'
import Profile from './pages/Profile'
import Admin from './pages/Admin'
import Students from './pages/Dashboard/Students'
import StudentResults from './pages/Essays/StudentResults'
import TeacherCourses from './pages/Dashboard/TeacherCourses'
import UserManagement from './pages/Admin/UserManagement'
import ReviewEssays from './pages/Teacher/ReviewEssays'
import CourseManagement from './pages/Admin/CourseManagement'

function AppContent() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" replace />} />
        <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" replace />} />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/assignments" element={<Assignments />} />
            <Route path="/essays" element={<Essays />} />
            <Route path="/essays/create" element={<CreateEssay />} />
            <Route path="/essays/results" element={<StudentResults />} />
            <Route path="/analysis" element={<Analysis />} />
            <Route path="/classification" element={<Classification />} />
            <Route path="/profile" element={<Profile />} />
            
            {/* Teacher routes */}
            <Route path="/teacher/courses" element={
              <RoleBased allowedRoles={['teacher', 'admin']}>
                <TeacherCourses />
              </RoleBased>
            } />
            <Route path="/teacher/review" element={
              <RoleBased allowedRoles={['teacher', 'admin']}>
                <ReviewEssays />
              </RoleBased>
            } />
            <Route path="/students" element={
              <RoleBased allowedRoles={['teacher', 'admin']}>
                <Students />
              </RoleBased>
            } />
            
            {/* Admin routes */}
            <Route path="/admin" element={
              <RoleBased allowedRoles={['admin']}>
                <Admin />
              </RoleBased>
            } />
            <Route path="/admin/users" element={
              <RoleBased allowedRoles={['admin']}>
                <UserManagement />
              </RoleBased>
            } />
            <Route path="/admin/courses" element={
              <RoleBased allowedRoles={['admin']}>
                <CourseManagement />
              </RoleBased>
            } />
            <Route path="/admin/statistics" element={
              <RoleBased allowedRoles={['admin']}>
                <SystemStatistics />
              </RoleBased>
            } />
          </Route>

          {/* Routes outside layout */}
          <Route path="/assignments/:id/review" element={
            <RoleBased allowedRoles={['teacher', 'admin']}>
              <AssignmentReview />
            </RoleBased>
          } />

          <Route path="/courses/:id/students" element={
            <RoleBased allowedRoles={['teacher', 'admin']}>
              <CourseStudents />
            </RoleBased>
          } />
        </Route>

        {/* 404 - перенаправление в зависимости от авторизации */}
        <Route path="*" element={
          user ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
        } />
      </Routes>
    </Router>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}