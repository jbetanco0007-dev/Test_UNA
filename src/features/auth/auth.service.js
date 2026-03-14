import { supabase } from '../../lib/supabase'

export async function signUp(email, password, profileData = {}) {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: {
        nombre: (profileData.nombre || '').trim().toUpperCase(),
        carrera: profileData.carrera || '',
        grupo: profileData.grupo || '',
        turno: profileData.turno || '',
      },
    },
  })

  if (error) throw error

  return data
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  })

  if (error) throw error

  return data
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()

  if (error) throw error
}

export async function getProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw error

  return data
}

export async function updateMyProfile(userId, profileData) {
  const payload = {
    nombre: (profileData.nombre || '').trim().toUpperCase(),
    carrera: profileData.carrera || null,
    grupo: profileData.grupo || null,
    turno: profileData.turno || null,
  }

  const { data, error } = await supabase
    .from('profiles')
    .update(payload)
    .eq('id', userId)
    .select()
    .maybeSingle()

  if (error) throw error

  return data
}