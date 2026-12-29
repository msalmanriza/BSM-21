import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  History,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Tags,
  UserCircle,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { nasabahNotifications } from '../data/nasabahNotifications'

const menus = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Riwayat Transaksi', path: '/dashboard/riwayat', icon: History },
  { label: 'Jenis Sampah', path: '/dashboard/jenis-sampah', icon: Tags },
  { label: 'Profile Saya', path: '/dashboard/profile', icon: UserCircle },
  { label: 'Chat Tanya Admin', path: '/dashboard/chat', icon: MessageCircle },
]

function DashboardLayout({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/')
  }
    
  const [showNotification, setShowNotification] = useState(false)
  const unreadCount = nasabahNotifications.filter((item) => !item.read).length

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-slate-900 antialiased">
      <aside className="fixed left-0 top-0 hidden h-screen w-60 border-r border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] md:flex md:flex-col">
        <div className="mb-8 flex items-center justify-center rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-3 shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
          <img
            src="/images/logo/logo-bsm21.png"
            alt="Logo Bank Sampah"
            className="h-16 w-auto object-contain"
          />
        </div>

        <nav className="flex-1 space-y-1">
          {menus.map((menu) => {
            const Icon = menu.icon
            const active = location.pathname === menu.path

            return (
              <Link
                key={menu.path}
                to={menu.path}
                className={`group relative flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm transition-colors ${
                  active
                    ? 'bg-[#F0FDF4] font-semibold text-slate-900'
                    : 'font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span
                  className={`absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-[#1B5E20] ${
                    active ? '' : 'hidden'
                  }`}
                />
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    active
                      ? 'text-[#1B5E20]'
                      : 'text-slate-400 group-hover:text-slate-700'
                  }`}
                />
                <span>{menu.label}</span>
              </Link>
            )
          })}
        </nav>

        <button
          onClick={handleLogout}
          className="mt-auto flex w-full items-center gap-3 rounded-xl border-t border-slate-100 px-3.5 py-3 text-sm font-medium text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-700"
        >
          <LogOut className="h-[18px] w-[18px]" />
          <span>Logout</span>
        </button>
      </aside>

      <main className="min-h-screen md:ml-60">
        <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white px-4 py-4 sm:px-6 lg:px-7">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 className="truncate text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                Dashboard Nasabah
              </h2>
              <p className="mt-1 truncate text-xs text-slate-500 sm:text-sm">
                Selamat datang di Bank Sampah Manyar 21
              </p>
            </div>

            <div className="relative shrink-0">
            <button
                onClick={() => setShowNotification(!showNotification)}
                aria-label="Notifikasi"
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-[0_2px_12px_rgba(15,23,42,0.04)] transition hover:bg-slate-50"
            >
                <Bell className="h-[18px] w-[18px]" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                    {unreadCount}
                  </span>
                )}
            </button>

            {showNotification && (
                <div className="absolute right-0 mt-3 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
                <div className="border-b border-slate-100 bg-slate-50 px-5 py-4">
                    <h3 className="font-bold text-slate-900">Notifikasi</h3>
                    <p className="mt-1 text-xs text-slate-500">
                    Informasi terbaru dari Bank Sampah Manyar 21
                    </p>
                </div>

                <div className="max-h-80 space-y-3 overflow-y-auto p-4">
                    {nasabahNotifications.map((item) => {
                      const Icon = item.icon

                      return (
                        <div
                          key={item.id}
                          className={`rounded-2xl border p-4 ${
                            item.read
                              ? 'border-[#E2E8F0] bg-slate-50'
                              : 'border-[#BBF7D0] bg-[#F0FDF4]'
                          }`}
                        >
                          <div className="flex gap-3">
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                                item.read
                                  ? 'bg-white text-[#166534] ring-1 ring-[#E2E8F0]'
                                  : 'bg-[#DCFCE7] text-[#14532D]'
                              }`}
                            >
                              <Icon className="h-[18px] w-[18px]" />
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-sm font-bold text-slate-900">
                                  {item.title}
                                </p>
                                <span
                                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                    item.read
                                      ? 'border border-[#E2E8F0] bg-white text-slate-500'
                                      : 'bg-[#DCFCE7] text-[#14532D]'
                                  }`}
                                >
                                  {item.read ? 'Dibaca' : 'Belum dibaca'}
                                </span>
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                                {item.message}
                              </p>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                </div>

                <div className="border-t border-slate-100 p-3 text-center">
                    <Link
                      to="/dashboard/notifikasi"
                      className="text-sm font-semibold text-[#14532D] transition hover:text-[#166534]"
                    >
                      Lihat Semua Notifikasi
                    </Link>
                </div>
                </div>
            )}
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-7">{children}</div>
      </main>
    </div>
  )
}

export default DashboardLayout
