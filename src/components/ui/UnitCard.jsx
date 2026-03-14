import { Link } from 'react-router-dom'
import {
  BookOpen,
  ClipboardList,
  FileText,
  Link2,
  Lock,
  PlayCircle,
} from 'lucide-react'
import Card from './Card'
import Button from './Button'

function getEncounterStatusClasses(status, enabled) {
  if (!enabled || status === 'locked') {
    return 'border border-slate-700 bg-slate-900 text-slate-400'
  }

  if (status === 'completed') {
    return 'border border-green-500/30 bg-green-500/10 text-green-300'
  }

  if (status === 'in_progress') {
    return 'border border-amber-500/30 bg-amber-500/10 text-amber-300'
  }

  return 'border border-blue-500/30 bg-blue-500/10 text-blue-300'
}

function getEncounterStatusLabel(status, enabled) {
  if (!enabled || status === 'locked') return 'Bloqueado'
  if (status === 'completed') return 'Completado'
  if (status === 'in_progress') return 'En progreso'
  return 'Disponible'
}

function buildActionClassName(enabled) {
  return enabled ? '' : 'pointer-events-none'
}

function UnitCard({ unit }) {
  return (
    <Card className="overflow-hidden">
      <div
        className="h-52 w-full bg-cover bg-center"
        style={{ backgroundImage: `url(${unit.image})` }}
      />

      <div className="p-6">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="text-2xl font-black italic text-white">{unit.title}</h3>
          <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-300">
            {unit.encounters.length} encuentros
          </span>
        </div>

        <h4 className="text-lg font-bold text-blue-400">{unit.shortTitle}</h4>
        <p className="mt-3 text-sm leading-6 text-slate-400">{unit.description}</p>

        <div className="mt-5 space-y-3">
          {unit.encounters.map((encounter) => {
            const isEnabled = Boolean(encounter.enabled)
            const statusLabel = getEncounterStatusLabel(
              encounter.status,
              isEnabled
            )
            const statusClasses = getEncounterStatusClasses(
              encounter.status,
              isEnabled
            )

            return (
              <div
                key={encounter.id}
                className="rounded-2xl border border-slate-800 bg-[#0a0c10] p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-blue-400">
                      Encuentro {encounter.encounterNumber || encounter.id}
                    </p>
                    <p className="mt-1 font-semibold text-white">
                      {encounter.title}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      Progreso: {encounter.progressPercent ?? 0}%
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClasses}`}
                  >
                    {statusLabel}
                  </span>
                </div>

                <div className="mt-4 grid gap-2 md:grid-cols-5">
                  <Link
                    to={isEnabled ? `/encounter/${encounter.id}` : '#'}
                    className={buildActionClassName(isEnabled)}
                  >
                    <Button
                      variant="ghost"
                      className="w-full gap-2"
                      disabled={!isEnabled}
                    >
                      <BookOpen size={16} />
                      Material
                    </Button>
                  </Link>

                  <Link
                    to={isEnabled ? `/encounter/${encounter.id}` : '#'}
                    className={buildActionClassName(isEnabled)}
                  >
                    <Button
                      variant="ghost"
                      className="w-full gap-2"
                      disabled={!isEnabled}
                    >
                      <PlayCircle size={16} />
                      Recursos
                    </Button>
                  </Link>

                  <Link
                    to={isEnabled ? `/practice/${encounter.id}` : '#'}
                    className={buildActionClassName(isEnabled)}
                  >
                    <Button
                      variant="secondary"
                      className="w-full gap-2"
                      disabled={!isEnabled}
                    >
                      <FileText size={16} />
                      Práctica
                    </Button>
                  </Link>

                  <Link
                    to={isEnabled ? `/quiz/${encounter.id}` : '#'}
                    className={buildActionClassName(isEnabled)}
                  >
                    <Button className="w-full gap-2" disabled={!isEnabled}>
                      <ClipboardList size={16} />
                      Test
                    </Button>
                  </Link>

                  <Link
                    to={isEnabled ? `/practice/${encounter.id}` : '#'}
                    className={buildActionClassName(isEnabled)}
                  >
                    <Button
                      variant="ghost"
                      className="w-full gap-2"
                      disabled={!isEnabled}
                    >
                      {isEnabled ? <Link2 size={16} /> : <Lock size={16} />}
                      Entrega
                    </Button>
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </Card>
  )
}

export default UnitCard