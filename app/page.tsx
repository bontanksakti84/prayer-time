import type { Metadata } from "next"
import HomeClient from "./HomeClient"

export const metadata: Metadata = {
  title: "Jadwal Shalat Hari Ini",
  description:
    "Jadwal shalat hari ini lengkap dengan adzan otomatis dan pengingat waktu shalat real-time.",
  openGraph: {
    title: "Jadwal Shalat Hari Ini",
    description:
      "Cek jadwal shalat hari ini dengan adzan otomatis.",
    images: [
      {
        url: "/og-jadwal-shalat.jpg",
        width: 1200,
        height: 630,
        alt: "Jadwal Shalat Hari Ini",
      },
    ],
  },
}

export default function Page() {
  return <HomeClient />
}
