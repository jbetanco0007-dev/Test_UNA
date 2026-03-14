import { Link } from 'react-router-dom'
import Card from './Card'

function safeArray(value) {
  return Array.isArray(value) ? value : []
}

function safeText(value, fallback = '—') {
  const normalized = String(value ?? '').trim()
  return normalized || fallback
}

function safeNumber(value, fallback = null) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function formatDate(dateValue) {
  if (!dateValue) return '—'

  const parsedDate = new Date(dateValue)

  if (Number.isNaN(parsedDate.getTime())) {
    return '—'
  }

  return parsedDate.toLocaleString()
}

function formatPercent(value) {
  const parsed = safeNumber(value)
  return parsed === null ? '—' : `${parsed.toFixed(2)}%`
}

function formatScore(score, maxScore) {
  const safeScoreValue = safeNumber(score)
  const safeMaxScoreValue = safeNumber(maxScore)

  if (safeScoreValue === null && safeMaxScoreValue === null) {
    return '—'
  }

  if (safeScoreValue === null) {
    return `— / ${safeMaxScoreValue}`
  }

  if (safeMaxScoreValue === null) {
    return `${safeScoreValue.toFixed(2)} / —`
  }

  return `${safeScoreValue.toFixed(2)} / ${safeMaxScoreValue.toFixed(2)}`
}

function getStatusLabel(status) {
  if (status === 'submitted') return 'Enviado'
  if (status === 'expired') return 'Expirado'
  if (status === 'in_progress') return 'En progreso'
  if (status === 'cancelled') return 'Cancelado'
  return safeText(status)
}

function getStatusClasses(status) {
  if (status === 'submitted') {
    return 'border border-green-500/30 bg-green-500/10 text-green-300'
  }

  if (status === 'expired') {
    return 'border border-amber-500/30 bg-amber-500/10 text-amber-300'
  }

  if (status === 'in_progress') {
    return 'border border-blue-500/30 bg-blue-500/10 text-blue-300'
  }

  if (status === 'cancelled') {
    return 'border border-red-500/30 bg-red-500/10 text-red-300'
  }

  return 'border border-slate-700 bg-slate-900 text-slate-300'
}

function getAttemptId(attempt) {
  return attempt?.attempt_id || attempt?.id || null
}

function getAttemptKey(attempt, index) {
  const attemptId = getAttemptId(attempt)

  if (attemptId) return String(attemptId)

  return [
    attempt?.student_id || 'student',
    attempt?.test_id || 'test',
    attempt?.attempt_number || 'attempt',
    index,
  ].join('-')
}

function normalizeAttempt(attempt) {
  const safeAttempt =
    attempt && typeof attempt === 'object' && !Array.isArray(attempt)
      ? attempt
      : {}

  return {
    attempt_id: getAttemptId(safeAttempt),
    student_nombre: safeText(safeAttempt.student_nombre || safeAttempt.nombre),
    student_email: safeText(safeAttempt.student_email || safeAttempt.email),
    student_carrera: safeText(safeAttempt.student_carrera || safeAttempt.carrera),
    student_grupo: safeText(safeAttempt.student_grupo || safeAttempt.grupo),
    encounter_title: safeText(
      safeAttempt.encounter_title || safeAttempt.encounter_id
    ),
    test_title: safeText(
      safeAttempt.test_title || safeAttempt.title || safeAttempt.test_id
    ),
    attempt_number: safeNumber(safeAttempt.attempt_number),
    status: safeText(safeAttempt.status),
    correct_count: safeNumber(safeAttempt.correct_count),
    incorrect_count: safeNumber(safeAttempt.incorrect_count),
    unanswered_count: safeNumber(safeAttempt.unanswered_count),
    score_percent: safeNumber(safeAttempt.score_percent),
    score_points: safeNumber(safeAttempt.score_points),
    max_score: safeNumber(safeAttempt.max_score),
    started_at: safeAttempt.started_at ?? null,
    submitted_at: safeAttempt.submitted_at ?? null,
  }
}

function TableHeader() {
  const headers = [
    'Estudiante',
    'Correo',
    'Carrera',
    'Grupo',
    'Encuentro',
    'Test',
    'Intento',
    'Estado',
    'Correctas',
    'Incorrectas',
    'Sin resp.',
    '%',
    'Nota',
    'Inicio',
    'Envío',
    'Revisar',
  ]

  return (
    <thead className="bg-[#0a0c10]">
      <tr>
        {headers.map((header) => (
          <th
            key={header}
            className="px-4 py-4 text-sm font-bold text-slate-300"
          >
            {header}
          </th>
        ))}
      </tr>
    </thead>
  )
}

function EmptyState() {
  return (
    <Card className="p-6">
      <p className="text-slate-300">Todavía no hay intentos registrados.</p>
    </Card>
  )
}

function AdminAttemptsTable({ attempts = [] }) {
  const normalizedAttempts = safeArray(attempts).map(normalizeAttempt)

  if (!normalizedAttempts.length) {
    return <EmptyState />
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-800 bg-[#11141b]">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left">
          <TableHeader />

          <tbody>
            {normalizedAttempts.map((attempt, index) => (
              <tr
                key={getAttemptKey(attempt, index)}
                className="border-t border-slate-800"
              >
                <td className="px-4 py-4 text-sm text-white">
                  {attempt.student_nombre}
                </td>

                <td className="px-4 py-4 text-sm text-slate-300">
                  {attempt.student_email}
                </td>

                <td className="px-4 py-4 text-sm text-slate-300">
                  {attempt.student_carrera}
                </td>

                <td className="px-4 py-4 text-sm text-slate-300">
                  {attempt.student_grupo}
                </td>

                <td className="px-4 py-4 text-sm text-slate-300">
                  {attempt.encounter_title}
                </td>

                <td className="px-4 py-4 text-sm text-slate-300">
                  {attempt.test_title}
                </td>

                <td className="px-4 py-4 text-sm text-slate-300">
                  {attempt.attempt_number ?? '—'}
                </td>

                <td className="px-4 py-4 text-sm text-slate-300">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClasses(
                      attempt.status
                    )}`}
                  >
                    {getStatusLabel(attempt.status)}
                  </span>
                </td>

                <td className="px-4 py-4 text-sm text-green-400">
                  {attempt.correct_count ?? '—'}
                </td>

                <td className="px-4 py-4 text-sm text-red-400">
                  {attempt.incorrect_count ?? '—'}
                </td>

                <td className="px-4 py-4 text-sm text-yellow-400">
                  {attempt.unanswered_count ?? '—'}
                </td>

                <td className="px-4 py-4 text-sm text-blue-400">
                  {formatPercent(attempt.score_percent)}
                </td>

                <td className="px-4 py-4 text-sm text-cyan-400">
                  {formatScore(attempt.score_points, attempt.max_score)}
                </td>

                <td className="px-4 py-4 text-sm text-slate-300">
                  {formatDate(attempt.started_at)}
                </td>

                <td className="px-4 py-4 text-sm text-slate-300">
                  {formatDate(attempt.submitted_at)}
                </td>

                <td className="px-4 py-4 text-sm text-slate-300">
                  {attempt.attempt_id ? (
                    <Link
                      to={`/admin/attempt/${attempt.attempt_id}`}
                      className="font-semibold text-blue-400 hover:text-blue-300 hover:underline"
                    >
                      Ver intento
                    </Link>
                  ) : (
                    '—'
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AdminAttemptsTable