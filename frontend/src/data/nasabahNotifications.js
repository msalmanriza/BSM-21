import { CalendarDays, Megaphone, Wallet } from 'lucide-react'

export const nasabahNotifications = [
  {
    id: 'jadwal-setor',
    title: 'Jadwal Setor Sampah',
    message: 'Penimbangan sampah dilakukan setiap hari Sabtu pukul 08.00 - 12.00 WIB.',
    date: 'Hari ini',
    icon: CalendarDays,
    read: false,
  },
  {
    id: 'pencairan-saldo',
    title: 'Informasi Pencairan Saldo',
    message: 'Pencairan saldo tahunan akan diinformasikan oleh admin Bank Sampah Manyar 21.',
    date: 'Hari ini',
    icon: Wallet,
    read: false,
  },
  {
    id: 'pengumuman',
    title: 'Pengumuman Bank Sampah',
    message: 'Pantau informasi terbaru dari pengurus BSM 21 melalui halaman notifikasi.',
    date: 'Kemarin',
    icon: Megaphone,
    read: true,
  },
]
