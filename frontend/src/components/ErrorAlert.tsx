interface ErrorAlertProps {
  message: string
  onRetry?: () => void
}

export default function ErrorAlert({ message, onRetry }: ErrorAlertProps) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 border-2 border-racing bg-racing/10 px-4 py-3 text-racing">
      <span className="text-sm font-semibold">{message}</span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="border-2 border-racing px-3 py-1 font-display text-lg tracking-wide hover:bg-racing hover:text-cream"
        >
          Coba lagi
        </button>
      )}
    </div>
  )
}