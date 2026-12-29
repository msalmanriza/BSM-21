import { useEffect, useState } from 'react'
import axios from 'axios'

import {
  Box,
  ChevronDown,
  Clock,
  Cylinder,
  FileDown,
  FileSpreadsheet,
  Layers,
  Medal,
  Milk,
  Package,
  Receipt,
  Scale,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Users,
  Wallet,
  Wine,
} from "lucide-react";

import AdminLayout from '../../layouts/AdminLayout'
import '../../styles/admin-ui.css'

const MONTH_OPTIONS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
]

const MONTH_SHORT_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Ags",
  "Sep",
  "Okt",
  "Nov",
  "Des",
]

const DEFAULT_MONTHLY_TARGET = 200

function getWasteIcon(name = "") {
  const normalized = String(name).toLowerCase()

  if (normalized.includes("kardus") || normalized.includes("karton") || normalized.includes("box")) {
    return Box
  }
  if (normalized.includes("plastik") || normalized.includes("botol") || normalized.includes("milk")) {
    return Milk
  }
  if (normalized.includes("beling") || normalized.includes("kaca") || normalized.includes("wine")) {
    return Wine
  }
  if (normalized.includes("kaleng") || normalized.includes("can") || normalized.includes("cylinder")) {
    return Cylinder
  }
  if (
    normalized.includes("alumunium") ||
    normalized.includes("aluminium") ||
    normalized.includes("logam") ||
    normalized.includes("sparkles")
  ) {
    return Sparkles
  }
  if (normalized.includes("impact") || normalized.includes("lainnya") || normalized.includes("campur")) {
    return Layers
  }

  return Package
}

