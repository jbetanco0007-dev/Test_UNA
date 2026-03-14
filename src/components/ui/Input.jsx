import { useId } from 'react'

function safeText(value) {
  return String(value ?? '').trim()
}

function Input({
  label,
  error,
  className = '',
  type = 'text',
  disabled = false,
  as = 'input',
  id,
  ...props
}) {
  const generatedId = useId()
  const inputId = id || generatedId

  const baseClasses =
    'w-full rounded-2xl border border-slate-700 bg-[#0a0c10] px-4 py-3 text-white outline-none transition focus:border-blue-500 disabled:opacity-60 disabled:cursor-not-allowed'

  const errorClasses = error
    ? 'border-red-500 focus:border-red-500'
    : ''

  const classes = `${baseClasses} ${errorClasses} ${className}`.trim()

  return (
    <div className="space-y-2">
      {label ? (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-slate-300"
        >
          {safeText(label)}
        </label>
      ) : null}

      {as === 'textarea' ? (
        <textarea
          id={inputId}
          className={classes}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          {...props}
        />
      ) : (
        <input
          id={inputId}
          type={type}
          className={classes}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          {...props}
        />
      )}

      {error ? (
        <p className="text-sm text-red-400">{safeText(error)}</p>
      ) : null}
    </div>
  )
}

export default Input