import { useId } from 'react'

function safeText(value, fallback = '') {
  const normalized = String(value ?? '').trim()
  return normalized || fallback
}

function normalizeOptions(options) {
  if (!Array.isArray(options)) return []

  return options.map((option) => {
    if (typeof option === 'string') {
      return { value: option, label: option }
    }

    return {
      value: option?.value ?? '',
      label: option?.label ?? option?.value ?? '',
    }
  })
}

function Select({
  label,
  error,
  options = [],
  placeholder = 'Selecciona una opción',
  className = '',
  id,
  disabled = false,
  ...props
}) {
  const generatedId = useId()
  const selectId = id || generatedId

  const normalizedOptions = normalizeOptions(options)

  const baseClasses =
    'w-full rounded-2xl border border-slate-700 bg-[#0a0c10] px-4 py-3 text-white outline-none transition focus:border-blue-500 disabled:opacity-60 disabled:cursor-not-allowed'

  const errorClasses = error ? 'border-red-500 focus:border-red-500' : ''

  return (
    <div className="space-y-2">
      {label ? (
        <label
          htmlFor={selectId}
          className="block text-sm font-medium text-slate-300"
        >
          {safeText(label)}
        </label>
      ) : null}

      <select
        id={selectId}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        className={`${baseClasses} ${errorClasses} ${safeText(className)}`.trim()}
        {...props}
      >
        <option value="">{safeText(placeholder, 'Selecciona una opción')}</option>

        {normalizedOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {safeText(option.label)}
          </option>
        ))}
      </select>

      {error ? (
        <p className="text-sm text-red-400">{safeText(error)}</p>
      ) : null}
    </div>
  )
}

export default Select