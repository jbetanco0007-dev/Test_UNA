import { supabase } from '../../lib/supabase'

function getErrorMessage(error, fallbackMessage) {
  if (error instanceof Error && error.message?.trim()) {
    return error.message
  }

  if (typeof error?.message === 'string' && error.message.trim()) {
    return error.message
  }

  return fallbackMessage
}

function safeNumber(value, fallback = 0) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function normalizeText(value) {
  return String(value ?? '').trim()
}

function normalizeAttemptRow(row) {
  const safeRow =
    row && typeof row === 'object' && !Array.isArray(row) ? row : {}

  return {
    ...safeRow,
    id: safeRow.id ?? null,
    test_id: safeRow.test_id ?? null,
    student_id: safeRow.student_id ?? null,
    student_name: normalizeText(safeRow.student_name),
    student_email: normalizeText(safeRow.student_email),
    test_title: normalizeText(safeRow.test_title),
    encounter_title: normalizeText(safeRow.encounter_title),
    status: normalizeText(safeRow.status),
    attempt_number: safeNumber(safeRow.attempt_number, 0),
    total_questions: safeNumber(safeRow.total_questions, 0),
    correct_count: safeNumber(safeRow.correct_count, 0),
    incorrect_count: safeNumber(safeRow.incorrect_count, 0),
    unanswered_count: safeNumber(safeRow.unanswered_count, 0),
    duration_minutes: safeNumber(safeRow.duration_minutes, 0),
    score: safeNumber(safeRow.score, 0),
    score_percent: safeNumber(safeRow.score_percent, 0),
    score_points: safeNumber(safeRow.score_points, 0),
    started_at: safeRow.started_at ?? null,
    submitted_at: safeRow.submitted_at ?? null,
    expires_at: safeRow.expires_at ?? null,
  }
}

export async function getQuizAttemptsReport() {
  const { data, error } = await supabase.rpc(
    'get_test_attempts_report_secure'
  )

  if (error) {
    throw new Error(
      getErrorMessage(error, 'No se pudo obtener el reporte de intentos')
    )
  }

  if (!Array.isArray(data)) {
    return []
  }

  return data.map(normalizeAttemptRow)
}