import { useEffect, useState } from 'react'
import DashboardLayout from '../../layouts/DashboardLayout'
import Card from '../../components/ui/Card'
import PageHeader from '../../components/ui/PageHeader'
import LogoutButton from '../../components/ui/LogoutButton'
import UnitCard from '../../components/ui/UnitCard'
import { useAuth } from '../../features/auth/auth.hooks'
import { getStudentDashboardData } from '../../features/students/students.service'
import { MODULE_INFO } from '../../constants/moduleStructure'

function StudentDashboardPage() {
  const { profile } = useAuth()

  const [dashboardData, setDashboardData] = useState({
    summary: null,
    units: [],
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadDashboard() {
      setLoading(true)
      setError('')

      try {
        const data = await getStudentDashboardData()

        if (!isMounted) return

        setDashboardData({
          summary: data.summary,
          units: data.units,
        })
      } catch (err) {
        if (!isMounted) return
        setError(err.message || 'No se pudo cargar el panel del estudiante')
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadDashboard()

    return () => {
      isMounted = false
    }
  }, [])

  const totalUnits = dashboardData.units.length
  const totalEncounters = dashboardData.units.reduce(
    (accumulator, unit) => accumulator + unit.encounters.length,
    0
  )

  return (
    <DashboardLayout
      title={MODULE_INFO.name}
      subtitle={`Código ${MODULE_INFO.code} · ${totalUnits} unidades · ${totalEncounters} encuentros`}
    >
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <PageHeader
          title="Panel del estudiante"
          subtitle="Explora el módulo por unidades, encuentros, materiales, prácticas, tests y entregas."
        />
        <LogoutButton />
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-4">
        <Card className="p-6">
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-400">
            Estudiante
          </h3>
          <p className="mt-2 text-lg font-bold text-white">
            {profile?.nombre || 'Sin nombre'}
          </p>
        </Card>

        <Card className="p-6">
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-400">
            Carrera
          </h3>
          <p className="mt-2 text-lg font-bold text-white">
            {profile?.carrera || 'Sin carrera'}
          </p>
        </Card>

        <Card className="p-6">
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-400">
            Grupo
          </h3>
          <p className="mt-2 text-lg font-bold text-white">
            {profile?.grupo || 'Sin grupo'}
            {profile?.turno ? ` · ${profile.turno}` : ''}
          </p>
        </Card>

        <Card className="p-6">
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-400">
            Progreso general
          </h3>
          <p className="mt-2 text-lg font-bold text-white">
            {dashboardData.summary?.avg_progress_percent ?? 0}%
          </p>
        </Card>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-3xl border border-slate-800 bg-[#11141b] p-8 text-slate-300">
          Cargando panel académico...
        </div>
      ) : (
        <div className="grid gap-8 xl:grid-cols-2">
          {dashboardData.units.map((unit) => (
            <UnitCard key={unit.id} unit={unit} />
          ))}
        </div>
      )}
    </DashboardLayout>
  )
}

export default StudentDashboardPage