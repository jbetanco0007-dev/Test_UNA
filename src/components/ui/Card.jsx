function safeText(value, fallback = '') {
  const normalized = String(value ?? '').trim()
  return normalized || fallback
}

function Card({ children, className = '', as: Component = 'div', ...props }) {
  const baseClasses =
    'rounded-3xl border border-slate-800 bg-[#11141b] shadow-2xl'

  return (
    <Component className={`${baseClasses} ${safeText(className)}`.trim()} {...props}>
      {children}
    </Component>
  )
}

export default Card