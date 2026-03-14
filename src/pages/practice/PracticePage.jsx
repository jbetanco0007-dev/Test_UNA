import { useSearchParams } from 'react-router-dom'
import DashboardLayout from '../../layouts/DashboardLayout'
import Card from '../../components/ui/Card'
import PageHeader from '../../components/ui/PageHeader'

function PracticePage() {
  const [searchParams] = useSearchParams()
  const encounterId = searchParams.get('encounter')

  return (
    <DashboardLayout
      title="Práctica"
      subtitle="Práctica guiada del encuentro seleccionado"
    >
      <PageHeader
        title={`Práctica del encuentro ${encounterId || '-'}`}
        subtitle="En un paso posterior conectaremos la práctica interactiva."
      />

      <Card className="p-6">
        <p className="text-slate-300">
          Encuentro seleccionado: <strong>{encounterId || 'No definido'}</strong>
        </p>
      </Card>
    </DashboardLayout>
  )
}

export default PracticePage