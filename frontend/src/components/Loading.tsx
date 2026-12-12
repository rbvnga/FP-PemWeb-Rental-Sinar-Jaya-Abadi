export default function Loading({ text = 'Memuat data...' }: { text?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 border-2 border-dashed border-ink/40 bg-paper p-8" role="status">
      <span className="h-5 w-5 animate-spin rounded-full border-4 border-ink border-t-racing" />
      <span className="font-display text-xl tracking-wide">{text}</span>
    </div>
  )
}