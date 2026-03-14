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

function assertObject(value, fallbackMessage) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(fallbackMessage)
  }

  return value
}

function safeNumber(value, fallback = 0) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function normalizeTestId(testId) {
  const parsed = Number(testId)

  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error('ID de test no válido')
  }

  return parsed
}

function normalizeQuestionId(questionId) {
  const parsed = Number(questionId)

  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error('ID de pregunta no válido')
  }

  return parsed
}

function normalizeText(value) {
  return String(value ?? '').trim()
}

function normalizeOptionalText(value) {
  const normalized = normalizeText(value)
  return normalized || null
}

function normalizeBoolean(value) {
  return Boolean(value)
}

function normalizeQuestionOrder(value) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return null
  }

  const parsed = Number(value)

  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error('Orden de pregunta no válido')
  }

  return parsed
}

function normalizeCorrectOption(value) {
  const normalized = String(value ?? '').trim().toUpperCase()

  if (!['A', 'B', 'C', 'D'].includes(normalized)) {
    throw new Error('Opción correcta no válida')
  }

  return normalized
}

function validateQuestionPayload(payload) {
  const safePayload = assertObject(payload, 'Datos de pregunta no válidos')

  const questionText = normalizeText(safePayload.question_text)
  const optionA = normalizeText(safePayload.option_a)
  const optionB = normalizeText(safePayload.option_b)
  const optionC = normalizeText(safePayload.option_c)
  const optionD = normalizeText(safePayload.option_d)

  if (!questionText) {
    throw new Error('El texto de la pregunta es obligatorio')
  }

  if (!optionA || !optionB || !optionC || !optionD) {
    throw new Error('Todas las opciones de respuesta son obligatorias')
  }

  return {
    question_text: questionText,
    option_a: optionA,
    option_b: optionB,
    option_c: optionC,
    option_d: optionD,
    correct_option: normalizeCorrectOption(safePayload.correct_option),
    question_order: normalizeQuestionOrder(safePayload.question_order),
    explanation: normalizeOptionalText(safePayload.explanation),
    is_active:
      safePayload.is_active === undefined
        ? true
        : normalizeBoolean(safePayload.is_active),
  }
}

function mapQuestionRow(row) {
  const safeRow = assertObject(row, 'Fila de pregunta no válida')

  return {
    question_id: normalizeQuestionId(safeRow.question_id ?? safeRow.id),
    id: normalizeQuestionId(safeRow.question_id ?? safeRow.id),
    test_id: normalizeTestId(safeRow.test_id),
    question_order: safeRow.question_order ?? null,
    question_text: normalizeText(safeRow.question_text),
    option_a: normalizeText(safeRow.option_a),
    option_b: normalizeText(safeRow.option_b),
    option_c: normalizeText(safeRow.option_c),
    option_d: normalizeText(safeRow.option_d),
    correct_option: normalizeCorrectOption(safeRow.correct_option),
    explanation: normalizeText(safeRow.explanation),
    is_active: normalizeBoolean(safeRow.is_active),
    created_at: safeRow.created_at ?? null,
  }
}

export async function getTestQuestions(testId) {
  const normalizedTestId = normalizeTestId(testId)

  const { data, error } = await supabase.rpc(
    'admin_list_test_questions_secure',
    {
      p_test_id: normalizedTestId,
    }
  )

  if (error) {
    throw new Error(
      getErrorMessage(error, 'No se pudieron obtener las preguntas del test')
    )
  }

  if (!Array.isArray(data)) {
    return []
  }

  return data.map(mapQuestionRow)
}

export async function createTestQuestion(testId, payload) {
  const normalizedTestId = normalizeTestId(testId)
  const normalizedPayload = validateQuestionPayload(payload)

  const { data, error } = await supabase.rpc('admin_create_question_secure', {
    p_test_id: normalizedTestId,
    p_question_text: normalizedPayload.question_text,
    p_option_a: normalizedPayload.option_a,
    p_option_b: normalizedPayload.option_b,
    p_option_c: normalizedPayload.option_c,
    p_option_d: normalizedPayload.option_d,
    p_correct_option: normalizedPayload.correct_option,
    p_question_order: normalizedPayload.question_order,
    p_explanation: normalizedPayload.explanation,
    p_is_active: normalizedPayload.is_active,
  })

  if (error) {
    throw new Error(
      getErrorMessage(error, 'No se pudo crear la pregunta')
    )
  }

  const createdQuestionId = safeNumber(data?.question_id, 0)

  if (!Number.isInteger(createdQuestionId) || createdQuestionId <= 0) {
    throw new Error('No se recibió un ID válido para la pregunta creada')
  }

  const questions = await getTestQuestions(normalizedTestId)
  const createdQuestion =
    questions.find((question) => question.question_id === createdQuestionId) ||
    null

  if (!createdQuestion) {
    throw new Error('No se pudo recuperar la pregunta creada')
  }

  return createdQuestion
}

export async function updateTestQuestion(questionId, payload) {
  const normalizedQuestionId = normalizeQuestionId(questionId)
  const normalizedPayload = validateQuestionPayload(payload)

  const { error } = await supabase.rpc('admin_update_question_secure', {
    p_question_id: normalizedQuestionId,
    p_question_text: normalizedPayload.question_text,
    p_option_a: normalizedPayload.option_a,
    p_option_b: normalizedPayload.option_b,
    p_option_c: normalizedPayload.option_c,
    p_option_d: normalizedPayload.option_d,
    p_correct_option: normalizedPayload.correct_option,
    p_question_order: normalizedPayload.question_order,
    p_explanation: normalizedPayload.explanation,
    p_is_active: normalizedPayload.is_active,
  })

  if (error) {
    throw new Error(
      getErrorMessage(error, 'No se pudo actualizar la pregunta')
    )
  }

  return true
}

export async function setTestQuestionActive(questionId, isActive) {
  const normalizedQuestionId = normalizeQuestionId(questionId)

  const { data, error } = await supabase.rpc(
    'admin_set_question_active_secure',
    {
      p_question_id: normalizedQuestionId,
      p_is_active: normalizeBoolean(isActive),
    }
  )

  if (error) {
    throw new Error(
      getErrorMessage(error, 'No se pudo actualizar el estado de la pregunta')
    )
  }

  return data || null
}