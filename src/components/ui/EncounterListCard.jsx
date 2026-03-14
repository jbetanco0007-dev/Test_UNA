import { Link } from 'react-router-dom'
import { ClipboardList, MonitorSmartphone, Lock } from 'lucide-react'
import Card from './Card'
import Button from './Button'
import EncounterStatusBadge from './EncounterStatusBadge'

function EncounterListCard({ encounter }) {
  const quizUrl = `/quiz?encounter=${encounter.id}&test=${encounter.testId}`
  const practiceUrl = `/practice?encounter=${encounter.id}`

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-blue-400">
            Encuentro {encounter.id}
          </p>
          <h3 className="mt-1 text-lg font-bold text-white">
            {encounter.title}
          </h3>
        </div>

        <EncounterStatusBadge enabled={encounter.enabled} />
      </div>

      <p className="text-sm leading-6 text-slate-400">
        {encounter.summary}
      </p>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {encounter.enabled ? (
          <>
            <Link to={quizUrl}>
              <Button className="w-full gap-2">
                <ClipboardList size={16} />
                Ir al test
              </Button>
            </Link>

            <Link to={practiceUrl}>
              <Button variant="secondary" className="w-full gap-2">
                <MonitorSmartphone size={16} />
                Ir a práctica
              </Button>
            </Link>
          </>
        ) : (
          <div className="md:col-span-2">
            <Button variant="ghost" className="w-full gap-2" disabled>
              <Lock size={16} />
              Aún no disponible
            </Button>
          </div>
        )}
      </div>
    </Card>
  )
}

export default EncounterListCard