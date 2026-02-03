import type { Metadata } from "next"
import TvClient from "./TvClient"

export const metadata: Metadata = {
  title: "Jadwal Shalat TV Masjid",
  description:
    "Mode TV Masjid untuk menampilkan jadwal shalat otomatis dan adzan real-time.",
  robots: {
    index: false, // tidak perlu diindex Google
    follow: false,
  },
}

export default function Page() {
  return <TvClient />
}
