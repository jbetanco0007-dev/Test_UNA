function EncounterStatusBadge({ enabled }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        enabled
          ? 'border border-green-500/30 bg-green-500/10 text-green-300'
          : 'border border-slate-700 bg-slate-900 text-slate-400'
      }`}
    >
      {enabled ? 'Disponible' : 'Próximamente'}
    </span>
  )
}

export default EncounterStatusBadge