import { useMemo } from 'react'
import DashboardLayout from '../../layouts/DashboardLayout'
import PageHeader from '../../components/ui/PageHeader'
import LogoutButton from '../../components/ui/LogoutButton'
import Card from '../../components/ui/Card'
import AdminDashboardSummaryCards from '../../components/ui/AdminDashboardSummaryCards'
import AdminDashboardAnalyticsSection from '../../components/ui/AdminDashboardAnalyticsSection'
import AdminDashboardTestsSection from '../../components/ui/AdminDashboardTestsSection'
import AdminDashboardResultsSection from '../../components/ui/AdminDashboardResultsSection'
import { useAuth } from '../../features/auth/auth.hooks'
import useAdminDashboardData from '../../features/quizzes/useAdminDashboardData'
import {
  getSubmittedAttempts,
  getAverageSubmittedScore,
} from '../../utils/adminDashboard.metrics'

function AdminDashboardPage() {
  const { profile } = useAuth()

  const {
    tests = [],
    attempts = [],
    analytics = null,
    loading = false,
    pageError = '',
    handleSave,
  } = useAdminDashboardData()

  const totalSubmittedAttempts = useMemo(
    () => getSubmittedAttempts(attempts).length,
    [attempts]
  )

  const averageScore = useMemo(
    () => getAverageSubmittedScore(attempts),
    [attempts]
  )

  return (
    <DashboardLayout
      title="Panel administrativo"
      subtitle="Gestión académica, configuración y resultados"
    >
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <PageHeader
          title="Administración del módulo"
          subtitle="Configura los tests, revisa intentos y analiza el rendimiento académico."
        />
        <LogoutButton />
      </div>

      <AdminDashboardSummaryCards
        profile={profile}
        tests={tests}
        attempts={attempts}
        averageScore={averageScore}
        totalSubmittedAttempts={totalSubmittedAttempts}
      />

      {pageError ? (
        <Card className="mb-6 border-red-500/30 bg-red-500/10 p-4">
          <p className="text-red-200">{pageError}</p>
        </Card>
      ) : null}

      {loading ? (
        <Card className="p-6">
          <p className="text-slate-300">Cargando panel...</p>
        </Card>
      ) : (
        <div className="space-y-10">
          <AdminDashboardAnalyticsSection analytics={analytics} />

          <AdminDashboardTestsSection tests={tests} onSave={handleSave} />

          <AdminDashboardResultsSection attempts={attempts} />
        </div>
      )}
    </DashboardLayout>
  )
}

export default AdminDashboardPage