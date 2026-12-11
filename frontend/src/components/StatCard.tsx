type Tone = 'ink' | 'racing' | 'mustard' | 'steel'

const TONE: Record<Tone, string> = {
  ink: 'shadow-[6px_6px_0_0_var(--color-ink)]',
  racing: 'shadow-[6px_6px_0_0_var(--color-racing)]',
  mustard: 'shadow-[6px_6px_0_0_var(--color-mustard)]',
  steel: 'shadow-[6px_6px_0_0_var(--color-steel)]',
}

interface StatCardProps {
  label: string
  value: string | number
  hint?: string
  tone?: Tone
}

export default function StatCard({ label, value, hint, tone = 'ink' }: StatCardProps) {
  return (
    <div className={`border-2 border-ink bg-paper p-4 ${TONE[tone]}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-steel">{label}</p>
      <p className="mt-1 font-display text-4xl tracking-wide">{value}</p>
      {hint && <p className="mt-1 text-xs text-steel">{hint}</p>}
    </div>
  )
}