import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import Card from '../../components/ui/Card'
import PageHeader from '../../components/ui/PageHeader'
import Button from '../../components/ui/Button'
import {
  finalizeExpiredQuizAttempt,
  getQuizAccessState,
  getQuizResultSummary,
  saveAnswerSelection,
  startQuizAttempt,
  submitQuizAttempt,
  syncQuizAttemptStatus,
} from '../../features/quizzes/quizzes.service'

function formatSeconds(totalSeconds) {
  const safeSeconds = Math.max(Number(totalSeconds || 0), 0)
  const minutes = Math.floor(safeSeconds / 60)
  const seconds = safeSeconds % 60

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function getAttemptConsumedCount(attempts) {
  return (attempts || []).filter((attempt) =>
    ['in_progress', 'submitted', 'expired'].includes(attempt.status)
  ).length
}

function getLatestFinishedAttempt(attempts) {
  return (
    (attempts || []).find((attempt) =>
      ['submitted', 'expired'].includes(attempt.status)
    ) || null
  )
}

function buildRenderableOptions(item) {
  if (Array.isArray(item?.optionList) && item.optionList.length > 0) {
    return item.optionList.map((option, index) => ({
      key: option.key,
      text: option.text || '',
      visualLabel: option.visualLabel || ['A', 'B', 'C', 'D'][index],
    }))
  }

  const options = item?.options || {}

  return Object.entries(options).map(([key, text], index) => ({
    key,
    text: text || '',
    visualLabel: ['A', 'B', 'C', 'D'][index],
  }))
}

function QuizPage() {
  const { encounterId } = useParams()
  const autoSubmitRef = useRef(false)

  const [loading, setLoading] = useState(true)
  const [accessState, setAccessState] = useState(null)
  const [submitError, setSubmitError] = useState('')
  const [password, setPassword] = useState('')
  const [starting, setStarting] = useState(false)

  const [attemptId, setAttemptId] = useState(null)
  const [attempt, setAttempt] = useState(null)
  const [items, setItems] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [submittingAttempt, setSubmittingAttempt] = useState(false)
  const [result, setResult] = useState(null)

  const attemptsUsed = useMemo(
    () => getAttemptConsumedCount(accessState?.attempts || []),
    [accessState?.attempts]
  )

  const remainingAttempts = useMemo(() => {
    const allowedAttempts = Number(accessState?.test?.allowedAttempts || 0)
    return Math.max(allowedAttempts - attemptsUsed, 0)
  }, [accessState?.test?.allowedAttempts, attemptsUsed])

  const currentItem = items[currentIndex] || null
  const currentOptions = useMemo(
    () => buildRenderableOptions(currentItem),
    [currentItem]
  )

  const isLastQuestion = items.length > 0 && currentIndex === items.length - 1

  const answeredCount = useMemo(
    () => items.filter((item) => item.selectedOption).length,
    [items]
  )

  async function loadAccessState() {
    if (!encounterId) return

    setLoading(true)
    setSubmitError('')

    try {
      const state = await getQuizAccessState({ encounterId })
      const latestFinishedAttempt = getLatestFinishedAttempt(state.attempts)

      setAccessState(state)

      if (state.activeAttempt) {
        setAttemptId(state.activeAttempt.attemptId)
        setAttempt({
          id: state.activeAttempt.attemptId,
          testId: state.activeAttempt.testId,
          status: state.activeAttempt.status,
          startedAt: state.activeAttempt.startedAt,
          expiresAt: state.activeAttempt.expiresAt,
          durationMinutes: state.activeAttempt.durationMinutes,
          totalQuestions: state.activeAttempt.totalQuestions,
        })
        setItems(state.activeAttempt.items || [])
        setCurrentIndex(0)
        setResult(null)

        const remaining = Math.floor(
          (new Date(state.activeAttempt.expiresAt).getTime() - Date.now()) / 1000
        )
        setSecondsLeft(Math.max(remaining, 0))
      } else {
        setAttemptId(null)
        setAttempt(null)
        setItems([])
        setCurrentIndex(0)
        setSecondsLeft(0)

        if (latestFinishedAttempt) {
          const summary = await getQuizResultSummary(latestFinishedAttempt.attemptId)
          setResult(summary)
        } else {
          setResult(null)
        }
      }
    } catch (error) {
      setSubmitError(error.message || 'No se pudo cargar el test')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAccessState()
  }, [encounterId])

  useEffect(() => {
    if (!attempt?.id || !attempt?.expiresAt) return

    const interval = window.setInterval(async () => {
      const remaining = Math.floor(
        (new Date(attempt.expiresAt).getTime() - Date.now()) / 1000
      )

      if (remaining <= 0) {
        window.clearInterval(interval)
        setSecondsLeft(0)

        if (!autoSubmitRef.current && attempt.status === 'in_progress') {
          autoSubmitRef.current = true

          try {
            await finalizeExpiredQuizAttempt(attempt.id)
            setSubmitError('El tiempo terminó. El test fue enviado automáticamente.')
            await loadAccessState()
          } catch (error) {
            setSubmitError(error.message || 'No se pudo finalizar el intento expirado')
          } finally {
            autoSubmitRef.current = false
          }
        }

        return
      }

      setSecondsLeft(remaining)
    }, 1000)

    return () => window.clearInterval(interval)
  }, [attempt?.id, attempt?.expiresAt, attempt?.status])

  async function handleStartAttempt() {
    if (!encounterId) return

    setStarting(true)
    setSubmitError('')

    try {
      const startedAttempt = await startQuizAttempt({
        encounterId,
        password,
      })

      setAttemptId(startedAttempt.attemptId)
      setAttempt({
        id: startedAttempt.attemptId,
        testId: startedAttempt.testId,
        status: startedAttempt.status,
        startedAt: startedAttempt.startedAt,
        expiresAt: startedAttempt.expiresAt,
        durationMinutes: startedAttempt.durationMinutes,
        totalQuestions: startedAttempt.totalQuestions,
      })
      setItems(startedAttempt.items || [])
      setCurrentIndex(0)
      setResult(null)

      const remaining = Math.floor(
        (new Date(startedAttempt.expiresAt).getTime() - Date.now()) / 1000
      )
      setSecondsLeft(Math.max(remaining, 0))

      await loadAccessState()
    } catch (error) {
      setSubmitError(error.message || 'No se pudo iniciar el test')
    } finally {
      setStarting(false)
    }
  }

  async function handleSelectOption(optionKey) {
    if (!attemptId || !currentItem || submittingAttempt) return

    const previousItems = [...items]

    setItems((current) =>
      current.map((item) =>
        item.questionId === currentItem.questionId
          ? { ...item, selectedOption: optionKey }
          : item
      )
    )

    try {
      await saveAnswerSelection({
        attemptId,
        questionId: currentItem.questionId,
        selectedOption: optionKey,
      })
    } catch (error) {
      setItems(previousItems)
      setSubmitError(error.message || 'No se pudo guardar la respuesta')
    }
  }

  async function handleSubmitAttempt(isAutomatic = false) {
    if (!attemptId || submittingAttempt) return

    if (!isAutomatic) {
      const confirmed = window.confirm('¿Deseas finalizar y enviar tu test?')

      if (!confirmed) return
    }

    setSubmittingAttempt(true)
    setSubmitError('')

    try {
      await syncQuizAttemptStatus(attemptId)

      const submitted = await submitQuizAttempt(attemptId)
      const summary = await getQuizResultSummary(submitted.attempt_id || attemptId)

      setResult(summary)
      setAttemptId(null)
      setAttempt(null)
      setItems([])
      setCurrentIndex(0)
      setSecondsLeft(0)

      if (isAutomatic) {
        setSubmitError('El tiempo terminó. El test fue enviado automáticamente.')
      }

      await loadAccessState()
    } catch (error) {
      setSubmitError(error.message || 'No se pudo enviar el test')
    } finally {
      setSubmittingAttempt(false)
    }
  }

  function handleNextOrFinish() {
    if (isLastQuestion) {
      handleSubmitAttempt(false)
      return
    }

    setCurrentIndex((current) => Math.min(current + 1, items.length - 1))
  }

  if (loading) {
    return (
      <DashboardLayout title="Evaluación" subtitle="Cargando test">
        <Card className="p-6">
          <p className="text-slate-300">Cargando información del test...</p>
        </Card>
      </DashboardLayout>
    )
  }

  if (!accessState?.hasTest || !accessState?.test) {
    return (
      <DashboardLayout title="Evaluación" subtitle="Test no disponible">
        <Card className="p-6">
          <p className="text-red-300">No se encontró un test para este encuentro.</p>
          <div className="mt-4">
            <Link to="/student">
              <Button>Volver al inicio</Button>
            </Link>
          </div>
        </Card>
      </DashboardLayout>
    )
  }

  const test = accessState.test
  const resultSummary = result?.summary || null

  return (
    <DashboardLayout
      title="Evaluación"
      subtitle={`Encuentro ${encounterId || '-'} · Test ${test.id}`}
    >
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <PageHeader
          title={test.title}
          subtitle={`Valor del test: ${test.maxScore} puntos · Tiempo: ${test.timeLimitMinutes} minutos`}
        />

        <Link to="/student">
          <Button variant="secondary">Volver al inicio</Button>
        </Link>
      </div>

      {submitError && (
        <Card className="mb-6 border-red-500/30 bg-red-500/10 p-4">
          <p className="text-red-200">{submitError}</p>
        </Card>
      )}

      {!attempt && resultSummary && result?.result_available && (
        <Card className="mb-6 p-6">
          <h3 className="text-xl font-bold text-white">Resultado del test</h3>

          <div className="mt-4 grid gap-4 md:grid-cols-5">
            <div>
              <p className="text-sm text-slate-400">Correctas</p>
              <p className="text-2xl font-bold text-green-400">
                {resultSummary.correct_count}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Incorrectas</p>
              <p className="text-2xl font-bold text-red-400">
                {resultSummary.incorrect_count}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Sin responder</p>
              <p className="text-2xl font-bold text-yellow-400">
                {resultSummary.unanswered_count}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Porcentaje</p>
              <p className="text-2xl font-bold text-blue-400">
                {resultSummary.score_percent}%
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Nota</p>
              <p className="text-2xl font-bold text-cyan-400">
                {resultSummary.score_points} / {resultSummary.max_score}
              </p>
            </div>
          </div>

          <div className="mt-6">
            <Link to="/student">
              <Button>Volver al inicio</Button>
            </Link>
          </div>
        </Card>
      )}

      {!attempt && (
        <Card className="p-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-3">
              <h3 className="text-xl font-bold text-white">Estado del test</h3>
              <p className="text-slate-300">Intentos permitidos: {test.allowedAttempts}</p>
              <p className="text-slate-300">Intentos usados: {attemptsUsed}</p>
              <p className="text-slate-300">Intentos restantes: {remainingAttempts}</p>
              <p className="text-slate-300">Tiempo límite: {test.timeLimitMinutes} minutos</p>
              <p className="text-slate-300">Preguntas por intento: {test.questionCount}</p>
              <p className="text-slate-300">Valor del test: {test.maxScore} puntos</p>
            </div>

            <div className="space-y-4">
              {remainingAttempts <= 0 ? (
                <div className="rounded-2xl border border-slate-700 bg-slate-900 p-4 text-slate-300">
                  Ya no tienes intentos disponibles para este test.
                </div>
              ) : (
                <>
                  {test.requiresPassword ? (
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-300">
                        Contraseña del test
                      </label>
                      <input
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        className="w-full rounded-2xl border border-slate-700 bg-[#0a0c10] px-4 py-3 text-white outline-none"
                        placeholder="Ingresa la contraseña"
                      />
                    </div>
                  ) : null}

                  <Button
                    onClick={handleStartAttempt}
                    disabled={starting}
                    className="w-full"
                  >
                    {starting ? 'Iniciando test...' : 'Iniciar test'}
                  </Button>
                </>
              )}
            </div>
          </div>
        </Card>
      )}

      {attempt && currentItem && (
        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <Card className="p-5">
            <div className="space-y-4">
              <div>
                <p className="text-sm text-slate-400">Tiempo restante</p>
                <p className="text-3xl font-black text-blue-400">
                  {formatSeconds(secondsLeft)}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-400">Respondidas</p>
                <p className="text-xl font-bold text-white">
                  {answeredCount} / {items.length}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-400">Valor del test</p>
                <p className="text-xl font-bold text-cyan-400">
                  {test.maxScore} puntos
                </p>
              </div>

              <div>
                <p className="mb-3 text-sm text-slate-400">Preguntas</p>
                <div className="grid grid-cols-5 gap-2">
                  {items.map((item, index) => {
                    const isCurrent = index === currentIndex
                    const isAnswered = Boolean(item.selectedOption)

                    return (
                      <button
                        key={item.questionId}
                        type="button"
                        onClick={() => setCurrentIndex(index)}
                        className={`rounded-xl border px-3 py-2 text-sm font-bold ${
                          isCurrent
                            ? 'border-blue-500 bg-blue-500/20 text-blue-300'
                            : isAnswered
                              ? 'border-green-500/30 bg-green-500/10 text-green-300'
                              : 'border-slate-700 bg-slate-900 text-slate-300'
                        }`}
                      >
                        {item.position}
                      </button>
                    )
                  })}
                </div>
              </div>

              <Button
                variant="danger"
                className="w-full"
                onClick={() => handleSubmitAttempt(false)}
                disabled={submittingAttempt}
              >
                {submittingAttempt ? 'Enviando...' : 'Finalizar y enviar'}
              </Button>
            </div>
          </Card>

          <Card className="p-6">
            <div className="mb-6">
              <p className="text-sm font-semibold text-blue-400">
                Pregunta {currentItem.position} de {items.length}
              </p>
              <h3 className="mt-3 text-xl font-bold leading-8 text-white">
                {currentItem.questionText}
              </h3>
            </div>

            <div className="space-y-3">
              {currentOptions.map((option) => {
                const isSelected = currentItem.selectedOption === option.key

                return (
                  <button
                    key={`${currentItem.questionId}-${option.key}`}
                    type="button"
                    onClick={() => handleSelectOption(option.key)}
                    className={`w-full rounded-2xl border px-4 py-4 text-left transition ${
                      isSelected
                        ? 'border-blue-400 bg-blue-500/20 text-white shadow-lg shadow-blue-500/10'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="font-bold">{option.visualLabel}.</span>{' '}
                        {option.text}
                      </div>

                      {isSelected ? (
                        <CheckCircle2
                          size={20}
                          className="mt-1 shrink-0 text-blue-300"
                        />
                      ) : null}
                    </div>
                  </button>
                )
              })}
            </div>

            <div className="mt-8 flex items-center justify-between gap-4">
              <Button
                variant="secondary"
                onClick={() =>
                  setCurrentIndex((current) => Math.max(current - 1, 0))
                }
                disabled={currentIndex === 0}
              >
                Anterior
              </Button>

              <Button onClick={handleNextOrFinish} disabled={submittingAttempt}>
                {isLastQuestion
                  ? submittingAttempt
                    ? 'Enviando...'
                    : 'Finalizar y enviar'
                  : 'Siguiente'}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </DashboardLayout>
  )
}

export default QuizPage