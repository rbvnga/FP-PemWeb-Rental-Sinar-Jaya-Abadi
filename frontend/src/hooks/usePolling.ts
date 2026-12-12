import { useEffect, useRef } from 'react'

// Menjalankan `callback` sekali saat dipasang, lalu tiap `intervalMs`.
// Interval WAJIB dibersihkan saat komponen dilepas (pindah halaman),
// kalau tidak interval lama terus jalan dan menumpuk setiap kali halaman dibuka lagi.
export function usePolling(
  callback: () => void | Promise<void>,
  intervalMs: number,
  enabled = true,
): void {
  const savedCallback = useRef(callback)

  // Selalu simpan versi callback terbaru tanpa harus membuat ulang interval
  useEffect(() => {
    savedCallback.current = callback
  }, [callback])

  useEffect(() => {
    if (!enabled) return

    void savedCallback.current()
    const id = setInterval(() => {
      void savedCallback.current()
    }, intervalMs)

    return () => clearInterval(id)
  }, [intervalMs, enabled])
}