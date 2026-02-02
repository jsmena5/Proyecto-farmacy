import React from 'react'
import clsx from 'clsx'

const Select = React.forwardRef(function Select(
  { label, error, className, children, ...props },
  ref
) {
  return (
    <label className="block">
      {label ? <div className="mb-1 text-sm font-medium text-slate-700">{label}</div> : null}

      <select
        ref={ref}
        className={clsx(
          'w-full rounded-xl border bg-white px-3 py-2 text-sm outline-none transition',
          error
            ? 'border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-100'
            : 'border-slate-200 focus:border-slate-400 focus:ring-2 focus:ring-slate-100',
          className
        )}
        {...props}
      >
        {children}
      </select>

      {error ? <div className="mt-1 text-xs text-rose-600">{error}</div> : null}
    </label>
  )
})

export default Select