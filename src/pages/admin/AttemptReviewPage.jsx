import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import DashboardLayout from '../../layouts/DashboardLayout'
import PageHeader from '../../components/ui/PageHeader'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import { getQuizAttemptReview } from '../../features/quizzes/quizzes.service'

function AttemptReviewPage() {
  const { attemptId } = useParams()

  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState([])
  const [error, setError] = useState('')

  async function loadAttempt() {
    setLoading(true)
    setError('')

    try {
      const data = await getQuizAttemptReview(attemptId)
      setItems(data)
    } catch (err) {
      setError(err.message || 'No se pudo cargar el intento')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAttempt()
  }, [attemptId])

  return (
    <DashboardLayout
      title="Revisión de intento"
      subtitle={`Intento ${attemptId}`}
    >
      <div className="mb-6 flex items-center justify-between">
        <PageHeader
          title="Revisión del examen"
          subtitle="Respuestas del estudiante"
        />

        <Link to="/admin">
          <Button variant="secondary">Volver</Button>
        </Link>
      </div>

      {loading && (
        <Card className="p-6">
          <p className="text-slate-300">Cargando intento...</p>
        </Card>
      )}

      {error && (
        <Card className="p-6 border-red-500/30 bg-red-500/10">
          <p className="text-red-300">{error}</p>
        </Card>
      )}

      {!loading &&
        items.map((item) => (
          <Card key={item.questionId} className="mb-6 p-6">
            <p className="text-sm text-blue-400 font-semibold">
              Pregunta {item.position}
            </p>

            <h3 className="text-xl font-bold text-white mt-2">
              {item.questionText}
            </h3>

            <div className="mt-4 grid gap-3">
              {Object.entries(item.options).map(([key, value]) => {
                const isStudent = item.selectedOption === key
                const isCorrect = item.correctOption === key

                return (
                  <div
                    key={key}
                    className={`rounded-xl border px-4 py-3 ${
                      isCorrect
                        ? 'border-green-500/30 bg-green-500/10 text-green-300'
                        : isStudent
                        ? 'border-red-500/30 bg-red-500/10 text-red-300'
                        : 'border-slate-700 bg-slate-900 text-slate-300'
                    }`}
                  >
                    <strong>{key}.</strong> {value}
                  </div>
                )
              })}
            </div>

            {item.explanation && (
              <div className="mt-4 text-sm text-slate-400">
                <strong>Explicación:</strong> {item.explanation}
              </div>
            )}
          </Card>
        ))}
    </DashboardLayout>
  )
}

export default AttemptReviewPage