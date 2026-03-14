import { Navigate, useRoutes } from 'react-router-dom'

import LoginPage from '../pages/auth/LoginPage'
import RegisterPage from '../pages/auth/RegisterPage'

import StudentDashboardPage from '../pages/student/StudentDashboardPage'
import EncounterPage from '../pages/student/EncounterPage'
import PracticePage from '../pages/student/PracticePage'

import AdminDashboardPage from '../pages/admin/AdminDashboardPage'
import AttemptReviewPage from '../pages/admin/AttemptReviewPage'

import QuizPage from '../pages/quiz/QuizPage'

import ProtectedRoute from '../guards/ProtectedRoute'
import RoleGuard from '../guards/RoleGuard'

function AppRouter() {
  return useRoutes([
    {
      path: '/',
      element: <Navigate to="/login" replace />,
    },

    {
      path: '/login',
      element: <LoginPage />,
    },

    {
      path: '/register',
      element: <RegisterPage />,
    },

    {
      path: '/student',
      element: (
        <ProtectedRoute>
          <RoleGuard allow={['student']}>
            <StudentDashboardPage />
          </RoleGuard>
        </ProtectedRoute>
      ),
    },

    {
      path: '/encounter/:encounterId',
      element: (
        <ProtectedRoute>
          <RoleGuard allow={['student']}>
            <EncounterPage />
          </RoleGuard>
        </ProtectedRoute>
      ),
    },

    {
      path: '/practice/:encounterId',
      element: (
        <ProtectedRoute>
          <RoleGuard allow={['student']}>
            <PracticePage />
          </RoleGuard>
        </ProtectedRoute>
      ),
    },

    {
      path: '/quiz/:encounterId',
      element: (
        <ProtectedRoute>
          <RoleGuard allow={['student']}>
            <QuizPage />
          </RoleGuard>
        </ProtectedRoute>
      ),
    },

    {
      path: '/admin',
      element: (
        <ProtectedRoute>
          <RoleGuard allow={['admin', 'teacher']}>
            <AdminDashboardPage />
          </RoleGuard>
        </ProtectedRoute>
      ),
    },

    {
      path: '/admin/attempt/:attemptId',
      element: (
        <ProtectedRoute>
          <RoleGuard allow={['admin', 'teacher']}>
            <AttemptReviewPage />
          </RoleGuard>
        </ProtectedRoute>
      ),
    },

    {
      path: '*',
      element: <Navigate to="/login" replace />,
    },
  ])
}

export default AppRouter