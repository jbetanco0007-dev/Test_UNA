import { useCallback, useEffect, useMemo, useState } from 'react'
import Card from './Card'
import Input from './Input'
import Button from './Button'
import {
  createTestQuestion,
  getTestQuestions,
  setTestQuestionActive,
  updateTestQuestion,
} from '../../features/quizzes/quizzes.questions.service'

const INITIAL_QUESTION_FORM = {
  question_text: '',
  option_a: '',
  option_b: '',
  option_c: '',
  option_d: '',
  correct_option: 'A',
  question_order: '',
  explanation: '',
  is_active: true,
}

function getErrorMessage(error, fallbackMessage) {
  if (error instanceof Error && error.message?.trim()) {
    return error.message
  }

  if (typeof error?.message === 'string' && error.message.trim()) {
    return error.message
  }

  return fallbackMessage
}

function safeText(value, fallback = '') {
  const normalized = String(value ?? '').trim()
  return normalized || fallback
}

function safeArray(value) {
  return Array.isArray(value) ? value : []
}

function normalizeCheckboxValue(type, checked, value) {
  return type === 'checkbox' ? checked : value
}

function normalizeQuestionId(question) {
  return question?.question_id ?? question?.id ?? null
}

function normalizeTestId(test) {
  const parsed = Number(test?.test_id ?? test?.id)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
}

function buildInitialForm(test) {
  return {
    title: safeText(test?.title),
    description: safeText(test?.description),
    is_published: Boolean(test?.is_published),
    access_password: '',
    clear_password: false,
    allowed_attempts: test?.allowed_attempts ?? 1,
    time_limit_minutes: test?.time_limit_minutes ?? 20,
    question_count: test?.question_count ?? 20,
    question_pool_size:
      test?.question_pool_size ?? test?.question_count ?? 20,
    max_score: test?.max_score ?? 5,
    shuffle_questions: test?.shuffle_questions ?? true,
    shuffle_options: test?.shuffle_options ?? true,
    show_result_summary: test?.show_result_summary ?? true,
    show_correct_answers: test?.show_correct_answers ?? false,
  }
}

function buildQuestionForm(question) {
  if (!question) {
    return { ...INITIAL_QUESTION_FORM }
  }

  return {
    question_text: safeText(question.question_text),
    option_a: safeText(question.option_a),
    option_b: safeText(question.option_b),
    option_c: safeText(question.option_c),
    option_d: safeText(question.option_d),
    correct_option: safeText(question.correct_option, 'A'),
    question_order: question.question_order ?? '',
    explanation: safeText(question.explanation),
    is_active: question.is_active ?? true,
  }
}

function normalizeQuestion(question) {
  return {
    question_id: normalizeQuestionId(question),
    question_text: safeText(question?.question_text, 'Sin enunciado'),
    option_a: safeText(question?.option_a, '—'),
    option_b: safeText(question?.option_b, '—'),
    option_c: safeText(question?.option_c, '—'),
    option_d: safeText(question?.option_d, '—'),
    correct_option: safeText(question?.correct_option, 'A'),
    question_order: question?.question_order ?? '',
    explanation: safeText(question?.explanation),
    is_active: question?.is_active ?? true,
  }
}

function StatusBadge({ active }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        active
          ? 'border border-green-500/30 bg-green-500/10 text-green-300'
          : 'border border-slate-700 bg-slate-900 text-slate-400'
      }`}
    >
      {active ? 'Activa' : 'Inactiva'}
    </span>
  )
}

function TestBadge({ published }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        published
          ? 'border border-green-500/30 bg-green-500/10 text-green-300'
          : 'border border-slate-700 bg-slate-900 text-slate-400'
      }`}
    >
      {published ? 'Publicado' : 'Bloqueado'}
    </span>
  )
}

function CheckboxField({ name, checked, onChange, children, className = '' }) {
  return (
    <label
      className={`flex items-center gap-3 rounded-2xl border border-slate-800 bg-[#0a0c10] px-4 py-3 text-slate-300 ${className}`.trim()}
    >
      <input
        type="checkbox"
        name={name}
        checked={Boolean(checked)}
        onChange={onChange}
      />
      {children}
    </label>
  )
}

