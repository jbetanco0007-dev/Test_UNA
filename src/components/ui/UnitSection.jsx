import Card from './Card'
import EncounterListCard from './EncounterListCard'

function UnitSection({ unit }) {
  return (
    <section className="space-y-5">
      <Card className="p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-2xl font-black italic tracking-tight text-white">
              {unit.title}
            </h2>
            <p className="mt-2 max-w-3xl text-slate-400">
              {unit.description}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-slate-300">
            {unit.encounters.length} encuentros
          </div>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        {unit.encounters.map((encounter) => (
          <EncounterListCard key={encounter.id} encounter={encounter} />
        ))}
      </div>
    </section>
  )
}

export default UnitSection