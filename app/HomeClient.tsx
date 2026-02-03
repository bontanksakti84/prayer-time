"use client"

import { useEffect, useRef, useState } from "react"

type PrayerKey = "subuh" | "dzuhur" | "ashar" | "maghrib" | "isya"

type PrayerTimes = Record<PrayerKey, string>

export default function HomeClient() {
  const [now, setNow] = useState(new Date())
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null)
  const [activePrayer, setActivePrayer] = useState<PrayerKey | null>(null)

  const adzanRef = useRef<HTMLAudioElement | null>(null)

  /* =====================
     CLOCK
  ===================== */
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  /* =====================
     LOCATION → API
  ===================== */
  useEffect(() => {
    if (!navigator.geolocation) {
      fetchPrayerTimes(-6.2088, 106.8456) // Jakarta fallback
      return
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        fetchPrayerTimes(pos.coords.latitude, pos.coords.longitude)
      },
      () => {
        fetchPrayerTimes(-6.2088, 106.8456)
      }
    )
  }, [])

  const fetchPrayerTimes = async (lat: number, lng: number) => {
    const res = await fetch(
      `https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lng}&method=2`
    )
    const json = await res.json()
    const t = json.data.timings

    setPrayerTimes({
      subuh: t.Fajr.slice(0, 5),
      dzuhur: t.Dhuhr.slice(0, 5),
      ashar: t.Asr.slice(0, 5),
      maghrib: t.Maghrib.slice(0, 5),
      isya: t.Isha.slice(0, 5),
    })
  }

  /* =====================
     CHECK WAKTU SHALAT
  ===================== */
  useEffect(() => {
    if (!prayerTimes) return

    const current = now.toTimeString().slice(0, 5)

    ;(Object.keys(prayerTimes) as PrayerKey[]).forEach((key) => {
      if (prayerTimes[key] === current && activePrayer !== key) {
        setActivePrayer(key)
        playAdzan()
      }
    })
  }, [now, prayerTimes])

  /* =====================
     ADZAN CONTROL
  ===================== */
  const playAdzan = () => {
    if (!adzanRef.current) {
      adzanRef.current = new Audio("/adzan.mp3")
      adzanRef.current.onended = () => {
        setActivePrayer(null) // ⬅️ BALIK KE UI AWAL
      }
    }
    adzanRef.current.play()
  }

  /* =====================
     UI
  ===================== */
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-900 to-emerald-900 text-white flex items-center justify-center p-6">
      {!activePrayer && (
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-bold mb-2 text-center">
            Jadwal Shalat Hari Ini
          </h1>

          <p className="text-center mb-6 text-lg">
            {now.toLocaleTimeString()}
          </p>

          {prayerTimes && (
            <div className="bg-white/10 rounded-xl p-4">
              {(Object.keys(prayerTimes) as PrayerKey[]).map((key) => (
                <div
                  key={key}
                  className="flex justify-between py-2 border-b border-white/10 last:border-0"
                >
                  <span className="capitalize">{key}</span>
                  <span>{prayerTimes[key]}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activePrayer && (
        <div className="text-center animate-pulse">
          <div className="text-6xl mb-4">🕌</div>
          <h2 className="text-4xl font-bold mb-2">
            Waktu {activePrayer}
          </h2>
          <p className="text-xl opacity-80">
            Mari tunaikan shalat
          </p>
        </div>
      )}
    </main>
  )
}
