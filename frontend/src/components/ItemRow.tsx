import { filterInputClass } from './FilterBar'
import { formatRupiah } from '../lib/format'
import type { ItemState, OpsiKendaraan } from '../types/penyewaan'

interface ItemRowProps {
  item: ItemState
  options: OpsiKendaraan[]
  takenIds: string[]
  errors: { kendaraanId?: string; jumlah?: string }
  canRemove: boolean
  onChange: (key: string, patch: Partial<Omit<ItemState, 'key'>>) => void
  onRemove: (key: string) => void
}

export default function ItemRow({ item, options, takenIds, errors, canRemove, onChange, onRemove }: ItemRowProps) {
  const available = options.filter((o) => String(o.id) === item.kendaraanId || !takenIds.includes(String(o.id)))
  const errorClass = 'border-racing'

  return (
    <div className="flex flex-wrap items-start gap-3 border-2 border-ink/30 bg-cream/60 p-3">
      <label className="flex min-w-56 flex-1 flex-col text-xs font-semibold uppercase">
        Kendaraan
        <select
          value={item.kendaraanId}
          onChange={(e) => onChange(item.key, { kendaraanId: e.target.value })}
          aria-invalid={errors.kendaraanId ? true : undefined}
          className={`${filterInputClass} mt-1 font-normal normal-case ${errors.kendaraanId ? errorClass : ''}`}
        >
          <option value="">Pilih kendaraan...</option>
          {available.map((o) => (
            <option key={o.id} value={o.id}>
              {o.nama} ({o.merek}) · {formatRupiah(o.hargaPerHari)}/hari · stok {o.stokTersedia}
            </option>
          ))}
        </select>
        {errors.kendaraanId && <span className="mt-1 text-sm font-normal normal-case text-racing">{errors.kendaraanId}</span>}
      </label>

      <label className="flex w-28 flex-col text-xs font-semibold uppercase">
        Jumlah
        <input
          type="number"
          min={1}
          value={item.jumlah}
          onChange={(e) => onChange(item.key, { jumlah: e.target.value })}
          aria-invalid={errors.jumlah ? true : undefined}
          className={`${filterInputClass} mt-1 font-normal ${errors.jumlah ? errorClass : ''}`}
        />
        {errors.jumlah && <span className="mt-1 text-sm font-normal normal-case text-racing">{errors.jumlah}</span>}
      </label>

      <button
        type="button"
        onClick={() => onRemove(item.key)}
        disabled={!canRemove}
        className="mt-5 border-2 border-racing px-3 py-2 font-display text-lg tracking-wide text-racing hover:bg-racing hover:text-cream disabled:cursor-not-allowed disabled:opacity-40"
      >
        Hapus
      </button>
    </div>
  )
}