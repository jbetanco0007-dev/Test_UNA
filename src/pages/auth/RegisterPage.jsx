import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../../layouts/AuthLayout'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import Button from '../../components/ui/Button'
import { CAREERS, GROUPS } from '../../constants/academic'
import { validateRegisterForm } from '../../features/auth/auth.schemas'
import { signUp } from '../../features/auth/auth.service'

const SHIFTS = [
  { value: 'diario', label: 'Diario' },
  { value: 'sabatino', label: 'Sabatino' },
  { value: 'dominical', label: 'Dominical' },
]

const INITIAL_FORM = {
  nombre: '',
  email: '',
  password: '',
  carrera: '',
  grupo: '',
  turno: '',
}

function RegisterPage() {
  const navigate = useNavigate()

  const [formValues, setFormValues] = useState(INITIAL_FORM)
  const [formErrors, setFormErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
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
    setSuccessMessage('')

    const validationErrors = validateRegisterForm(formValues)

    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors)
      return
    }

    setIsSubmitting(true)

    try {
      await signUp(formValues.email, formValues.password, {
        nombre: formValues.nombre.trim().toUpperCase(),
        carrera: formValues.carrera,
        grupo: formValues.grupo,
        turno: formValues.turno,
      })

      setSuccessMessage(
        'Cuenta creada correctamente. Ahora te llevaremos al inicio de sesión.'
      )

      setFormValues(INITIAL_FORM)
      setFormErrors({})

      setTimeout(() => {
        navigate('/login')
      }, 1500)
    } catch (error) {
      setSubmitError(error.message || 'No se pudo completar el registro')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout title="Registro" subtitle="Crea tu cuenta de estudiante">
      <form className="space-y-5" onSubmit={handleSubmit}>
        <Input
          label="Nombre completo"
          name="nombre"
          placeholder="Tu nombre completo"
          value={formValues.nombre}
          onChange={handleChange}
          error={formErrors.nombre}
        />

        <Input
          label="Correo electrónico"
          name="email"
          type="email"
          placeholder="ejemplo@correo.com"
          value={formValues.email}
          onChange={handleChange}
          error={formErrors.email}
        />

        <Input
          label="Contraseña"
          name="password"
          type="password"
          placeholder="********"
          value={formValues.password}
          onChange={handleChange}
          error={formErrors.password}
        />

        <Select
          label="Carrera"
          name="carrera"
          options={CAREERS}
          value={formValues.carrera}
          onChange={handleChange}
          error={formErrors.carrera}
        />

        <Select
          label="Grupo"
          name="grupo"
          options={GROUPS}
          value={formValues.grupo}
          onChange={handleChange}
          error={formErrors.grupo}
        />

        <Select
          label="Turno"
          name="turno"
          options={SHIFTS}
          value={formValues.turno}
          onChange={handleChange}
          error={formErrors.turno}
        />

        {submitError && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {submitError}
          </div>
        )}

        {successMessage && (
          <div className="rounded-2xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-300">
            {successMessage}
          </div>
        )}

        <Button className="w-full" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creando cuenta...' : 'Crear cuenta'}
        </Button>

        <p className="text-center text-sm text-slate-400">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="text-blue-400 hover:text-blue-300">
            Inicia sesión
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}

export default RegisterPage