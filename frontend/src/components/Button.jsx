import clsx from 'clsx'

export default function Button({ children, variant = 'primary', className, ...props }) {
  const styles = {
    primary: 'bg-slate-900 text-white hover:bg-slate-800',
    secondary: 'bg-white text-slate-900 border border-slate-200 hover:bg-slate-50',
    danger: 'bg-rose-600 text-white hover:bg-rose-500',
    ghost: 'bg-transparent text-slate-700 hover:bg-slate-100',
  }
  return (
    <button
      className={clsx('inline-flex items-center justify-center rounded-xl px-3 py-2 text-sm font-semibold shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed', styles[variant] || styles.primary, className)}
      {...props}
    >
      {children}
    </button>
  )
}
