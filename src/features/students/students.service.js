import { supabase } from '../../lib/supabase'
import { UNIT_IMAGES, UNIT_DESCRIPTIONS } from '../../constants/moduleStructure'

function buildEncounterMap(progressRows) {
  const encounterProgressMap = new Map()

  for (const row of progressRows || []) {
    encounterProgressMap.set(row.encounter_id, row)
  }

  return encounterProgressMap
}

function normalizeUnitRecord(unitId, encounterRow) {
  return {
    id: unitId,
    key: `unit-${unitId}`,
    title: `Unidad ${encounterRow.unit_number}`,
    shortTitle: encounterRow.unit_title,
    image: UNIT_IMAGES[encounterRow.unit_number] || UNIT_IMAGES[unitId] || '',
    description:
      UNIT_DESCRIPTIONS[encounterRow.unit_number] ||
      UNIT_DESCRIPTIONS[unitId] ||
      '',
    encounters: [],
  }
}

function normalizeEncounterRecord(encounterRow, progressRow) {
  return {
    id: encounterRow.encounter_id,
    unitId: encounterRow.unit_id,
    title: encounterRow.encounter_title,
    enabled: Boolean(progressRow?.is_available),
    status: progressRow?.status || 'locked',
    progressPercent: Number(progressRow?.progress_percent || 0),
    resourcesViewed: Boolean(progressRow?.resources_viewed),
    practiceCompleted: Boolean(progressRow?.practice_completed),
    testCompleted: Boolean(progressRow?.test_completed),
    encounterNumber: encounterRow.encounter_number,
  }
}

function buildUnitsFromProgress(progressRows) {
  const unitsMap = new Map()

  for (const row of progressRows || []) {
    const unitId = row.unit_id

    if (!unitsMap.has(unitId)) {
      unitsMap.set(unitId, normalizeUnitRecord(unitId, row))
    }

    const unit = unitsMap.get(unitId)

    unit.encounters.push(
      normalizeEncounterRecord(row, {
        is_available: row.is_available,
        status: row.status,
        progress_percent: row.progress_percent,
        resources_viewed: row.resources_viewed,
        practice_completed: row.practice_completed,
        test_completed: row.test_completed,
      })
    )
  }

  return Array.from(unitsMap.values())
    .map((unit) => ({
      ...unit,
      encounters: [...unit.encounters].sort(
        (a, b) => a.encounterNumber - b.encounterNumber
      ),
    }))
    .sort((a, b) => a.id - b.id)
}

export async function getStudentDashboardSummary() {
  const { data, error } = await supabase.rpc('get_my_dashboard_summary_secure')

  if (error) throw error

  return data || null
}

export async function getStudentAcademicProgress() {
  const { data, error } = await supabase.rpc('get_my_academic_progress_secure')

  if (error) throw error

  return Array.isArray(data) ? data : []
}

export async function getStudentDashboardData() {
  const [summary, progressRows] = await Promise.all([
    getStudentDashboardSummary(),
    getStudentAcademicProgress(),
  ])

  const units = buildUnitsFromProgress(progressRows)
  const encounterProgressMap = buildEncounterMap(progressRows)

  return {
    summary,
    units,
    encounterProgressMap,
    progressRows,
  }
}