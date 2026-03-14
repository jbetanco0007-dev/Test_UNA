import Card from './Card'

function AdminDashboardSummaryCards({
  profile = null,
  tests = [],
  attempts = [],
  averageScore = '0.00',
  totalSubmittedAttempts = 0,
}) {
  const safeUserName = profile?.nombre?.trim() || 'Sin nombre'
  const safeRole = profile?.rol?.trim() || 'Sin rol'
  const totalTests = Array.isArray(tests) ? tests.length : 0
  const totalAttempts = Array.isArray(attempts) ? attempts.length : 0

  const summaryItems = [
    {
      title: 'Usuario',
      value: safeUserName,
      helper: null,
    },
    {
      title: 'Rol',
      value: safeRole,
      helper: null,
    },
    {
      title: 'Total tests',
      value: totalTests,
      helper: null,
    },
    {
      title: 'Total intentos',
      value: totalAttempts,
      helper: null,
    },
    {
      title: 'Promedio',
      value: averageScore,
      helper: `${totalSubmittedAttempts} enviados`,
    },
  ]

  return (
    <div className="mb-8 grid gap-6 lg:grid-cols-5">
      {summaryItems.map((item) => (
        <Card key={item.title} className="p-6">
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-400">
            {item.title}
          </h3>

          <p className="mt-2 text-lg font-bold text-white">{item.value}</p>

          {item.helper ? (
            <p className="mt-1 text-xs text-slate-400">{item.helper}</p>
          ) : null}
        </Card>
      ))}
    </div>
  )
}

export default AdminDashboardSummaryCards