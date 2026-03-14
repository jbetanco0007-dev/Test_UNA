import Card from './Card'

function safeArray(value) {
  return Array.isArray(value) ? value : []
}

function safeNumber(value, fallback = 0) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function safeText(value, fallback = '—') {
  const normalized = String(value ?? '').trim()
  return normalized || fallback
}

function formatPercent(value) {
  return `${safeNumber(value).toFixed(2)}%`
}

function formatScore(value) {
  return safeNumber(value).toFixed(2)
}

function MetricCard({ label, value, helper = '' }) {
  return (
    <Card className="p-6">
      <h3 className="text-sm font-bold uppercase tracking-wide text-slate-400">
        {label}
      </h3>
      <p className="mt-2 text-2xl font-black text-white">{value}</p>
      {helper ? <p className="mt-2 text-xs text-slate-400">{helper}</p> : null}
    </Card>
  )
}

function EmptyState({ message }) {
  return (
    <Card className="p-6">
      <p className="text-slate-300">{message}</p>
    </Card>
  )
}

function DataTable({ headers, rows, emptyMessage }) {
  if (!rows.length) {
    return <EmptyState message={emptyMessage} />
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-800 bg-[#11141b]">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left">
          <thead className="bg-[#0a0c10]">
            <tr>
              {headers.map((header) => (
                <th
                  key={header.key}
                  className="px-4 py-4 text-sm font-bold text-slate-300"
                >
                  {header.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row, rowIndex) => (
              <tr
                key={row.key || rowIndex}
                className="border-t border-slate-800"
              >
                {row.cells.map((cell, cellIndex) => (
                  <td
                    key={`${row.key || rowIndex}-${cellIndex}`}
                    className={cell.className || 'px-4 py-4 text-sm text-slate-300'}
                  >
                    {cell.value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function AdminAnalyticsPanel({ analytics = null }) {
  const totals = {
    totalAttempts: safeNumber(analytics?.totals?.totalAttempts),
    totalCompletedAttempts: safeNumber(analytics?.totals?.totalCompletedAttempts),
    totalStudents: safeNumber(analytics?.totals?.totalStudents),
    totalGroups: safeNumber(analytics?.totals?.totalGroups),
    averageScorePoints: safeNumber(analytics?.totals?.averageScorePoints),
    averageScorePercent: safeNumber(analytics?.totals?.averageScorePercent),
    approvalRate: safeNumber(analytics?.totals?.approvalRate),
    topScore: safeNumber(analytics?.totals?.topScore),
  }

  const ranking = safeArray(analytics?.studentRanking)
  const groups = safeArray(analytics?.groupPerformance)
  const tests = safeArray(analytics?.testPerformance)

  const rankingRows = ranking.slice(0, 10).map((student, index) => ({
    key: `${safeText(student.student_id, safeText(student.student_email))}-${index}`,
    cells: [
      {
        value: index + 1,
        className: 'px-4 py-4 text-sm font-bold text-white',
      },
      {
        value: safeText(student.student_nombre),
        className: 'px-4 py-4 text-sm text-white',
      },
      {
        value: safeText(student.student_carrera),
        className: 'px-4 py-4 text-sm text-slate-300',
      },
      {
        value: safeText(student.student_grupo),
        className: 'px-4 py-4 text-sm text-slate-300',
      },
      {
        value: safeText(student.student_turno),
        className: 'px-4 py-4 text-sm text-slate-300',
      },
      {
        value: formatScore(student.score_points),
        className: 'px-4 py-4 text-sm text-cyan-400',
      },
      {
        value: formatPercent(student.score_percent),
        className: 'px-4 py-4 text-sm text-blue-400',
      },
      {
        value: safeText(student.test_title),
        className: 'px-4 py-4 text-sm text-slate-300',
      },
    ],
  }))

  const testRows = tests.map((test, index) => ({
    key: `${safeText(test.test_id, safeText(test.test_title))}-${index}`,
    cells: [
      {
        value: safeText(test.encounter_title),
        className: 'px-4 py-4 text-sm text-slate-300',
      },
      {
        value: safeText(test.test_title),
        className: 'px-4 py-4 text-sm text-white',
      },
      {
        value: safeNumber(test.attempts),
        className: 'px-4 py-4 text-sm text-slate-300',
      },
      {
        value: `${formatScore(test.average_score_points)} / ${formatScore(test.max_score)}`,
        className: 'px-4 py-4 text-sm text-cyan-400',
      },
      {
        value: formatPercent(test.average_score_percent),
        className: 'px-4 py-4 text-sm text-blue-400',
      },
      {
        value: formatPercent(test.approval_rate),
        className: 'px-4 py-4 text-sm text-green-400',
      },
      {
        value: formatScore(test.average_correct),
        className: 'px-4 py-4 text-sm text-green-400',
      },
      {
        value: formatScore(test.average_incorrect),
        className: 'px-4 py-4 text-sm text-red-400',
      },
      {
        value: formatScore(test.average_unanswered),
        className: 'px-4 py-4 text-sm text-yellow-400',
      },
    ],
  }))

  return (
    <div className="space-y-8">
      <section className="grid gap-6 lg:grid-cols-4">
        <MetricCard
          label="Intentos completados"
          value={totals.totalCompletedAttempts}
          helper={`${totals.totalAttempts} intentos totales`}
        />
        <MetricCard
          label="Promedio general"
          value={formatScore(totals.averageScorePoints)}
          helper={`${formatPercent(totals.averageScorePercent)} promedio`}
        />
        <MetricCard
          label="Tasa de aprobación"
          value={formatPercent(totals.approvalRate)}
          helper={`${totals.totalStudents} estudiantes evaluados`}
        />
        <MetricCard
          label="Grupos evaluados"
          value={totals.totalGroups}
          helper={`Mejor nota: ${formatScore(totals.topScore)}`}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-black italic text-white">
          Ranking de estudiantes
        </h2>

        <DataTable
          headers={[
            { key: 'rank', label: '#' },
            { key: 'student', label: 'Estudiante' },
            { key: 'career', label: 'Carrera' },
            { key: 'group', label: 'Grupo' },
            { key: 'shift', label: 'Turno' },
            { key: 'score', label: 'Puntaje' },
            { key: 'percent', label: '%' },
            { key: 'test', label: 'Test' },
          ]}
          rows={rankingRows}
          emptyMessage="Todavía no hay datos suficientes para el ranking."
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-black italic text-white">
          Rendimiento por grupo
        </h2>

        {!groups.length ? (
          <EmptyState message="Todavía no hay grupos con intentos completados." />
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            {groups.map((group, index) => (
              <Card
                key={`${safeText(group.key)}-${index}`}
                className="p-6"
              >
                <h3 className="text-lg font-bold text-white">
                  {safeText(group.carrera)}
                </h3>

                <p className="mt-1 text-sm text-slate-400">
                  {safeText(group.grupo)} · {safeText(group.turno)}
                </p>

                <div className="mt-5 space-y-2">
                  <p className="text-sm text-slate-300">
                    Estudiantes:{' '}
                    <span className="font-bold text-white">
                      {safeNumber(group.students)}
                    </span>
                  </p>
                  <p className="text-sm text-slate-300">
                    Intentos:{' '}
                    <span className="font-bold text-white">
                      {safeNumber(group.attempts)}
                    </span>
                  </p>
                  <p className="text-sm text-slate-300">
                    Promedio:{' '}
                    <span className="font-bold text-cyan-400">
                      {formatScore(group.average_score_points)}
                    </span>
                  </p>
                  <p className="text-sm text-slate-300">
                    Porcentaje:{' '}
                    <span className="font-bold text-blue-400">
                      {formatPercent(group.average_score_percent)}
                    </span>
                  </p>
                  <p className="text-sm text-slate-300">
                    Aprobación:{' '}
                    <span className="font-bold text-green-400">
                      {formatPercent(group.approval_rate)}
                    </span>
                  </p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-black italic text-white">
          Rendimiento por test
        </h2>

        <DataTable
          headers={[
            { key: 'encounter', label: 'Encuentro' },
            { key: 'test', label: 'Test' },
            { key: 'attempts', label: 'Intentos' },
            { key: 'average', label: 'Promedio' },
            { key: 'percent', label: '%' },
            { key: 'approval', label: 'Aprobación' },
            { key: 'correct', label: 'Correctas' },
            { key: 'incorrect', label: 'Incorrectas' },
            { key: 'unanswered', label: 'Sin resp.' },
          ]}
          rows={testRows}
          emptyMessage="Todavía no hay resultados para mostrar por test."
        />
      </section>
    </div>
  )
}

export default AdminAnalyticsPanel