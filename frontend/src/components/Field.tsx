import type { ChangeEvent } from 'react'

interface FieldProps {
  label: string
  name: string
  type?: string
  value: string
  onChange: (e: ChangeEvent<HTMLInputElement>) => void
  error?: string
}

export default function Field({ label, name, type = 'text', value, onChange, error }: FieldProps) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-semibold uppercase tracking-wide">{label}</span>
      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        aria-invalid={error ? true : undefined}
        className={`w-full border-2 bg-white px-3 py-2 focus:outline-none focus:ring-4 focus:ring-mustard ${
          error ? 'border-racing' : 'border-ink'
        }`}
      />
      {error && <span className="mt-1 block text-sm text-racing">{error}</span>}
    </label>
  )
}
