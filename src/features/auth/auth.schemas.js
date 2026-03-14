export function validateRegisterForm(formValues) {
  const errors = {}

  const nombre = formValues.nombre?.trim() || ''
  const email = formValues.email?.trim().toLowerCase() || ''
  const password = formValues.password?.trim() || ''
  const carrera = formValues.carrera?.trim() || ''
  const grupo = formValues.grupo?.trim() || ''
  const turno = formValues.turno?.trim() || ''

  if (!nombre) {
    errors.nombre = 'El nombre es obligatorio'
  } else if (nombre.length < 4) {
    errors.nombre = 'El nombre debe tener al menos 4 caracteres'
  }

  if (!email) {
    errors.email = 'El correo es obligatorio'
  } else if (!/^\S+@\S+\.\S+$/.test(email)) {
    errors.email = 'Correo electrónico no válido'
  }

  if (!password) {
    errors.password = 'La contraseña es obligatoria'
  } else if (password.length < 6) {
    errors.password = 'La contraseña debe tener al menos 6 caracteres'
  }

  if (!carrera) {
    errors.carrera = 'Debes seleccionar una carrera'
  }

  if (!grupo) {
    errors.grupo = 'Debes seleccionar un grupo'
  }

  if (!turno) {
    errors.turno = 'Debes seleccionar un turno'
  }

  return errors
}