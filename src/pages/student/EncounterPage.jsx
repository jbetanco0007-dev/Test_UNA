import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ExternalLink,
  FileText,
  FolderOpen,
  Link2,
  PlayCircle,
} from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import { getEncounterResources } from '../../features/resources/resources.service'

function getResourceIcon(resourceType) {
  if (resourceType === 'video') return <PlayCircle size={18} />
  if (resourceType === 'link') return <Link2 size={18} />
  if (resourceType === 'pdf') return <FileText size={18} />
  if (resourceType === 'document') return <FileText size={18} />
  if (resourceType === 'practice_guide') return <FolderOpen size={18} />
  if (resourceType === 'form') return <FileText size={18} />
  return <FileText size={18} />
}

function getResourceTypeLabel(resourceType) {
  if (resourceType === 'video') return 'Video'
  if (resourceType === 'link') return 'Enlace'
  if (resourceType === 'pdf') return 'PDF'
  if (resourceType === 'document') return 'Documento'
  if (resourceType === 'practice_guide') return 'Guía de práctica'
  if (resourceType === 'form') return 'Formulario'
  return 'Recurso'
}

function resolveResourceHref(resource) {
  if (resource.resource_url) return resource.resource_url
  if (resource.file_path) return resource.file_path
  return null
}

function EncounterPage() {
  const { encounterId } = useParams()

  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadResources() {
      setLoading(true)
      setError('')

      try {
        const data = await getEncounterResources(encounterId)

        if (!isMounted) return

        setResources(Array.isArray(data) ? data : [])
      } catch (err) {
        if (!isMounted) return
        setError(err.message || 'No se pudieron cargar los recursos')
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadResources()

    return () => {
      isMounted = false
    }
  }, [encounterId])

  return (
    <DashboardLayout
      title={`Encuentro ${encounterId}`}
      subtitle="Materiales y actividades del encuentro"
    >
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link to="/student">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft size={16} />
            Volver al panel
          </Button>
        </Link>

        <Link to={`/practice/${encounterId}`}>
          <Button variant="secondary">Ir a práctica</Button>
        </Link>
      </div>

      {loading && (
        <Card className="p-6">
          <p className="text-slate-300">Cargando recursos...</p>
        </Card>
      )}

      {!loading && error && (
        <Card className="border border-red-500/30 bg-red-500/10 p-6">
          <p className="text-red-300">{error}</p>
        </Card>
      )}

      {!loading && !error && resources.length === 0 && (
        <Card className="p-6">
          <p className="text-slate-300">
            Este encuentro todavía no tiene recursos publicados.
          </p>
        </Card>
      )}

      {!loading && !error && resources.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {resources.map((resource) => {
            const href = resolveResourceHref(resource)

            return (
              <Card key={resource.resource_id || resource.id} className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="rounded-2xl border border-slate-700 bg-slate-900 p-3 text-blue-400">
                    {getResourceIcon(resource.resource_type)}
                  </div>

                  <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-300">
                    {getResourceTypeLabel(resource.resource_type)}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-bold text-white">
                  {resource.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {resource.description || 'Sin descripción disponible'}
                </p>

                <div className="mt-5">
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Button className="w-full gap-2">
                        <ExternalLink size={16} />
                        Abrir recurso
                      </Button>
                    </a>
                  ) : (
                    <Button className="w-full" disabled>
                      Recurso no disponible
                    </Button>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </DashboardLayout>
  )
}

export default EncounterPage