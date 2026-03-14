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

function normalizeBoolean(value) {
  return Boolean(value)
}

function normalizeInteger(value, fieldName) {
  const parsed = Number(value)

  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new Error(`${fieldName} no válido`)
  }

  return parsed
}

function normalizeNumeric(value, fieldName) {
  const parsed = Number(value)

  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new Error(`${fieldName} no válido`)
  }

  return parsed
}

function normalizeText(value) {
  return String(value ?? '').trim()
}

function assertObject(value, fallbackMessage) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(fallbackMessage)
  }

  return value
}

function mapTestRow(row) {
  const safeRow = assertObject(row, 'Fila de test no válida')

  return {
    test_id: Number(safeRow.test_id ?? safeRow.id ?? 0),
    id: Number(safeRow.test_id ?? safeRow.id ?? 0),
    encounter_id: Number(safeRow.encounter_id ?? 0),
    encounter_title: normalizeText(safeRow.encounter_title),
    title: normalizeText(safeRow.title),
    description: normalizeText(safeRow.description),
    is_published: normalizeBoolean(safeRow.is_published),
    has_password: normalizeBoolean(safeRow.has_password),
    allowed_attempts: normalizeInteger(
      safeRow.allowed_attempts ?? 1,
      'Intentos permitidos'
    ),
    time_limit_minutes: normalizeInteger(
      safeRow.time_limit_minutes ?? 20,
      'Tiempo límite'
    ),
    question_count: normalizeInteger(
      safeRow.question_count ?? 1,
      'Cantidad de preguntas'
    ),
    question_pool_size: normalizeInteger(
      safeRow.question_pool_size ?? 1,
      'Banco de preguntas'
    ),
    shuffle_questions: normalizeBoolean(safeRow.shuffle_questions),
    shuffle_options: normalizeBoolean(safeRow.shuffle_options),
    show_result_summary: normalizeBoolean(safeRow.show_result_summary),
    show_correct_answers: normalizeBoolean(safeRow.show_correct_answers),
    max_score: normalizeNumeric(safeRow.max_score ?? 0, 'Puntaje máximo'),
    created_at: safeRow.created_at ?? null,
    updated_at: safeRow.updated_at ?? null,
  }
}

function buildUpdatePayload(testId, payload) {
  const safePayload = assertObject(payload, 'Datos del test no válidos')
  const parsedTestId = Number(testId)

  if (!Number.isInteger(parsedTestId) || parsedTestId <= 0) {
    throw new Error('ID de test no válido')
  }

  const accessPassword = normalizeText(safePayload.access_password)
  const replacePassword = accessPassword.length > 0
  const clearPassword =
    normalizeBoolean(safePayload.clear_password) && !replacePassword

  const questionCount = normalizeInteger(
    safePayload.question_count,
    'Cantidad de preguntas'
  )

  const questionPoolSize = normalizeInteger(
    safePayload.question_pool_size ?? questionCount,
    'Banco de preguntas'
  )

  if (questionPoolSize < questionCount) {
    throw new Error(
      'El banco de preguntas no puede ser menor que la cantidad de preguntas'
    )
  }

  return {
    p_test_id: parsedTestId,
    p_title: normalizeText(safePayload.title),
    p_description: normalizeText(safePayload.description) || null,
    p_is_published: normalizeBoolean(safePayload.is_published),
    p_access_password: replacePassword ? accessPassword : null,
    p_replace_password: replacePassword,
    p_clear_password: clearPassword,
    p_allowed_attempts: normalizeInteger(
      safePayload.allowed_attempts,
      'Intentos permitidos'
    ),
    p_time_limit_minutes: normalizeInteger(
      safePayload.time_limit_minutes,
      'Tiempo límite'
    ),
    p_question_count: questionCount,
    p_question_pool_size: questionPoolSize,
    p_shuffle_questions: normalizeBoolean(safePayload.shuffle_questions),
    p_shuffle_options: normalizeBoolean(safePayload.shuffle_options),
    p_show_result_summary: normalizeBoolean(safePayload.show_result_summary),
    p_show_correct_answers: normalizeBoolean(safePayload.show_correct_answers),
    p_max_score: normalizeNumeric(safePayload.max_score, 'Puntaje máximo'),
  }
}

export async function getAllEncounterTests() {
  const { data, error } = await supabase.rpc('admin_list_tests_secure')

  if (error) {
    throw new Error(
      getErrorMessage(error, 'No se pudieron obtener los tests')
    )
  }

  if (!Array.isArray(data)) {
    return []
  }

  return data.map(mapTestRow)
}

export async function updateEncounterTest(testId, payload) {
  const rpcPayload = buildUpdatePayload(testId, payload)

  const { error } = await supabase.rpc('admin_update_test_secure', rpcPayload)

  if (error) {
    throw new Error(
      getErrorMessage(error, 'No se pudo actualizar el test')
    )
  }

  const tests = await getAllEncounterTests()
  const updated = tests.find((item) => item.test_id === rpcPayload.p_test_id)

  if (!updated) {
    throw new Error('No se pudo recuperar el test actualizado')
  }

  return updated
}