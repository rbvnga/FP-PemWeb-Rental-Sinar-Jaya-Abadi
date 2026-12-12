import type { ReactNode } from 'react'

interface EmptyStateProps {
  title?: string
  message: string
  action?: ReactNode
}

export default function EmptyState({ title = 'Data kosong', message, action }: EmptyStateProps) {
  return (
    <div className="border-2 border-dashed border-ink/40 bg-paper p-8 text-center">
      <p className="font-display text-3xl tracking-wide">{title}</p>
      <p className="mt-1 text-sm text-steel">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}