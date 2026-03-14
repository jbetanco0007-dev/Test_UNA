import AdminAttemptsTable from './AdminAttemptsTable'

function AdminDashboardResultsSection({ attempts }) {
  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-black italic text-white">
        Resultados de estudiantes
      </h2>

      <AdminAttemptsTable attempts={attempts} />
    </section>
  )
}

export default AdminDashboardResultsSection