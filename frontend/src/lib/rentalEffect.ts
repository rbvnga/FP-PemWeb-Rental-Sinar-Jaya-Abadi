import type { JenisKendaraan } from '../types'


export const EFEK_SEWA_EVENT = 'rental:sewa-berhasil'
export const DURASI_MELAJU_MS = 3200

export interface EfekSewaDetail {
  jenis: JenisKendaraan
}

let ctx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
  }
  return ctx
}

/** Panggil saat tombol diklik agar browser mengizinkan suara setelah request selesai. */
export function siapkanSuara(): void {
  const audio = getCtx()
  if (audio && audio.state === 'suspended') void audio.resume()
}

function nada(
  audio: AudioContext,
  tipe: OscillatorType,
  frekuensi: number,
  mulai: number,
  durasi: number,
  volume: number,
) {
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.type = tipe
  osc.frequency.value = frekuensi
  gain.gain.setValueAtTime(0.0001, mulai)
  gain.gain.exponentialRampToValueAtTime(volume, mulai + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, mulai + durasi)
  osc.connect(gain).connect(audio.destination)
  osc.start(mulai)
  osc.stop(mulai + durasi + 0.05)
}

function mesin(audio: AudioContext, jenis: JenisKendaraan, mulai: number, durasi: number) {
  const osc = audio.createOscillator()
  const getar = audio.createOscillator()
  const getarGain = audio.createGain()
  const filter = audio.createBiquadFilter()
  const gain = audio.createGain()

  const motor = jenis === 'MOTOR'
  const awal = motor ? 110 : 70
  const akhir = motor ? 420 : 210

  osc.type = 'sawtooth'
  osc.frequency.setValueAtTime(awal, mulai)
  osc.frequency.exponentialRampToValueAtTime(akhir, mulai + durasi * 0.7)
  osc.frequency.exponentialRampToValueAtTime(awal * 1.3, mulai + durasi)

  getar.frequency.value = motor ? 28 : 18
  getarGain.gain.value = motor ? 14 : 6
  getar.connect(getarGain).connect(osc.frequency)

  filter.type = 'lowpass'
  filter.frequency.value = motor ? 1400 : 900

  gain.gain.setValueAtTime(0.0001, mulai)
  gain.gain.exponentialRampToValueAtTime(0.16, mulai + durasi * 0.35)
  gain.gain.exponentialRampToValueAtTime(0.0001, mulai + durasi)

  osc.connect(filter).connect(gain).connect(audio.destination)
  osc.start(mulai)
  getar.start(mulai)
  osc.stop(mulai + durasi + 0.05)
  getar.stop(mulai + durasi + 0.05)
}

function mainkanSuara(jenis: JenisKendaraan) {
  const audio = getCtx()
  if (!audio) return
  if (audio.state === 'suspended') void audio.resume()

  const t = audio.currentTime + 0.02
  const durasi = DURASI_MELAJU_MS / 1000

  // "Ting-ting" tanda berhasil
  nada(audio, 'sine', 880, t, 0.35, 0.25)
  nada(audio, 'sine', 1318.5, t + 0.12, 0.5, 0.25)

  // Mesin yang menderu sepanjang kendaraan melintas
  mesin(audio, jenis, t + 0.3, durasi - 0.3)

  // Klakson dua kali (khusus mobil)
  if (jenis === 'MOBIL') {
    for (const jeda of [0.9, 1.25]) {
      nada(audio, 'square', 420, t + jeda, 0.2, 0.06)
      nada(audio, 'square', 530, t + jeda, 0.2, 0.06)
    }
  }
}

export function jalankanEfekSewa(jenis: JenisKendaraan): void {
  mainkanSuara(jenis)
  window.dispatchEvent(new CustomEvent<EfekSewaDetail>(EFEK_SEWA_EVENT, { detail: { jenis } }))
}