import Card from './Card'
import AdminTestCard from './AdminTestCard'

function AdminDashboardTestsSection({ tests, onSave }) {
  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-black italic text-white">
        Configuración de tests
      </h2>

      <div className="space-y-6">
        {tests.length > 0 ? (
          tests.map((test) => (
            <AdminTestCard
              key={test.test_id ?? test.id}
              test={test}
              onSave={onSave}
            />
          ))
        ) : (
          <Card className="p-6">
            <p className="text-slate-300">
              No hay tests disponibles para mostrar.
            </p>
          </Card>
        )}
      </div>
    </section>
  )
}

export default AdminDashboardTestsSection