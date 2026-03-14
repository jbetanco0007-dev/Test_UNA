import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../../layouts/AuthLayout'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import { signIn, getProfile } from '../../features/auth/auth.service'

const INITIAL_FORM = {
  email: '',
  password: '',
}

const EMAIL_REGEX = /^\S+@\S+\.\S+$/

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase()
}

function validateLoginForm(values) {
  const errors = {}

  const email = normalizeEmail(values.email)
  const password = String(values.password || '')

  if (!email) {
    errors.email = 'El correo es obligatorio'
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Correo electrónico no válido'
  }

  if (!password.trim()) {
    errors.password = 'La contraseña es obligatoria'
  }

  return errors
}

function resolveHomeRouteByRole(role) {
  if (role === 'admin' || role === 'teacher') {
    return '/admin'
  }

  return '/student'
}

function resolveLoginErrorMessage(error) {
  const rawMessage = String(error?.message || '').toLowerCase()

  if (
    rawMessage.includes('invalid login credentials') ||
    rawMessage.includes('invalid credentials')
  ) {
    return 'Correo o contraseña incorrectos'
  }

  if (rawMessage.includes('email not confirmed')) {
    return 'Debes confirmar tu correo antes de iniciar sesión'
  }

  if (rawMessage.includes('too many requests')) {
    return 'Demasiados intentos. Intenta nuevamente en unos minutos'
  }

  return error?.message || 'No se pudo iniciar sesión'
}

function LoginPage() {
  const navigate = useNavigate()

  const [formValues, setFormValues] = useState(INITIAL_FORM)
  const [formErrors, setFormErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target

    setFormValues((current) => ({
      ...current,
      [name]: value,
    }))

    setFormErrors((current) => ({
      ...current,
      [name]: '',
    }))

    setSubmitError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setSubmitError('')

    const validationErrors = validateLoginForm(formValues)

    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors)
      return
    }

    setIsSubmitting(true)

    try {
      const email = normalizeEmail(formValues.email)
      const password = formValues.password

      const authData = await signIn(email, password)
      const userId = authData?.user?.id

      if (!userId) {
        throw new Error('No se pudo obtener el usuario autenticado')
      }

      const profile = await getProfile(userId)

      if (!profile) {
        throw new Error('No se encontró el perfil del usuario')
      }

      const nextRoute = resolveHomeRouteByRole(profile.rol)
      navigate(nextRoute, { replace: true })
    } catch (error) {
      setSubmitError(resolveLoginErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Iniciar sesión"
      subtitle="Bienvenido a UNA Digital"
    >
      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        <Input
          label="Correo electrónico"
          name="email"
          type="email"
          placeholder="ejemplo@correo.com"
          value={formValues.email}
          onChange={handleChange}
          error={formErrors.email}
          autoComplete="email"
        />

        <Input
          label="Contraseña"
          name="password"
          type="password"
          placeholder="********"
          value={formValues.password}
          onChange={handleChange}
          error={formErrors.password}
          autoComplete="current-password"
        />

        {submitError && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {submitError}
          </div>
        )}

        <Button className="w-full" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Entrando...' : 'Entrar'}
        </Button>

        <p className="text-center text-sm text-slate-400">
          ¿No tienes cuenta?{' '}
          <Link to="/register" className="text-blue-400 hover:text-blue-300">
            Regístrate
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}

export default LoginPage