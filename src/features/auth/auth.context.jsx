import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { getProfile } from './auth.service'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  const hydrateAuthState = useCallback(async (nextSession) => {
    setSession(nextSession || null)

    if (!nextSession?.user) {
      setUser(null)
      setProfile(null)
      return
    }

    setUser(nextSession.user)

    const profileData = await getProfile(nextSession.user.id)
    setProfile(profileData || null)
  }, [])

  useEffect(() => {
    let isActive = true

    async function loadInitialSession() {
      setLoading(true)

      try {
        const {
          data: { session: initialSession },
        } = await supabase.auth.getSession()

        if (!isActive) return

        await hydrateAuthState(initialSession)
      } catch (error) {
        console.error('Error cargando sesión:', error)

        if (!isActive) return

        setSession(null)
        setUser(null)
        setProfile(null)
      } finally {
        if (isActive) {
          setLoading(false)
        }
      }
    }

    loadInitialSession()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      Promise.resolve()
        .then(() => hydrateAuthState(nextSession))
        .catch((error) => {
          console.error('Error en cambio de autenticación:', error)

          if (!isActive) return

          setSession(nextSession || null)
          setUser(nextSession?.user || null)
          setProfile(null)
        })
        .finally(() => {
          if (isActive) {
            setLoading(false)
          }
        })
    })

    return () => {
      isActive = false
      subscription.unsubscribe()
    }
  }, [hydrateAuthState])

  const value = useMemo(
    () => ({
      session,
      user,
      profile,
      loading,
      isAuthenticated: Boolean(session?.user),
    }),
    [session, user, profile, loading]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}