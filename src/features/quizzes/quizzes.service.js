import { supabase } from '../../lib/supabase'

function normalizeEncounterId(encounterId) {
  const parsed = Number(encounterId)

  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error('ID de encuentro no válido')
  }

  return parsed
}

function normalizeAttemptId(attemptId) {
  const value = String(attemptId || '').trim()

  if (!value) {
    throw new Error('ID de intento no válido')
  }

  return value
}

function normalizeQuestionId(questionId) {
  const parsed = Number(questionId)

  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error('ID de pregunta no válido')
  }

  return parsed
}

function normalizeSelectedOption(selectedOption) {
  const value = String(selectedOption || '').trim().toUpperCase()

  if (!value) {
    return null
  }

  if (!['A', 'B', 'C', 'D'].includes(value)) {
    throw new Error('Opción seleccionada no válida')
  }

  return value
}

/**
 * Genera un hash entero estable a partir de un string.
 * Sirve para mezclar opciones de manera determinística
 * sin cambiar en cada render.
 */
function hashString(value) {
  const input = String(value || '')
  let hash = 0

  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0
  }

  return hash
}

/**
 * Mezcla determinística basada en una semilla.
 * El mismo attemptId + questionId siempre produce
 * el mismo orden de opciones.
 */
function shuffleWithSeed(items, seedValue) {
  const copy = [...items]
  let seed = hashString(seedValue)

  for (let i = copy.length - 1; i > 0; i -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0
    const j = seed % (i + 1)
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }

  return copy
}

function buildStableOptionList(row) {
  const baseOptions = [
    { key: 'A', text: row.option_a || '' },
    { key: 'B', text: row.option_b || '' },
    { key: 'C', text: row.option_c || '' },
    { key: 'D', text: row.option_d || '' },
  ]

  const seed = `${row.attempt_id || ''}:${row.question_id || ''}`

  return shuffleWithSeed(baseOptions, seed).map((option, index) => ({
    ...option,
    visualLabel: ['A', 'B', 'C', 'D'][index],
  }))
}

function mapAttemptQuestionRow(row) {
  return {
    attemptId: row.attempt_id,
    questionId: row.question_id,
    position: row.question_position,
    questionText: row.question_text || '',
    options: {
      A: row.option_a || '',
      B: row.option_b || '',
      C: row.option_c || '',
      D: row.option_d || '',
    },
    optionList: buildStableOptionList(row),
    selectedOption: row.selected_option || '',
    status: row.status || 'in_progress',
    expiresAt: row.expires_at || null,
  }
}

function mapAttemptReviewRow(row) {
  return {
    attemptId: row.attempt_id,
    testId: row.test_id,
    questionId: row.question_id,
    position: row.question_position,
    questionText: row.question_text || '',
    options: {
      A: row.option_a || '',
      B: row.option_b || '',
      C: row.option_c || '',
      D: row.option_d || '',
    },
    optionList: buildStableOptionList({
      attempt_id: row.attempt_id,
      question_id: row.question_id,
      option_a: row.option_a,
      option_b: row.option_b,
      option_c: row.option_c,
      option_d: row.option_d,
    }),
    selectedOption: row.selected_option || '',
    isCorrect: Boolean(row.is_correct),
    correctOption: row.correct_option || null,
    explanation: row.explanation || '',
    showCorrectAnswers: Boolean(row.show_correct_answers),
    status: row.status || 'submitted',
  }
}

function mapAttemptListRow(row) {
  return {
    attemptId: row.attempt_id,
    testId: row.test_id,
    attemptNumber: row.attempt_number,
    status: row.status,
    startedAt: row.started_at,
    submittedAt: row.submitted_at,
    expiresAt: row.expires_at,
    totalQuestions: Number(row.total_questions || 0),
    correctCount: Number(row.correct_count || 0),
    incorrectCount: Number(row.incorrect_count || 0),
    unansweredCount: Number(row.unanswered_count || 0),
    scorePercent: Number(row.score_percent || 0),
    scorePoints: Number(row.score_points || 0),
    score: Number(row.score || 0),
  }
}

function mapActiveAttemptState(activeAttempt, questions) {
  if (!activeAttempt?.has_active_attempt) {
    return null
  }

  return {
    attemptId: activeAttempt.attempt_id,
    testId: activeAttempt.test_id,
    status: activeAttempt.status,
    startedAt: activeAttempt.started_at,
    expiresAt: activeAttempt.expires_at,
    durationMinutes: Number(activeAttempt.duration_minutes || 0),
    totalQuestions: Number(activeAttempt.total_questions || 0),
    items: Array.isArray(questions) ? questions : [],
  }
}

