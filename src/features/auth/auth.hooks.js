import { useContext } from 'react'
import { AuthContext } from './auth.context'

export function useAuth() {
  const context = useContext(AuthContext)

  if (context === undefined || context === null) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  }

  return context
}