function OptionCard({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-[#11141b] px-4 py-3 text-slate-300">
      {label}. {value}
    </div>
  )
}

function AdminTestCard({ test, onSave }) {
  const testId = useMemo(() => normalizeTestId(test), [test])

  const [form, setForm] = useState(() => buildInitialForm(test))
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [questions, setQuestions] = useState([])
  const [questionsLoading, setQuestionsLoading] = useState(false)
  const [questionsError, setQuestionsError] = useState('')
  const [questionMessage, setQuestionMessage] = useState('')
  const [questionSaving, setQuestionSaving] = useState(false)
  const [editingQuestionId, setEditingQuestionId] = useState(null)
  const [questionForm, setQuestionForm] = useState({ ...INITIAL_QUESTION_FORM })

  useEffect(() => {
    setForm(buildInitialForm(test))
  }, [test])

  const resetQuestionEditor = useCallback(() => {
    setEditingQuestionId(null)
    setQuestionForm({ ...INITIAL_QUESTION_FORM })
  }, [])

  const loadQuestions = useCallback(async () => {
    if (!testId) {
      setQuestions([])
      setQuestionsError('ID de test no válido')
      return
    }

    setQuestionsLoading(true)
    setQuestionsError('')

    try {
      const data = await getTestQuestions(testId)
      setQuestions(safeArray(data).map(normalizeQuestion))
    } catch (err) {
      setQuestionsError(
        getErrorMessage(err, 'No se pudieron cargar las preguntas')
      )
    } finally {
      setQuestionsLoading(false)
    }
  }, [testId])

  useEffect(() => {
    loadQuestions()
  }, [loadQuestions])

  const activeQuestionsCount = useMemo(
    () => questions.filter((item) => item.is_active).length,
    [questions]
  )

  function handleChange(event) {
    const { name, value, type, checked } = event.target
    const nextValue = normalizeCheckboxValue(type, checked, value)

    setForm((current) => {
      const next = {
        ...current,
        [name]: nextValue,
      }

      if (name === 'access_password' && safeText(value)) {
        next.clear_password = false
      }

      if (name === 'clear_password' && checked) {
        next.access_password = ''
      }

      return next
    })

    setMessage('')
    setError('')
  }

  function handleQuestionChange(event) {
    const { name, value, type, checked } = event.target

    setQuestionForm((current) => ({
      ...current,
      [name]: normalizeCheckboxValue(type, checked, value),
    }))

    setQuestionMessage('')
    setQuestionsError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (!testId) {
      setError('ID de test no válido')
      return
    }

    setSaving(true)
    setMessage('')
    setError('')

    try {
      await onSave(testId, form)
      setMessage('Cambios guardados correctamente')
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo guardar'))
    } finally {
      setSaving(false)
    }
  }

  function handleEditQuestion(question) {
    setEditingQuestionId(normalizeQuestionId(question))
    setQuestionForm(buildQuestionForm(question))
    setQuestionMessage('')
    setQuestionsError('')
  }

  function handleNewQuestion() {
    resetQuestionEditor()
    setQuestionMessage('')
    setQuestionsError('')
  }

  async function handleSaveQuestion(event) {
    event.preventDefault()

    if (!testId) {
      setQuestionsError('ID de test no válido')
      return
    }

    setQuestionSaving(true)
    setQuestionMessage('')
    setQuestionsError('')

    try {
      if (editingQuestionId) {
        await updateTestQuestion(editingQuestionId, questionForm)
        setQuestionMessage('Pregunta actualizada correctamente')
      } else {
        await createTestQuestion(testId, questionForm)
        setQuestionMessage('Pregunta creada correctamente')
      }

      await loadQuestions()
      resetQuestionEditor()
    } catch (err) {
      setQuestionsError(
        getErrorMessage(err, 'No se pudo guardar la pregunta')
      )
    } finally {
      setQuestionSaving(false)
    }
  }

  async function handleToggleQuestion(questionId, nextValue) {
    if (!questionId) {
      setQuestionsError('ID de pregunta no válido')
      return
    }

    setQuestionsError('')
    setQuestionMessage('')

    try {
      await setTestQuestionActive(questionId, nextValue)
      await loadQuestions()
    } catch (err) {
      setQuestionsError(
        getErrorMessage(
          err,
          'No se pudo actualizar el estado de la pregunta'
        )
      )
    }
  }

  return (
    <Card className="p-6">
      <div className="mb-5 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-400">
            Encuentro {test?.encounter_id ?? '—'}
          </p>
          <h3 className="text-xl font-bold text-white">
            {safeText(test?.title, 'Test sin título')}
          </h3>
          {safeText(test?.encounter_title) ? (
            <p className="mt-1 text-sm text-slate-400">
              {safeText(test?.encounter_title)}
            </p>
          ) : null}
        </div>

        <TestBadge published={Boolean(test?.is_published)} />
      </div>

      <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
        <Input
          label="Título"
          name="title"
          value={form.title}
          onChange={handleChange}
        />

        <Input
          label="Nueva contraseña"
          name="access_password"
          value={form.access_password}
          onChange={handleChange}
          placeholder="Déjalo vacío para conservar la actual"
        />

        <Input
          label="Intentos permitidos"
          name="allowed_attempts"
          type="number"
          min="1"
          value={form.allowed_attempts}
          onChange={handleChange}
        />

        <Input
          label="Tiempo (minutos)"
          name="time_limit_minutes"
          type="number"
          min="1"
          value={form.time_limit_minutes}
          onChange={handleChange}
        />

        <Input
          label="Preguntas por intento"
          name="question_count"
          type="number"
          min="1"
          value={form.question_count}
          onChange={handleChange}
        />

        <Input
          label="Banco de preguntas"
          name="question_pool_size"
          type="number"
          min="1"
          value={form.question_pool_size}
          onChange={handleChange}
        />

        <Input
          label="Valor del test"
          name="max_score"
          type="number"
          min="0"
          step="0.01"
          value={form.max_score}
          onChange={handleChange}
        />

        <div className="md:col-span-2">
          <Input
            label="Descripción"
            name="description"
            value={form.description}
            onChange={handleChange}
          />
        </div>

        <CheckboxField
          name="is_published"
          checked={form.is_published}
          onChange={handleChange}
        >
          Publicar test
        </CheckboxField>

        <CheckboxField
          name="clear_password"
          checked={form.clear_password}
          onChange={handleChange}
        >
          Quitar contraseña actual
        </CheckboxField>

        <CheckboxField
          name="shuffle_questions"
          checked={form.shuffle_questions}
          onChange={handleChange}
        >
          Mezclar preguntas
        </CheckboxField>

        <CheckboxField
          name="shuffle_options"
          checked={form.shuffle_options}
          onChange={handleChange}
        >
          Mezclar opciones
        </CheckboxField>

        <CheckboxField
          name="show_result_summary"
          checked={form.show_result_summary}
          onChange={handleChange}
        >
          Mostrar resumen
        </CheckboxField>

        <CheckboxField
          name="show_correct_answers"
          checked={form.show_correct_answers}
          onChange={handleChange}
          className="md:col-span-2"
        >
          Mostrar respuestas correctas al final
        </CheckboxField>

        {message ? (
          <div className="rounded-2xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-300 md:col-span-2">
            {message}
          </div>
        ) : null}

        {error ? (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300 md:col-span-2">
            {error}
          </div>
        ) : null}

        <div className="md:col-span-2">
          <Button type="submit" disabled={saving || !testId}>
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </Button>
        </div>
      </form>

      <div className="mt-10 border-t border-slate-800 pt-8">
        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h4 className="text-xl font-bold text-white">Banco de preguntas</h4>
            <p className="mt-1 text-sm text-slate-400">
              Total: {questions.length} · Activas: {activeQuestionsCount}
            </p>
          </div>

          <Button variant="secondary" onClick={handleNewQuestion} disabled={!testId}>
            Nueva pregunta
          </Button>
        </div>

        {questionsError ? (
          <div className="mb-4 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {questionsError}
          </div>
        ) : null}

        {questionMessage ? (
          <div className="mb-4 rounded-2xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-300">
            {questionMessage}
          </div>
        ) : null}

        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSaveQuestion}>
          <div className="md:col-span-2">
            <Input
              label="Pregunta"
              name="question_text"
              value={questionForm.question_text}
              onChange={handleQuestionChange}
            />
          </div>

          <Input
            label="Opción A"
            name="option_a"
            value={questionForm.option_a}
            onChange={handleQuestionChange}
          />

          <Input
            label="Opción B"
            name="option_b"
            value={questionForm.option_b}
            onChange={handleQuestionChange}
          />

          <Input
            label="Opción C"
            name="option_c"
            value={questionForm.option_c}
            onChange={handleQuestionChange}
          />

          <Input
            label="Opción D"
            name="option_d"
            value={questionForm.option_d}
            onChange={handleQuestionChange}
          />

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-300">
              Respuesta correcta
            </label>
            <select
              name="correct_option"
              value={questionForm.correct_option}
              onChange={handleQuestionChange}
              className="w-full rounded-2xl border border-slate-700 bg-[#0a0c10] px-4 py-3 text-white outline-none"
            >
              <option value="A">A</option>
              <option value="B">B</option>
              <option value="C">C</option>
              <option value="D">D</option>
            </select>
          </div>

          <Input
            label="Orden"
            name="question_order"
            type="number"
            min="1"
            value={questionForm.question_order}
            onChange={handleQuestionChange}
          />

          <div className="md:col-span-2">
            <Input
              label="Explicación"
              name="explanation"
              value={questionForm.explanation}
              onChange={handleQuestionChange}
            />
          </div>

          <CheckboxField
            name="is_active"
            checked={questionForm.is_active}
            onChange={handleQuestionChange}
            className="md:col-span-2"
          >
            Pregunta activa
          </CheckboxField>

          <div className="flex gap-3 md:col-span-2">
            <Button type="submit" disabled={questionSaving || !testId}>
              {questionSaving
                ? 'Guardando pregunta...'
                : editingQuestionId
                ? 'Actualizar pregunta'
                : 'Crear pregunta'}
            </Button>

            {editingQuestionId ? (
              <Button type="button" variant="secondary" onClick={handleNewQuestion}>
                Cancelar edición
              </Button>
            ) : null}
          </div>
        </form>

        <div className="mt-8 space-y-4">
          {questionsLoading ? (
            <Card className="p-6">
              <p className="text-slate-300">Cargando preguntas...</p>
            </Card>
          ) : questions.length === 0 ? (
            <Card className="p-6">
              <p className="text-slate-300">Este test todavía no tiene preguntas.</p>
            </Card>
          ) : (
            questions.map((question) => (
              <div
                key={question.question_id}
                className="rounded-2xl border border-slate-800 bg-[#0a0c10] p-5"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-blue-400">
                      Pregunta {question.question_order || 'Sin orden'}
                    </p>
                    <h5 className="mt-2 text-lg font-bold text-white">
                      {question.question_text}
                    </h5>
                    <p className="mt-3 text-sm text-slate-400">
                      Correcta: {question.correct_option}
                    </p>
                    {question.explanation ? (
                      <p className="mt-2 text-sm text-slate-400">
                        Explicación: {question.explanation}
                      </p>
                    ) : null}
                  </div>

                  <StatusBadge active={question.is_active} />
                </div>

                <div className="mt-4 grid gap-2 md:grid-cols-2">
                  <OptionCard label="A" value={question.option_a} />
                  <OptionCard label="B" value={question.option_b} />
                  <OptionCard label="C" value={question.option_c} />
                  <OptionCard label="D" value={question.option_d} />
                </div>

                <div className="mt-4 flex flex-wrap gap-3">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => handleEditQuestion(question)}
                  >
                    Editar
                  </Button>

                  <Button
                    type="button"
                    variant={question.is_active ? 'danger' : 'secondary'}
                    onClick={() =>
                      handleToggleQuestion(question.question_id, !question.is_active)
                    }
                  >
                    {question.is_active ? 'Desactivar' : 'Activar'}
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Card>
  )
}

export default AdminTestCard