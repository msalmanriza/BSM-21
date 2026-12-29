import DashboardLayout from '../../layouts/DashboardLayout'
import { nasabahNotifications } from '../../data/nasabahNotifications'

function Notifikasi() {
  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Semua Notifikasi
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Pengingat dan informasi terbaru dari Bank Sampah Manyar 21.
        </p>
      </div>

      <div className="space-y-4">
        {nasabahNotifications.map((item) => {
          const Icon = item.icon

          return (
            <div
              key={item.id}
              className={`rounded-3xl border p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.03)] transition hover:border-[#BBF7D0] hover:shadow-md ${
                item.read
                  ? 'border-[#E2E8F0] bg-white'
                  : 'border-[#BBF7D0] bg-[#F0FDF4]/50'
              }`}
            >
              <div className="flex gap-4">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border ${
                    item.read
                      ? 'border-[#E2E8F0] bg-white text-[#166534]'
                      : 'border-[#BBF7D0] bg-[#DCFCE7] text-[#14532D]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>

                <div className="flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h2 className="font-bold text-slate-900">
                      {item.title}
                    </h2>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        item.read
                          ? 'border border-[#E2E8F0] bg-white text-slate-500'
                          : 'bg-[#DCFCE7] text-[#14532D]'
                      }`}
                    >
                      {item.read ? 'Dibaca' : 'Belum dibaca'}
                    </span>
                  </div>

                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.message}
                  </p>

                  <p className="mt-3 text-xs font-medium text-[#166534]">
                    {item.date}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </DashboardLayout>
  )
}

export default Notifikasi
