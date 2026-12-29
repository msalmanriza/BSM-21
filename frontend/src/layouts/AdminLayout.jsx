import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  PackagePlus,
  Receipt,
  Recycle,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import axios from "axios"
import { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import "../styles/admin-ui.css";

const adminMenus = [
  { label: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { label: "Nasabah", path: "/admin/nasabah", icon: Users },
  { label: "Jenis Sampah", path: "/admin/jenis-sampah", icon: Recycle },
  { label: "Transaksi", path: "/admin/transaksi", icon: Receipt },
  { label: "Setor Sampah", path: "/admin/setor-sampah", icon: PackagePlus },
  { label: "Dokumen CMS", path: "/admin/dokumen", icon: FileText },
];

function AdminLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [showNotification, setShowNotification] = useState(false);
  const [notification, setNotification] = useState({
    total: 0,
    notifications: [],
  });

  const fetchNotification = async () => {
    try {

      const response = await axios.get(
        "http://127.0.0.1:8000/notification"
      );

      setNotification({
        total: response.data.total,
        notifications: response.data.notifications,
      });

    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchNotification();
  }, []);

  return (
    <div className="admin-ui min-h-screen bg-[#F4F5F7] text-slate-900 antialiased">

      {/* Backdrop Mobile Sidebar */}
      <div
        className={`fixed inset-0 z-30 bg-slate-900/30 backdrop-blur-[1px] transition-opacity duration-200 lg:hidden ${
          sidebarOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      {/* Container Utama */}
      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-4 p-0 sm:p-3 lg:p-4">

        {/* Sidebar */}
        <aside
          className={`fixed left-0 top-0 z-40 flex h-screen w-64 shrink-0 flex-col justify-between border-r border-slate-200/80 bg-white transition-transform duration-200 lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)] lg:translate-x-0 lg:rounded-[24px] lg:border ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          } admin-soft-shadow`}
        >

          <div className="p-5">

            {/* Brand Logo */}
            <div className="mb-8 flex items-center gap-2">
              <div className="flex min-w-0 flex-1 items-center justify-center rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-3 shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
                <img
                  src="/images/logo/logo-bsm21.png"
                  alt="Logo Bank Sampah Manyar 21"
                  className="h-16 w-auto max-w-full shrink-0 object-contain"
                />
              </div>

              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="shrink-0 rounded-xl p-1.5 text-slate-500 transition hover:bg-slate-100 lg:hidden"
                aria-label="Tutup menu"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Menu */}
            <div>
              <p className="mb-2.5 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Menu
              </p>

              <nav className="space-y-1">
                {adminMenus.map((menu) => {
                  const Icon = menu.icon;
                  const active = location.pathname === menu.path;

                  return (
                    <Link
                      key={menu.path}
                      to={menu.path}
                      onClick={() => setSidebarOpen(false)}
                      className={`group relative flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors ${
                        active
                          ? "bg-[#F0FDF4]/70 font-semibold text-slate-900"
                          : "font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-[#1B5E20] ${
                          active ? "" : "hidden"
                        }`}
                      />
                      <Icon
                        aria-hidden="true"
                        strokeWidth={1.75}
                        className={`h-4 w-4 shrink-0 ${
                          active
                            ? "text-[#1B5E20]"
                            : "text-slate-400 group-hover:text-slate-700"
                        }`}
                      />
                      <span>{menu.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Lainnya / Logout */}
          <div className="border-t border-slate-100 p-5 pt-3">
            <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Lainnya
            </p>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-700"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>

        </aside>

        {/* Main */}
        <main className="flex min-w-0 flex-1 flex-col gap-4 p-3 sm:p-0">

          {/* Header */}
          <header className="admin-soft-shadow flex items-center justify-between gap-3 rounded-[20px] border border-slate-200/80 bg-white px-4 py-3 sm:px-6">

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 lg:hidden"
                aria-label="Buka menu"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Action */}
            <div className="relative flex shrink-0 items-center gap-2 sm:gap-3">

              {/* Notification */}
              <button
                type="button"
                onClick={() => setShowNotification(!showNotification)}
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
                aria-label="Notifikasi"
              >
                <Bell className="h-[18px] w-[18px]" aria-hidden="true" />

                {notification.total > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                    {notification.total}
                  </span>
                )}
              </button>

              {showNotification && (

                <div className="admin-scrollbar absolute right-0 top-12 z-50 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:w-96">

                  <div className="border-b bg-slate-50 px-5 py-4">
                    <h3 className="text-lg font-bold text-slate-800">
                      Notifikasi
                    </h3>
                  </div>

                  <div className="max-h-80 overflow-y-auto">

                    {notification.notifications.length === 0 ? (

                      <div className="p-6 text-center text-slate-500">
                        Tidak ada notifikasi.
                      </div>

                    ) : (

                      notification.notifications.map((item) => (

                        <div
                          key={item.id}
                          className="border-b px-5 py-4 transition last:border-b-0 hover:bg-slate-50"
                        >

                          <h4 className="font-semibold text-slate-800">
                            {item.title}
                          </h4>

                          <p className="mt-1 text-sm text-slate-500">
                            {item.message}
                          </p>

                        </div>

                      ))

                    )}

                  </div>

                </div>

              )}

              {/* User */}
              <div className="flex items-center gap-2.5 border-l border-slate-200 pl-2 sm:pl-3">
                <button
                  type="button"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#14532D] text-white shadow-sm transition duration-200 hover:bg-[#1B5E20]"
                  aria-label="Profil Admin"
                >
                  <UserCircle className="h-6 w-6" aria-hidden="true" />
                </button>
                <div className="hidden leading-tight sm:block">
                  <p className="text-sm font-bold text-slate-900">Admin BSM 21</p>
                  <p className="text-xs text-slate-500">Pengelola Bank Sampah</p>
                </div>
              </div>

            </div>

          </header>

          {/* Content */}
          <div>

            {children}

          </div>

        </main>

      </div>

    </div>
  );
}

export default AdminLayout;
