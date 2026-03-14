import { motion } from 'framer-motion'

const VARIANTS = {
  primary:
    'bg-blue-600 hover:bg-blue-500 text-white border border-blue-500/30',
  secondary:
    'bg-slate-900 hover:bg-slate-800 text-slate-100 border border-slate-700',
  ghost:
    'bg-transparent hover:bg-slate-900 text-slate-300 border border-slate-700',
  danger:
    'bg-red-600/20 hover:bg-red-600 text-red-200 border border-red-500/30',
}

function safeText(value, fallback = '') {
  const normalized = String(value ?? '').trim()
  return normalized || fallback
}

function Button({
  children,
  type = 'button',
  variant = 'primary',
  className = '',
  disabled = false,
  ...props
}) {
  const resolvedVariant = VARIANTS[variant] ? variant : 'primary'

  const baseClasses =
    'inline-flex items-center justify-center rounded-2xl px-5 py-3 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-60'

  const motionProps = disabled ? {} : { whileTap: { scale: 0.98 } }

  return (
    <motion.button
      type={type}
      disabled={disabled}
      className={`${baseClasses} ${VARIANTS[resolvedVariant]} ${safeText(
        className
      )}`.trim()}
      {...motionProps}
      {...props}
    >
      {children}
    </motion.button>
  )
}

export default Button