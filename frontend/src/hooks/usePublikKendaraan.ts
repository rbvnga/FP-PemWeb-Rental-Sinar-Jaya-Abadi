import { useEffect, useState } from 'react'
import { api, ApiError } from '../lib/api'
import type { ListResponse } from '../types'
import type { PublikKendaraan } from '../types/publik'

export function usePublikKendaraan() {
  const [data, setData] = useState<PublikKendaraan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError('')

      try {
        const res = await api.get<ListResponse<PublikKendaraan>>(
          '/publik/kendaraan?limit=100'
        )

        if (!cancelled) setData(res.data)
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError
              ? err.message
              : 'Gagal memuat katalog kendaraan.'
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  return {
    data,
    loading,
    error,
    muatUlang: () => setReloadKey((k) => k + 1),
  }
}