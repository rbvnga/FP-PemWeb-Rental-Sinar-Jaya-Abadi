import { useEffect, useState } from 'react'

// Mengembalikan nilai yang baru ikut berubah setelah pengguna berhenti mengetik selama `delay` ms.
// Setiap ketikan baru membatalkan timer sebelumnya, jadi request hanya dikirim sekali di akhir.
export function useDebounce<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState<T>(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}