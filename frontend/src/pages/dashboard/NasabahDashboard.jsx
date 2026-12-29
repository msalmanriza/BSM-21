import {
  Box,
  Cylinder,
  Layers,
  Milk,
  Package,
  Recycle,
  Sparkles,
  Wallet,
  Wine,
} from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import '../../styles/admin-ui.css'

const recentTransactions = [
  { date: '12 Januari 2026', waste: 'Botol Plastik', weight: '5 Kg', total: 'Rp 15.000' },
  { date: '20 Februari 2026', waste: 'Kardus', weight: '8 Kg', total: 'Rp 20.000' },
  { date: '15 Maret 2026', waste: 'Kertas', weight: '6 Kg', total: 'Rp 9.000' },
]

const monthlyWasteData = [
  { month: 'Jan', total: 35 },
  { month: 'Feb', total: 48 },
  { month: 'Mar', total: 42 },
  { month: 'Apr', total: 55 },
  { month: 'Mei', total: 60 },
  { month: 'Jun', total: 72 },
  { month: 'Jul', total: 68 },
  { month: 'Agu', total: 80 },
  { month: 'Sep', total: 76 },
  { month: 'Okt', total: 88 },
  { month: 'Nov', total: 90 },
  { month: 'Des', total: 105 },
]

const wasteCategoryData = [
  { name: 'Plastik', value: 45 },
  { name: 'Kardus', value: 25 },
  { name: 'Kertas', value: 20 },
  { name: 'Kaleng', value: 10 },
]

function getWasteIcon(name = '') {
  const normalized = String(name).toLowerCase()

  if (normalized.includes('kardus') || normalized.includes('karton') || normalized.includes('box')) {
    return Box
  }
  if (normalized.includes('plastik') || normalized.includes('botol') || normalized.includes('milk')) {
    return Milk
  }
  if (normalized.includes('beling') || normalized.includes('kaca') || normalized.includes('wine')) {
    return Wine
  }
  if (normalized.includes('kaleng') || normalized.includes('can') || normalized.includes('cylinder')) {
    return Cylinder
  }
  if (
    normalized.includes('alumunium') ||
    normalized.includes('aluminium') ||
    normalized.includes('logam') ||
    normalized.includes('sparkles')
  ) {
    return Sparkles
  }
  if (normalized.includes('impact') || normalized.includes('lainnya') || normalized.includes('campur')) {
    return Layers
  }

  return Package
}

