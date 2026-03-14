import { supabase } from '../../lib/supabase'

function normalizeEncounterId(encounterId) {
  const parsed = Number(encounterId)

  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error('ID de encuentro no válido')
  }

  return parsed
}

function normalizeResource(resource) {
  return {
    id: resource.resource_id || resource.id,
    resource_id: resource.resource_id || resource.id,
    encounter_id: resource.encounter_id,
    encounter_title: resource.encounter_title || '',
    title: resource.title || 'Recurso sin título',
    description: resource.description || '',
    resource_type: resource.resource_type || 'document',
    resource_url: resource.resource_url || null,
    file_path: resource.file_path || null,
    sort_order: Number(resource.sort_order || 0),
    created_at: resource.created_at || null,
    updated_at: resource.updated_at || null,
  }
}

export async function getEncounterResources(encounterId) {
  const normalizedEncounterId = normalizeEncounterId(encounterId)

  const { data, error } = await supabase.rpc(
    'get_my_encounter_resources_secure',
    {
      p_encounter_id: normalizedEncounterId,
    }
  )

  if (error) throw error

  return Array.isArray(data)
    ? data
        .map(normalizeResource)
        .sort((a, b) => a.sort_order - b.sort_order)
    : []
}

export async function openEncounter(encounterId) {
  const normalizedEncounterId = normalizeEncounterId(encounterId)

  const { data, error } = await supabase.rpc('open_my_encounter_secure', {
    p_encounter_id: normalizedEncounterId,
  })

  if (error) throw error

  return data
}

export async function markEncounterResourcesViewed(encounterId) {
  const normalizedEncounterId = normalizeEncounterId(encounterId)

  const { data, error } = await supabase.rpc('mark_resources_viewed_secure', {
    p_encounter_id: normalizedEncounterId,
  })

  if (error) throw error

  return data
}

export async function getEncounterDashboard(encounterId) {
  const normalizedEncounterId = normalizeEncounterId(encounterId)

  const { data, error } = await supabase.rpc(
    'get_my_encounter_dashboard_secure',
    {
      p_encounter_id: normalizedEncounterId,
    }
  )

  if (error) throw error

  return data || null
}