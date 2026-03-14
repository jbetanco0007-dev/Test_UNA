import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ExternalLink,
  FileText,
  UploadCloud,
} from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import { supabase } from '../../lib/supabase'

function normalizeEncounterId(encounterId) {
  const parsed = Number(encounterId)

  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error('ID de encuentro no válido')
  }

  return parsed
}

function normalizeSubmission(item) {
  return {
    id: item.submission_id || item.id,
    encounter_id: item.encounter_id,
    submission_type: item.submission_type,
    file_path: item.file_path || null,
    external_url: item.external_url || null,
    comments: item.comments || '',
    status: item.status || 'submitted',
    created_at: item.created_at || null,
    updated_at: item.updated_at || null,
  }
}

function getStatusLabel(status) {
  if (status === 'reviewed') return 'Revisada'
  if (status === 'returned') return 'Devuelta'
  return 'Enviada'
}

function PracticePage() {
  const { encounterId } = useParams()

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [dashboard, setDashboard] = useState(null)
  const [submissions, setSubmissions] = useState([])

  const [submissionType, setSubmissionType] = useState('link')
  const [linkValue, setLinkValue] = useState('')
  const [comments, setComments] = useState('')
  const [file, setFile] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  async function loadPractice() {
    setLoading(true)
    setError('')

    try {
      const normalizedEncounterId = normalizeEncounterId(encounterId)

      const [dashboardResponse, submissionsResponse] = await Promise.all([
        supabase.rpc('get_my_encounter_dashboard_secure', {
          p_encounter_id: normalizedEncounterId,
        }),
        supabase.rpc('get_my_encounter_submissions_secure', {
          p_encounter_id: normalizedEncounterId,
        }),
      ])

      if (dashboardResponse.error) throw dashboardResponse.error
      if (submissionsResponse.error) throw submissionsResponse.error

      setDashboard(dashboardResponse.data || null)
      setSubmissions(
        Array.isArray(submissionsResponse.data)
          ? submissionsResponse.data.map(normalizeSubmission)
          : []
      )
    } catch (err) {
      setError(err.message || 'No se pudo cargar la práctica')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPractice()
  }, [encounterId])

  async function handleSubmitLink() {
    if (!linkValue.trim()) {
      setError('Debes ingresar un enlace válido')
      return
    }

    setSubmitting(true)
    setError('')

    try {
      const normalizedEncounterId = normalizeEncounterId(encounterId)

      const { error: rpcError } = await supabase.rpc(
        'create_my_encounter_submission_secure',
        {
          p_encounter_id: normalizedEncounterId,
          p_submission_type: 'link',
          p_external_url: linkValue.trim(),
          p_comments: comments.trim() || null,
        }
      )

      if (rpcError) throw rpcError

      setLinkValue('')
      setComments('')
      await loadPractice()
    } catch (err) {
      setError(err.message || 'No se pudo enviar la práctica')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleSubmitFile() {
    if (!file) {
      setError('Debes seleccionar un archivo')
      return
    }

    setSubmitting(true)
    setError('')

    try {
      const normalizedEncounterId = normalizeEncounterId(encounterId)
      const fileExtension = file.name.includes('.')
        ? file.name.split('.').pop()
        : ''
      const safeExtension = fileExtension ? `.${fileExtension}` : ''
      const filePath = `practice/${normalizedEncounterId}/${Date.now()}${safeExtension}`

      const uploadResponse = await supabase.storage
        .from('practice-files')
        .upload(filePath, file, {
          upsert: false,
        })

      if (uploadResponse.error) throw uploadResponse.error

      const { error: rpcError } = await supabase.rpc(
        'create_my_encounter_submission_secure',
        {
          p_encounter_id: normalizedEncounterId,
          p_submission_type: 'file',
          p_file_path: filePath,
          p_comments: comments.trim() || null,
        }
      )

      if (rpcError) throw rpcError

      setFile(null)
      setComments('')
      await loadPractice()
    } catch (err) {
      setError(err.message || 'No se pudo subir el archivo')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <DashboardLayout
      title={dashboard?.encounter_title || `Práctica encuentro ${encounterId}`}
      subtitle="Entrega de práctica"
    >
      <div className="mb-6 flex justify-between">
        <Link to={`/encounter/${encounterId}`}>
          <Button variant="secondary" className="gap-2">
            <ArrowLeft size={16} />
            Volver al encuentro
          </Button>
        </Link>
      </div>

      {loading && (
        <Card className="p-6">
          <p className="text-slate-300">Cargando práctica...</p>
        </Card>
      )}

      {!loading && error && (
        <Card className="border border-red-500/30 bg-red-500/10 p-6">
          <p className="text-red-300">{error}</p>
        </Card>
      )}

      {!loading && dashboard && (
        <>
          <div className="mb-8 grid gap-6 md:grid-cols-3">
            <Card className="p-6">
              <h3 className="text-sm text-slate-400">Estado</h3>
              <p className="mt-2 text-lg font-bold text-white">
                {dashboard.practice_completed ? 'Completada' : 'Pendiente'}
              </p>
            </Card>

            <Card className="p-6">
              <h3 className="text-sm text-slate-400">Progreso</h3>
              <p className="mt-2 text-lg font-bold text-cyan-400">
                {dashboard.progress_percent || 0}%
              </p>
            </Card>

            <Card className="p-6">
              <h3 className="text-sm text-slate-400">Entregas</h3>
              <p className="mt-2 text-lg font-bold text-white">
                {submissions.length}
              </p>
            </Card>
          </div>

          <Card className="mb-8 p-6">
            <h3 className="text-lg font-bold text-white">Enviar práctica</h3>

            <div className="mt-4 flex gap-4">
              <Button
                type="button"
                variant={submissionType === 'link' ? 'primary' : 'secondary'}
                onClick={() => setSubmissionType('link')}
              >
                Enviar enlace
              </Button>

              <Button
                type="button"
                variant={submissionType === 'file' ? 'primary' : 'secondary'}
                onClick={() => setSubmissionType('file')}
              >
                Subir archivo
              </Button>
            </div>

            {submissionType === 'link' && (
              <div className="mt-6 space-y-3">
                <input
                  type="url"
                  value={linkValue}
                  onChange={(e) => setLinkValue(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none"
                />

                <textarea
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="Comentarios opcionales"
                  className="min-h-[120px] w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none"
                />

                <Button
                  type="button"
                  onClick={handleSubmitLink}
                  disabled={submitting}
                  className="gap-2"
                >
                  <ExternalLink size={16} />
                  Enviar enlace
                </Button>
              </div>
            )}

            {submissionType === 'file' && (
              <div className="mt-6 space-y-3">
                <input
                  type="file"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="text-white"
                />

                <textarea
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="Comentarios opcionales"
                  className="min-h-[120px] w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none"
                />

                <Button
                  type="button"
                  onClick={handleSubmitFile}
                  disabled={submitting}
                  className="gap-2"
                >
                  <UploadCloud size={16} />
                  Subir archivo
                </Button>
              </div>
            )}
          </Card>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {submissions.map((item) => (
              <Card key={item.id} className="p-6">
                <div className="flex items-center gap-3">
                  <FileText className="text-blue-400" />
                  <div>
                    <p className="font-bold text-white">
                      {item.submission_type === 'file' ? 'Archivo' : 'Enlace'}
                    </p>
                    <p className="text-xs text-slate-400">
                      {getStatusLabel(item.status)}
                    </p>
                  </div>
                </div>

                {item.comments && (
                  <p className="mt-4 text-sm text-slate-400">{item.comments}</p>
                )}

                {item.external_url && (
                  <a
                    href={item.external_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-block text-blue-400"
                  >
                    Abrir enlace
                  </a>
                )}

                {item.file_path && (
                  <p className="mt-4 break-all text-sm text-slate-400">
                    {item.file_path}
                  </p>
                )}
              </Card>
            ))}
          </div>
        </>
      )}
    </DashboardLayout>
  )
}

export default PracticePage