function CapsuleBarChart({ items, maxWeight, compact = false }) {
  return (
    <div
      className={`grid h-[240px] items-end px-1 pt-8 sm:px-4 ${
        compact ? 'gap-2 sm:gap-3' : 'gap-3 sm:gap-6'
      }`}
      style={{
        gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`,
      }}
    >
      {items.map((item) => {
        const weight = Number(item.weight) || 0
        const isPositive = weight > 0
        const isHighest = isPositive && weight === maxWeight
        const heightPercent = isPositive && maxWeight > 0
          ? Math.max((weight / maxWeight) * 86, 18)
          : 32

        return (
          <div
            key={item.key}
            title={`${item.label}: ${weight} Kg`}
            className="group flex h-full min-w-0 flex-col items-center justify-end"
          >
            {isPositive ? (
              <span
                className={`mb-2 whitespace-nowrap rounded-full px-2 py-0.5 font-bold ${
                  compact ? 'text-[10px] sm:text-[11px]' : 'text-[11px]'
                } ${
                  isHighest
                    ? 'bg-[#14532D] text-white shadow-sm'
                    : 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                }`}
              >
                {weight} Kg
              </span>
            ) : (
              <span
                className={`mb-2 whitespace-nowrap font-semibold text-slate-400 ${
                  compact ? 'text-[10px] sm:text-[11px]' : 'text-[11px]'
                }`}
              >
                {weight} Kg
              </span>
            )}

            <div
              className={`rounded-full transition-transform duration-200 group-hover:scale-[1.03] ${
                compact ? 'w-6 sm:w-8' : 'w-10 sm:w-14'
              } ${
                isHighest
                  ? 'bg-[#14532D] shadow-md'
                  : isPositive
                    ? 'bg-emerald-600 shadow-sm'
                    : 'admin-striped-bar border border-slate-200/80'
              }`}
              style={{ height: `${heightPercent}%` }}
            />

            <span
              className={`mt-3 max-w-full truncate text-xs ${
                isHighest
                  ? 'font-bold text-slate-900'
                  : isPositive
                    ? 'font-bold text-slate-700'
                    : 'font-semibold text-slate-500'
              }`}
            >
              {item.label}
            </span>
          </div>
        )
      })}
    </div>
  )
}

function NasabahDashboard() {
  const monthlyChartItems = monthlyWasteData.map((item) => ({
    key: item.month,
    label: item.month,
    weight: Number(item.total) || 0,
  }))
  const maxMonthlyWeight = monthlyChartItems.reduce(
    (max, item) => (item.weight > max ? item.weight : max),
    0,
  )

  const wasteSummaryItems = wasteCategoryData.map((item) => ({
    name: item.name,
    weight: Number(item.value) || 0,
  }))
  const totalWeight = wasteSummaryItems.reduce((sum, item) => sum + item.weight, 0)
  const maxWasteWeight = wasteSummaryItems.reduce(
    (max, item) => (item.weight > max ? item.weight : max),
    0,
  )

  return (
    <DashboardLayout>
      <div className="mb-6 rounded-3xl bg-linear-to-br from-[#14532D] via-[#1B5E20] to-[#22762B] p-6 text-white shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.03)]">
        <p className="text-sm font-medium text-[#DCFCE7]">Selamat Datang,</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight">Salman Pahlevi</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#DCFCE7]">
          Pantau saldo tabungan sampah, riwayat transaksi, dan informasi
          pencairan tahunan Bank Sampah Manyar 21.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl bg-linear-to-br from-[#14532D] via-[#1B5E20] to-[#22762B] p-6 text-white shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#DCFCE7]">Total Saldo</p>
              <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-white">Rp 125.000</h3>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/95 text-[#14532D] shadow-sm">
              <Wallet className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.03)] transition hover:border-[#BBF7D0]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Transaksi</p>
              <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-[#14532D]">24</h3>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#BBF7D0] bg-[#DCFCE7] text-[#14532D]">
              <Recycle className="h-6 w-6" />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.03)]">
        <div className="mb-6">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Statistik Bank Sampah</h2>
          <p className="mt-1 text-sm text-slate-500">
            Catatan aktivitas menabung sampah kamu selama 12 bulan terakhir.
            Semangat terus menimbang sampahnya, Salman 😊
          </p>
        </div>

        <div className="grid gap-6 xl:grid-cols-3">
          <div className="flex flex-col justify-between rounded-[22px] border border-slate-200/80 bg-[#F6F7F9] p-5 sm:p-6 xl:col-span-2">
            <div className="mb-6 flex flex-col gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Perkembangan Setoran Sampah
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Total setoran sampah kamu dari bulan ke bulan (Kg).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#14532D]" />
                  Tertinggi
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
                  Ada Setoran
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="admin-striped-bar h-2.5 w-2.5 rounded-full border border-slate-300" />
                  0 Kg
                </span>
              </div>
            </div>

            {monthlyChartItems.length === 0 ? (
              <div className="flex h-[240px] items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/60 px-4 text-center text-sm text-slate-500">
                Belum ada data setoran sampah (0 Kg).
              </div>
            ) : (
              <div className="admin-scrollbar overflow-x-auto pb-1">
                <div className="min-w-[680px] sm:min-w-0">
                  <CapsuleBarChart
                    items={monthlyChartItems}
                    maxWeight={maxMonthlyWeight}
                    compact
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col rounded-[22px] border border-slate-200/80 bg-[#F6F7F9] p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Ringkasan Berat
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Akumulasi per jenis sampah (Kg)
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-[#DCFCE7] px-2.5 py-1 text-xs font-bold text-[#14532D]">
                {totalWeight} Kg
              </span>
            </div>

            {wasteSummaryItems.length === 0 ? (
              <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/60 px-4 py-8 text-center text-sm text-slate-500">
                Belum ada ringkasan berat sampah.
              </div>
            ) : (
              <div className="flex-1 space-y-2.5">
                {wasteSummaryItems.map((item) => {
                  const weight = Number(item.weight) || 0
                  const isPositive = weight > 0
                  const isHighest = isPositive && weight === maxWasteWeight
                  const WasteIcon = getWasteIcon(item.name)

                  return (
                    <div
                      key={item.name}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-white p-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                            isHighest
                              ? 'bg-[#DCFCE7] text-[#14532D]'
                              : isPositive
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          <WasteIcon size={16} />
                        </div>
                        <span
                          className={`truncate text-sm ${
                            isPositive
                              ? 'font-semibold text-slate-800'
                              : 'font-medium text-slate-600'
                          }`}
                        >
                          {item.name}
                        </span>
                      </div>

                      <span
                        className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs ${
                          isHighest
                            ? 'bg-[#14532D] font-bold text-white'
                            : isPositive
                              ? 'bg-[#DCFCE7] font-bold text-[#14532D]'
                              : 'bg-slate-100 font-semibold text-slate-500'
                        }`}
                      >
                        {weight} Kg
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.03)]">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Transaksi Terbaru</h2>
          <a
            href="/dashboard/riwayat"
            className="text-sm font-semibold text-[#14532D] transition hover:text-[#166534]"
          >
            Lihat Semua
          </a>
        </div>

        <div className="space-y-4">
          {recentTransactions.map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 transition hover:border-[#BBF7D0] hover:bg-[#F0FDF4]"
            >
              <div>
                <p className="font-semibold text-slate-900">{item.waste}</p>
                <p className="mt-1 text-sm text-slate-500">
                  {item.date} • {item.weight}
                </p>
              </div>

              <p className="font-bold text-[#14532D]">{item.total}</p>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}

export default NasabahDashboard