function CapsuleBarChart({ items, maxWeight, compact = false, highlightKey = null }) {
  return (
    <div
      className={`grid h-[240px] items-end px-1 pt-8 sm:px-4 ${
        compact ? "gap-2 sm:gap-3" : "gap-3 sm:gap-6"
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
        const isHighlighted = highlightKey !== null && item.key === highlightKey

        return (
          <div
            key={item.key}
            title={`${item.label}: ${weight} Kg`}
            className="group flex h-full min-w-0 flex-col items-center justify-end"
          >
            {isPositive ? (
              <span
                className={`mb-2 whitespace-nowrap rounded-full px-2 py-0.5 font-bold ${
                  compact ? "text-[10px] sm:text-[11px]" : "text-[11px]"
                } ${
                  isHighest
                    ? "bg-[#14532D] text-white shadow-sm"
                    : "border border-emerald-200 bg-emerald-50 text-emerald-700"
                }`}
              >
                {weight} Kg
              </span>
            ) : (
              <span
                className={`mb-2 whitespace-nowrap font-semibold text-slate-400 ${
                  compact ? "text-[10px] sm:text-[11px]" : "text-[11px]"
                }`}
              >
                {weight} Kg
              </span>
            )}

            <div
              className={`rounded-full transition-transform duration-200 group-hover:scale-[1.03] ${
                compact ? "w-6 sm:w-8" : "w-10 sm:w-14"
              } ${
                isHighest
                  ? "bg-[#14532D] shadow-md"
                  : isPositive
                    ? "bg-emerald-600 shadow-sm"
                    : "admin-striped-bar border border-slate-200/80"
              } ${isHighlighted ? "ring-2 ring-[#BBF7D0] ring-offset-2" : ""}`}
              style={{ height: `${heightPercent}%` }}
            />

            <span
              className={`mt-3 max-w-full truncate text-xs ${
                isHighest
                  ? "font-bold text-slate-900"
                  : isPositive
                    ? "font-bold text-slate-700"
                    : "font-semibold text-slate-500"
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

function AdminDashboard() {

  const [dashboard, setDashboard] = useState({
    summary: {
      total_users: 0,
      total_transactions: 0,
      total_weight: 0,
      total_balance: 0,
      total_profit: 0,
    },
    waste_chart: [],

    monthly_target: {
      target: 0,
      current: 0,
      percentage: 0,
    },

    ranking_users: [],
     
    recent_transactions: [],
  })

  useEffect(() => {
    fetchDashboard()
  }, [])

  const fetchDashboard = async () => {
    try {

      const response = await axios.get(
        'http://127.0.0.1:8000/dashboard/'
      )

      setDashboard(response.data)

    } catch (error) {
      console.error(error)
    }
  }

  const wasteChart = Array.isArray(dashboard.waste_chart)
    ? dashboard.waste_chart
    : []

  const totalWeight = wasteChart.reduce(
    (sum, item) => sum + (Number(item.weight) || 0),
    0
  )

  const maxWasteWeight = Math.max(
    ...wasteChart.map((item) => Number(item.weight) || 0),
    0
  )

  const typeBarItems = wasteChart.map((item) => ({
    key: item.name,
    label: item.name,
    weight: Number(item.weight) || 0,
  }))

  const monthlySource = Array.isArray(dashboard.monthly_chart)
    ? dashboard.monthly_chart
    : []

  const monthlyChartData = MONTH_SHORT_LABELS.map((shortLabel, index) => {
    const longLabel = MONTH_OPTIONS[index]

    const matched = monthlySource.find((item) => {
      if (!item) return false

      const rawMonth = String(item.month ?? "").trim().toLowerCase()

      return (
        rawMonth === shortLabel.toLowerCase() ||
        rawMonth === longLabel.toLowerCase() ||
        rawMonth === String(index + 1)
      )
    })

    return {
      key: `month-${index + 1}`,
      monthNumber: index + 1,
      label: shortLabel,
      fullLabel: longLabel,
      weight: Number(matched?.weight) || 0,
      matched: Boolean(matched),
    }
  })

  const maxMonthlyWeight = Math.max(
    ...monthlyChartData.map((item) => item.weight),
    0
  )

  const exportExcel = () => {
    window.open(
      "http://127.0.0.1:8000/export/excel",
      "_blank"
    )
  }

  const exportPdf = () => {
    window.open(
      "http://127.0.0.1:8000/export/pdf",
      "_blank"
    )
  }

  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [year, setYear] = useState(new Date().getFullYear())

  const [chartMode, setChartMode] = useState("monthly")
  const [targetMonth, setTargetMonth] = useState(new Date().getMonth() + 1)

  const currentCalendarMonth = new Date().getMonth() + 1
  const selectedMonthData = monthlyChartData.find(
    (item) => item.monthNumber === targetMonth
  )

  const selectedMonthWeight = selectedMonthData?.matched
    ? selectedMonthData.weight
    : targetMonth === currentCalendarMonth
      ? Number(dashboard.monthly_target?.current) || 0
      : 0

  const rawMonthlyTarget = Number(dashboard.monthly_target?.target)
  const monthlyTargetValue =
    Number.isFinite(rawMonthlyTarget) && rawMonthlyTarget > 0
      ? rawMonthlyTarget
      : DEFAULT_MONTHLY_TARGET

  const selectedMonthPercentage = monthlyTargetValue > 0
    ? Number(((selectedMonthWeight / monthlyTargetValue) * 100).toFixed(1))
    : 0

  return (
    <AdminLayout>

      <section className="admin-card-shadow space-y-6 rounded-[24px] border border-slate-200/80 bg-white p-4 sm:p-5 lg:p-7">

        {/* Header Row: Judul + Filter & Export */}
        <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">

          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[28px]">
              Dashboard Admin
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Kelola data dan operasional Bank Sampah Manyar 21
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">

            {/* Bulan */}
            <div className="relative">
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                aria-label="Filter Bulan"
                className="cursor-pointer appearance-none rounded-full border border-slate-200 bg-[#F4F5F7] py-2.5 pl-4 pr-9 text-sm font-medium text-slate-700 transition hover:bg-slate-100 focus:border-[#1B5E20] focus:outline-none focus:ring-2 focus:ring-[#1B5E20]/20"
              >
                <option value={1}>Januari</option>
                <option value={2}>Februari</option>
                <option value={3}>Maret</option>
                <option value={4}>April</option>
                <option value={5}>Mei</option>
                <option value={6}>Juni</option>
                <option value={7}>Juli</option>
                <option value={8}>Agustus</option>
                <option value={9}>September</option>
                <option value={10}>Oktober</option>
                <option value={11}>November</option>
                <option value={12}>Desember</option>
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
            </div>

            {/* Tahun */}
            <div className="relative">
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                aria-label="Filter Tahun"
                className="cursor-pointer appearance-none rounded-full border border-slate-200 bg-[#F4F5F7] py-2.5 pl-4 pr-9 text-sm font-medium text-slate-700 transition hover:bg-slate-100 focus:border-[#1B5E20] focus:outline-none focus:ring-2 focus:ring-[#1B5E20]/20"
              >
                <option value={2024}>2024</option>
                <option value={2025}>2025</option>
                <option value={2026}>2026</option>
                <option value={2027}>2027</option>
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
            </div>

            {/* Button */}
            <button
              type="button"
              onClick={() =>
                window.open(
                  `http://127.0.0.1:8000/export/excel?month=${month}&year=${year}`,
                  "_blank"
                )
              }
              className="inline-flex items-center gap-2 rounded-full bg-[#14532D] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1B5E20] active:scale-[0.98]"
            >
              <FileSpreadsheet size={16} />
              <span>Export Excel</span>
            </button>

            <button
              type="button"
              onClick={() =>
                window.open(
                  `http://127.0.0.1:8000/export/pdf?month=${month}&year=${year}`,
                  "_blank"
                )
              }
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 active:scale-[0.98]"
            >
              <FileDown size={16} className="text-slate-600" />
              <span>Export PDF</span>
            </button>

          </div>

        </div>

        {/* KPI CARD */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">

          {/* Hero: Total Saldo */}
          <div className="admin-hero-gradient admin-card-shadow flex min-h-[156px] flex-col justify-between rounded-[22px] p-5 text-white">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold text-white/90">
                Total Saldo
              </p>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/95 text-[#14532D]">
                <Wallet size={16} />
              </span>
            </div>

            <div className="mt-4">
              <p className="break-words text-2xl font-extrabold leading-none tracking-tight sm:text-[26px]">
                Rp {dashboard.summary.total_balance.toLocaleString("id-ID")}
              </p>

              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium text-[#F0FDF4]">
                <TrendingUp size={12} />
                Keuntungan BSM 21: Rp {dashboard.summary.total_profit.toLocaleString("id-ID")}
              </span>
            </div>
          </div>

          {/* Total Nasabah */}
          <div className="admin-soft-shadow flex min-h-[156px] flex-col justify-between rounded-[22px] border border-slate-200/80 bg-white p-5 transition hover:border-[#BBF7D0]">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold text-slate-700">
                Total Nasabah
              </p>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-700">
                <Users size={16} />
              </span>
            </div>

            <div className="mt-4">
              <p className="text-3xl font-extrabold leading-none tracking-tight text-slate-900">
                {dashboard.summary.total_users}
              </p>
              <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#166534]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#166534]" />
                Nasabah terdaftar
              </p>
            </div>
          </div>

          {/* Total Sampah */}
          <div className="admin-soft-shadow flex min-h-[156px] flex-col justify-between rounded-[22px] border border-slate-200/80 bg-white p-5 transition hover:border-[#BBF7D0]">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold text-slate-700">
                Total Sampah
              </p>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-700">
                <Scale size={16} />
              </span>
            </div>

            <div className="mt-4">
              <p className="break-words text-3xl font-extrabold leading-none tracking-tight text-[#14532D]">
                {dashboard.summary.total_weight} Kg
              </p>
              <p className="mt-3 text-xs text-slate-500">
                Akumulasi seluruh setoran
              </p>
            </div>
          </div>

          {/* Total Transaksi */}
          <div className="admin-soft-shadow flex min-h-[156px] flex-col justify-between rounded-[22px] border border-slate-200/80 bg-white p-5 transition hover:border-[#BBF7D0]">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold text-slate-700">
                Total Transaksi
              </p>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-700">
                <Receipt size={16} />
              </span>
            </div>

            <div className="mt-4">
              <p className="text-3xl font-extrabold leading-none tracking-tight text-slate-900">
                {dashboard.summary.total_transactions}
              </p>
              <p className="mt-3 text-xs text-slate-500">
                Transaksi tercatat
              </p>
            </div>
          </div>

          {/* Profit */}
          <div className="admin-soft-shadow flex min-h-[156px] flex-col justify-between rounded-[22px] border border-slate-200/80 bg-white p-5 transition hover:border-[#BBF7D0] sm:col-span-2 lg:col-span-1">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold text-slate-700">
                Keuntungan BSM 21
              </p>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-700">
                <TrendingUp size={16} />
              </span>
            </div>

            <div className="mt-4">
              <p className="break-words text-2xl font-extrabold leading-none tracking-tight text-[#1B5E20] sm:text-[26px]">
                Rp {dashboard.summary.total_profit.toLocaleString("id-ID")}
              </p>
              <p className="mt-3 text-xs font-medium text-[#166534]">
                Akumulasi keuntungan pengelolaan Bank Sampah
              </p>
            </div>
          </div>

        </div>

        {/* CHART + RINGKASAN */}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">

          {/* STATISTIK BERAT SAMPAH */}
          <div className="flex flex-col justify-between rounded-[22px] border border-slate-200/80 bg-[#F6F7F9] p-5 sm:p-6 lg:col-span-2">

            <div className="mb-6 flex flex-col gap-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Statistik Berat Sampah
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {chartMode === "monthly"
                      ? "Progres total berat sampah per bulan (Jan–Des)"
                      : "Perbandingan berat setoran berdasarkan jenis sampah (Kg)"}
                  </p>
                </div>

                <div className="inline-flex rounded-full border border-slate-200 bg-white p-1">
                  <button
                    type="button"
                    onClick={() => setChartMode("monthly")}
                    aria-pressed={chartMode === "monthly"}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      chartMode === "monthly"
                        ? "bg-[#14532D] text-white shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Bulanan
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartMode("type")}
                    aria-pressed={chartMode === "type"}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      chartMode === "type"
                        ? "bg-[#14532D] text-white shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Per Jenis
                  </button>
                </div>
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

            {chartMode === "monthly" ? (
              <div className="admin-scrollbar overflow-x-auto pb-1">
                <div className="min-w-[680px] sm:min-w-0">
                  <CapsuleBarChart
                    items={monthlyChartData}
                    maxWeight={maxMonthlyWeight}
                    compact
                    highlightKey={`month-${targetMonth}`}
                  />
                </div>
              </div>
            ) : wasteChart.length === 0 ? (
              <div className="flex h-[240px] items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/60 px-4 text-center text-sm text-slate-500">
                Belum ada data statistik berat sampah (0 Kg).
              </div>
            ) : (
              <div className="admin-scrollbar overflow-x-auto pb-1">
                <div className="min-w-[420px]">
                  <CapsuleBarChart
                    items={typeBarItems}
                    maxWeight={maxWasteWeight}
                  />
                </div>
              </div>
            )}

          </div>

          {/* RINGKASAN */}
          <div className="flex flex-col rounded-[22px] border border-slate-200/80 bg-[#F6F7F9] p-5 sm:p-6">

            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Ringkasan Berat
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Akumulasi per jenis sampah
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-[#DCFCE7] px-2.5 py-1 text-xs font-bold text-[#14532D]">
                {totalWeight} Kg
              </span>
            </div>

            {wasteChart.length === 0 ? (
              <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/60 px-4 py-8 text-center text-sm text-slate-500">
                Belum ada ringkasan berat sampah.
              </div>
            ) : (
              <div className="flex-1 space-y-2.5">
                {wasteChart.map((item) => {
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
                              ? "bg-[#DCFCE7] text-[#14532D]"
                              : isPositive
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          <WasteIcon size={16} />
                        </div>
                        <span
                          className={`truncate text-sm ${
                            isPositive
                              ? "font-semibold text-slate-800"
                              : "font-medium text-slate-600"
                          }`}
                        >
                          {item.name}
                        </span>
                      </div>

                      <span
                        className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs ${
                          isHighest
                            ? "bg-[#14532D] font-bold text-white"
                            : isPositive
                              ? "bg-[#DCFCE7] font-bold text-[#14532D]"
                              : "bg-slate-100 font-semibold text-slate-500"
                        }`}
                      >
                        {item.weight} Kg
                      </span>
                    </div>
                  )
                })}
              </div>
            )}

          </div>

        </div>

        {/* TRANSAKSI TERBARU */}

        <div className="admin-soft-shadow rounded-[22px] border border-slate-200/80 bg-white p-5 sm:p-6">

          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#14532D]">
                <Clock size={16} />
              </span>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Transaksi Terbaru
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Setoran terakhir yang tercatat di sistem
                </p>
              </div>
            </div>
          </div>

          <div className="admin-scrollbar overflow-x-auto rounded-2xl border border-slate-200/70">
            <table className="w-full min-w-[720px] text-left text-sm">

              <thead>
                <tr className="border-b bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3 font-semibold">
                    ID
                  </th>
                  <th className="px-4 py-3 font-semibold">
                    Nama Nasabah
                  </th>
                  <th className="px-4 py-3 font-semibold">
                    Jenis Sampah
                  </th>
                  <th className="px-4 py-3 font-semibold">
                    Berat
                  </th>
                  <th className="px-4 py-3 font-semibold">
                    Total
                  </th>
                  <th className="px-4 py-3 font-semibold">
                    Tanggal
                  </th>
                </tr>
              </thead>

              <tbody>
                {!dashboard.recent_transactions || dashboard.recent_transactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                      Belum ada transaksi terbaru.
                    </td>
                  </tr>
                ) : (
                  dashboard.recent_transactions.map((trx) => (
                    <tr
                      key={trx.id}
                      className="border-b transition last:border-b-0 hover:bg-slate-50"
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-500">
                        #{trx.id}
                      </td>

                      <td className="px-4 py-3 font-semibold text-slate-800">
                        {trx.user_name}
                      </td>

                      <td className="px-4 py-3">
                        <span className="inline-flex whitespace-nowrap rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#14532D]">
                          {trx.waste_name}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {trx.weight} Kg
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                        Rp {trx.amount.toLocaleString('id-ID')}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {new Date(trx.date).toLocaleDateString('id-ID')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>

            </table>
          </div>

        </div>

        {/* TARGET BULANAN */}

        <div className="admin-soft-shadow rounded-[22px] border border-slate-200/80 bg-white p-5 sm:p-6">

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#14532D]">
                <Target size={16} />
              </span>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Target Bulanan
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Capaian berat sampah terhadap target bulanan
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <select
                  value={targetMonth}
                  onChange={(e) => setTargetMonth(Number(e.target.value))}
                  aria-label="Pilih bulan target"
                  className="cursor-pointer appearance-none rounded-full border border-slate-200 bg-[#F4F5F7] py-2 pl-4 pr-9 text-sm font-medium text-slate-700 transition hover:bg-slate-100 focus:border-[#1B5E20] focus:outline-none focus:ring-2 focus:ring-[#1B5E20]/20"
                >
                  {MONTH_OPTIONS.map((monthName, index) => (
                    <option key={monthName} value={index + 1}>
                      {monthName}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                />
              </div>

              <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-sm font-bold text-[#14532D]">
                {selectedMonthPercentage}%
              </span>
            </div>
          </div>

          <div
            className="mt-5 h-4 overflow-hidden rounded-full bg-slate-200"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.min(Math.max(selectedMonthPercentage, 0), 100)}
          >
            <div
              className="h-full rounded-full bg-linear-to-r from-[#166534] to-[#22C55E] transition-all duration-500"
              style={{
                width: `${Math.min(Math.max(selectedMonthPercentage, 0), 100)}%`,
              }}
            />
          </div>

          <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm text-slate-600">
            <span className="font-semibold text-slate-800">
              {selectedMonthWeight.toLocaleString("id-ID")} Kg
            </span>

            <span>
              Target {monthlyTargetValue.toLocaleString("id-ID")} Kg · {MONTH_OPTIONS[targetMonth - 1]}
            </span>
          </div>

        </div>

        {/* RANKING NASABAH */}

        <div className="admin-soft-shadow rounded-[22px] border border-slate-200/80 bg-white p-5 sm:p-6">

          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#14532D]">
                <Trophy size={16} />
              </span>
              <div className="min-w-0">
                <h3 className="text-lg font-bold text-slate-900">
                  Ranking Nasabah Terbaik
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Berdasarkan akumulasi berat sampah seluruh transaksi tercatat
                </p>
              </div>
            </div>

            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#14532D]">
              <Clock size={12} />
              Top 5 · Sepanjang waktu
            </span>
          </div>

          <div className="admin-scrollbar mt-5 overflow-x-auto rounded-2xl border border-slate-200/70">
            <table className="w-full min-w-[580px] text-left text-sm">

              <thead>
                <tr className="border-b bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <th className="whitespace-nowrap px-3 py-3 font-semibold sm:px-4">
                    Rank
                  </th>
                  <th className="whitespace-nowrap px-3 py-3 font-semibold sm:px-4">
                    Nama Nasabah
                  </th>
                  <th className="whitespace-nowrap px-3 py-3 text-center font-semibold sm:px-4">
                    Total Transaksi
                  </th>
                  <th className="whitespace-nowrap px-3 py-3 text-center font-semibold sm:px-4">
                    Berat
                  </th>
                  <th className="whitespace-nowrap px-3 py-3 text-right font-semibold sm:px-4">
                    Saldo
                  </th>
                </tr>
              </thead>

              <tbody>
                {!dashboard.ranking_users || dashboard.ranking_users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      Belum ada data ranking nasabah.
                    </td>
                  </tr>
                ) : (
                  dashboard.ranking_users?.map((item, index) => (

                    <tr
                      key={index}
                      className={`border-b transition last:border-b-0 hover:bg-slate-50 ${
                        index < 3 ? "bg-emerald-50/40" : ""
                      }`}
                    >
                      <td className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-4">
                        {index === 0 && (
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                            <Trophy size={16} />
                          </span>
                        )}
                        {index === 1 && (
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                            <Medal size={16} />
                          </span>
                        )}
                        {index === 2 && (
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-orange-100 text-orange-700">
                            <Medal size={16} />
                          </span>
                        )}
                        {index > 2 && (
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-slate-50 text-sm font-semibold text-slate-500">
                            #{index + 1}
                          </span>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-3 py-3 font-semibold text-slate-900 sm:px-4 sm:py-4">
                        {item.user_name}
                      </td>

                      <td className="whitespace-nowrap px-3 py-3 text-center text-slate-600 sm:px-4 sm:py-4">
                        {item.total_transactions}
                      </td>

                      <td className="whitespace-nowrap px-3 py-3 text-center font-semibold text-[#1B5E20] sm:px-4 sm:py-4">
                        {item.total_weight} Kg
                      </td>

                      <td className="whitespace-nowrap px-3 py-3 text-right font-semibold text-slate-900 sm:px-4 sm:py-4">
                        Rp {item.total_balance.toLocaleString("id-ID")}
                      </td>
                    </tr>

                  ))
                )}
              </tbody>

            </table>
          </div>

        </div>

      </section>

    </AdminLayout>
  )
}

export default AdminDashboard