export async function getQuizAccessState({ encounterId }) {
  const normalizedEncounterId = normalizeEncounterId(encounterId)

  const { data, error } = await supabase.rpc(
    'get_my_encounter_test_status_secure',
    {
      p_encounter_id: normalizedEncounterId,
    }
  )

  if (error) throw error

  if (!data?.has_test) {
    return {
      hasTest: false,
      encounterId: normalizedEncounterId,
      test: null,
      activeAttempt: null,
      attempts: [],
    }
  }

  let activeAttempt = null

  if (data.active_attempt?.has_active_attempt) {
    const attemptQuestions = await getAttemptQuestions(
      data.active_attempt.attempt_id
    )

    activeAttempt = mapActiveAttemptState(data.active_attempt, attemptQuestions)
  }

  const attempts = await listMyTestAttempts(data.test_id)

  return {
    hasTest: true,
    encounterId: data.encounter_id,
    test: {
      id: data.test_id,
      title: data.title,
      description: data.description || '',
      allowedAttempts: Number(data.allowed_attempts || 0),
      timeLimitMinutes: Number(data.time_limit_minutes || 0),
      questionCount: Number(data.question_count || 0),
      shuffleQuestions: Boolean(data.shuffle_questions),
      shuffleOptions: Boolean(data.shuffle_options),
      showResultSummary: Boolean(data.show_result_summary),
      showCorrectAnswers: Boolean(data.show_correct_answers),
      maxScore: Number(data.max_score || 0),
      requiresPassword: Boolean(data.requires_password),
    },
    activeAttempt,
    attempts,
  }
}

export async function startQuizAttempt({ encounterId, password }) {
  const normalizedEncounterId = normalizeEncounterId(encounterId)

  const testState = await getQuizAccessState({
    encounterId: normalizedEncounterId,
  })

  if (!testState.hasTest || !testState.test) {
    throw new Error('No se encontró un test para este encuentro')
  }

  if (testState.activeAttempt) {
    return testState.activeAttempt
  }

  const { data: startData, error: startError } = await supabase.rpc(
    'start_test_attempt_secure',
    {
      p_test_id: testState.test.id,
      p_access_password: password ? String(password).trim() : null,
    }
  )

  if (startError) throw startError

  const attemptQuestions = await getAttemptQuestions(startData.attempt_id)

  return {
    attemptId: startData.attempt_id,
    testId: startData.test_id,
    status: 'in_progress',
    startedAt: null,
    expiresAt: startData.expires_at || null,
    durationMinutes: Number(startData.duration_minutes || 0),
    totalQuestions: Number(startData.total_questions || 0),
    reused: Boolean(startData.reused),
    items: attemptQuestions,
  }
}

export async function getAttemptQuestions(attemptId) {
  const normalizedAttemptId = normalizeAttemptId(attemptId)

  const { data, error } = await supabase.rpc('get_attempt_questions_secure', {
    p_attempt_id: normalizedAttemptId,
  })

  if (error) throw error

  return Array.isArray(data)
    ? data
        .map(mapAttemptQuestionRow)
        .sort((a, b) => a.position - b.position)
    : []
}

export async function saveAnswerSelection({
  attemptId,
  questionId,
  selectedOption,
}) {
  const normalizedAttemptId = normalizeAttemptId(attemptId)
  const normalizedQuestionId = normalizeQuestionId(questionId)
  const normalizedSelectedOption = normalizeSelectedOption(selectedOption)

  const { data, error } = await supabase.rpc('save_attempt_answer_secure', {
    p_attempt_id: normalizedAttemptId,
    p_question_id: normalizedQuestionId,
    p_selected_option: normalizedSelectedOption,
  })

  if (error) throw error

  return data
}

export async function syncQuizAttemptStatus(attemptId) {
  const normalizedAttemptId = normalizeAttemptId(attemptId)

  const { data, error } = await supabase.rpc('sync_attempt_status_secure', {
    p_attempt_id: normalizedAttemptId,
  })

  if (error) throw error

  return data
}

export async function submitQuizAttempt(attemptId) {
  const normalizedAttemptId = normalizeAttemptId(attemptId)

  const { data, error } = await supabase.rpc('submit_test_attempt_secure', {
    p_attempt_id: normalizedAttemptId,
  })

  if (error) throw error

  return data
}

export async function finalizeExpiredQuizAttempt(attemptId) {
  const normalizedAttemptId = normalizeAttemptId(attemptId)

  const { data, error } = await supabase.rpc(
    'finalize_expired_attempt_secure',
    {
      p_attempt_id: normalizedAttemptId,
    }
  )

  if (error) throw error

  return data
}

export async function getQuizResultSummary(attemptId) {
  const normalizedAttemptId = normalizeAttemptId(attemptId)

  const { data, error } = await supabase.rpc('get_attempt_result_secure', {
    p_attempt_id: normalizedAttemptId,
  })

  if (error) throw error

  return data || null
}

export async function getQuizAttemptReview(attemptId) {
  const normalizedAttemptId = normalizeAttemptId(attemptId)

  const { data, error } = await supabase.rpc('get_attempt_review_secure', {
    p_attempt_id: normalizedAttemptId,
  })

  if (error) throw error

  return Array.isArray(data)
    ? data
        .map(mapAttemptReviewRow)
        .sort((a, b) => a.position - b.position)
    : []
}

export async function listMyTestAttempts(testId) {
  const parsedTestId = Number(testId)

  if (!Number.isInteger(parsedTestId) || parsedTestId <= 0) {
    throw new Error('ID de test no válido')
  }

  const { data, error } = await supabase.rpc('list_my_test_attempts_secure', {
    p_test_id: parsedTestId,
  })

  if (error) throw error

  return Array.isArray(data)
    ? data
        .map(mapAttemptListRow)
        .sort((a, b) => b.attemptNumber - a.attemptNumber)
    : []
}