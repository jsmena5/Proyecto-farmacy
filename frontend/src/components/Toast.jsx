import { useEffect } from 'react'
import clsx from 'clsx'

export default function Toast({ open, message, tone = 'gray', onClose }) {
  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => onClose?.(), 3500)
    return () => clearTimeout(t)
  }, [open, onClose])

  if (!open) return null

  const tones = {
    gray: 'bg-slate-900 text-white',
    green: 'bg-emerald-600 text-white',
    red: 'bg-rose-600 text-white',
    amber: 'bg-amber-600 text-white',
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className={clsx('rounded-2xl px-4 py-3 text-sm shadow-soft', tones[tone] || tones.gray)}>
        {message}
      </div>
    </div>
  )
}
