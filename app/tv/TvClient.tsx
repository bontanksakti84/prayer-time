"use client"

import { useEffect, useRef, useState } from "react"

type PrayerKey = "subuh" | "dzuhur" | "ashar" | "maghrib" | "isya"
type PrayerTimes = Record<PrayerKey, string>

export default function TvClient() {
  const [now, setNow] = useState(new Date())
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null)
  const [activePrayer, setActivePrayer] = useState<PrayerKey | null>(null)

  const adzanRef = useRef<HTMLAudioElement | null>(null)

  /* ===== Clock ===== */
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  /* ===== Fullscreen auto ===== */
  useEffect(() => {
    document.documentElement.requestFullscreen?.().catch(() => {})
  }, [])

  /* ===== Location ===== */
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => fetchTimes(pos.coords.latitude, pos.coords.longitude),
      () => fetchTimes(-6.2088, 106.8456)
    )
  }, [])

  const fetchTimes = async (lat: number, lng: number) => {
    const res = await fetch(
      `https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lng}&method=2`
    )
    const t = (await res.json()).data.timings

    setPrayerTimes({
      subuh: t.Fajr.slice(0, 5),
      dzuhur: t.Dhuhr.slice(0, 5),
      ashar: t.Asr.slice(0, 5),
      maghrib: t.Maghrib.slice(0, 5),
      isya: t.Isha.slice(0, 5),
    })
  }

  /* ===== Detect prayer ===== */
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

  const playAdzan = () => {
    if (!adzanRef.current) {
      adzanRef.current = new Audio("/adzan.mp3")
      adzanRef.current.onended = () => setActivePrayer(null)
    }
    adzanRef.current.play()
  }

  /* ===== UI ===== */
  return (
    <main className="w-screen h-screen bg-black text-white flex items-center justify-center">
      {!activePrayer && (
        <div className="grid grid-cols-2 gap-12 w-full px-24">
          <div>
            <h1 className="text-6xl font-bold mb-4">JADWAL SHALAT</h1>
            <p className="text-5xl font-mono">
              {now.toLocaleTimeString("id-ID")}
            </p>
          </div>

          {prayerTimes && (
            <div className="text-4xl space-y-4">
              {(Object.keys(prayerTimes) as PrayerKey[]).map((k) => (
                <div key={k} className="flex justify-between">
                  <span className="capitalize">{k}</span>
                  <span>{prayerTimes[k]}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activePrayer && (
        <div className="text-center animate-pulse">
          <div className="text-[10rem] mb-6">🕌</div>
          <h1 className="text-7xl font-bold">
            WAKTU {activePrayer.toUpperCase()}
          </h1>
          <p className="text-4xl mt-4">Mari Tunaikan Shalat</p>
        </div>
      )}
    </main>
  )
}
