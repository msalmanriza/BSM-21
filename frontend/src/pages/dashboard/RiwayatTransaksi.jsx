import { useEffect, useState } from 'react'
import axios from 'axios'
import {
  BadgeCheck,
  CalendarDays,
  Eye,
  Info,
  ReceiptText,
  RefreshCw,
  Scale,
  Wallet,
  X,
} from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import { useAuth } from '../../hooks/useAuth'
import { API_BASE_URL } from '../../services/auth'

function toDisplayText(value, fallback = '-') {
  if (value === null || value === undefined) return fallback
  if (typeof value === 'string' || typeof value === 'number') {
    const text = String(value).trim()
    return text || fallback
  }
  return fallback
}

function formatRupiah(value) {
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return '-'
    if (/^rp/i.test(trimmed)) return trimmed
  }

  if (typeof value !== 'number' && typeof value !== 'string') return '-'

  const numericValue = typeof value === 'number'
    ? value
    : Number(value.replace(/[^\d,-]/g, '').replace(',', '.'))

  if (!Number.isFinite(numericValue)) return toDisplayText(value)
  return `Rp ${numericValue.toLocaleString('id-ID')}`
}

function formatWeight(value) {
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return '-'
    if (/kg/i.test(trimmed)) return trimmed
  }

  if (value === null || value === undefined) return '-'
  const numericValue = Number(value)
  if (!Number.isFinite(numericValue)) return toDisplayText(value)
  return `${numericValue.toLocaleString('id-ID')} Kg`
}

function formatDate(value) {
  const text = toDisplayText(value)
  if (text === '-') return text

  if (!/^\d{4}-\d{2}-\d{2}/.test(text)) return text

  const date = new Date(text)
  if (Number.isNaN(date.getTime())) return text

  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

function normalizeDetailItems(transaction) {
  const candidates = [transaction?.items, transaction?.details, transaction?.transaction_items]
  let rawItems = []

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      rawItems = candidate
      break
    }
    if (candidate && typeof candidate === 'object') {
      rawItems = [candidate]
      break
    }
  }

  return rawItems
    .filter((detail) => detail && typeof detail === 'object')
    .map((detail, index) => {
      const name = detail.waste_name
        ?? detail.name
        ?? detail.waste
        ?? detail.waste_type?.name
        ?? `Item ${index + 1}`
      const weight = detail.weight ?? detail.total_weight ?? null
      const price = detail.price_per_kg
        ?? detail.unit_price
        ?? detail.price
        ?? detail.selling_price
        ?? detail.purchase_price
        ?? null
      const subtotal = detail.subtotal
        ?? detail.total
        ?? detail.amount
        ?? (price !== null && weight !== null ? Number(price) * Number(weight) : null)

      return {
        id: detail.id ?? `${name}-${index}`,
        name: toDisplayText(name, `Item ${index + 1}`),
        weight,
        price,
        subtotal,
        hasPrice: price !== null && Number.isFinite(Number(price)),
        hasSubtotal: subtotal !== null && Number.isFinite(Number(subtotal)),
      }
    })
}

function extractTransactionArray(payload) {
  if (Array.isArray(payload)) return payload
  if (!payload || typeof payload !== 'object') return []

  for (const candidate of [payload.data, payload.transactions, payload.items]) {
    if (Array.isArray(candidate)) return candidate
  }

  for (const candidate of [payload.data, payload.result]) {
    if (candidate && typeof candidate === 'object') {
      for (const nestedCandidate of [
        candidate.data,
        candidate.transactions,
        candidate.items,
      ]) {
        if (Array.isArray(nestedCandidate)) return nestedCandidate
      }
    }
  }

  return []
}

function normalizeTransactionsResponse(payload) {
  return extractTransactionArray(payload).filter(
    (transaction) => transaction && typeof transaction === 'object',
  )
}

function getTransactionsErrorMessage(error) {
  const data = error?.response?.data
  const detail = data?.detail ?? data?.message

  if (Array.isArray(detail)) {
    const messages = detail
      .map((item) => (typeof item === 'string' ? item : item?.msg))
      .filter(Boolean)
    if (messages.length > 0) return messages.join(', ')
  }

  if (typeof detail === 'string' && detail.trim()) return detail.trim()
  if (!error?.response) {
    return 'Tidak dapat terhubung ke server. Silakan coba lagi.'
  }
  if (error.response.status === 401) {
    return 'Sesi kamu telah berakhir. Silakan login kembali.'
  }
  if (error.response.status === 403) {
    return 'Kamu tidak memiliki akses ke riwayat transaksi ini.'
  }
  return 'Gagal memuat riwayat transaksi. Silakan coba lagi.'
}

function getTransactionWasteLabel(transaction) {
  const explicitWaste = toDisplayText(
    transaction?.waste ?? transaction?.waste_name,
    '',
  )
  if (explicitWaste) return explicitWaste

  const detailItems = normalizeDetailItems(transaction)
  const wasteNames = detailItems
    .map((detail) => detail.name)
    .filter((name) => name && name !== '-' && !/^Item \d+$/i.test(name))

  return wasteNames.length > 0 ? wasteNames.join(', ') : '-'
}

function mapTransactionForDisplay(transaction) {
  return {
    ...transaction,
    displayDate: formatDate(transaction?.date ?? transaction?.created_at),
    displayWaste: getTransactionWasteLabel(transaction),
    displayWeight: formatWeight(
      transaction?.weight ?? transaction?.total_weight,
    ),
    displayTotal: formatRupiah(
      transaction?.total ?? transaction?.total_amount,
    ),
    displayStatus: toDisplayText(transaction?.status, 'Berhasil'),
  }
}

function RiwayatTransaksi() {
  const { token } = useAuth()
  const [selectedTransaction, setSelectedTransaction] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    const loadTransactions = async () => {
      if (!token) {
        if (!cancelled) {
          setTransactions([])
          setLoading(false)
        }
        return
      }

      setLoading(true)
      setError('')
      setTransactions([])

      try {
        const response = await axios.get(`${API_BASE_URL}/transactions/`, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 15000,
        })
        const normalized = normalizeTransactionsResponse(response?.data)

        if (!cancelled) {
          setTransactions(normalized.map(mapTransactionForDisplay))
        }
      } catch (err) {
        if (!cancelled) {
          setTransactions([])
          setError(getTransactionsErrorMessage(err))
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadTransactions()

    return () => {
      cancelled = true
    }
  }, [token, reloadKey])

  useEffect(() => {
    if (!selectedTransaction) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setSelectedTransaction(null)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedTransaction])

  const closeDetail = () => setSelectedTransaction(null)
  const reloadTransactions = () => setReloadKey((value) => value + 1)
  const detailItems = selectedTransaction ? normalizeDetailItems(selectedTransaction) : []
  const detailDate = selectedTransaction
    ? selectedTransaction.displayDate ??
      formatDate(selectedTransaction.date ?? selectedTransaction.created_at)
    : '-'
  const detailStatus = selectedTransaction
    ? selectedTransaction.displayStatus ??
      toDisplayText(selectedTransaction.status, 'Berhasil')
    : '-'
  const detailWeight = selectedTransaction
    ? selectedTransaction.displayWeight ??
      formatWeight(selectedTransaction.weight ?? selectedTransaction.total_weight)
    : '-'
  const detailTotal = selectedTransaction
    ? selectedTransaction.displayTotal ??
      formatRupiah(selectedTransaction.total ?? selectedTransaction.total_amount)
    : '-'
  const detailWaste = selectedTransaction
    ? selectedTransaction.displayWaste ??
      toDisplayText(selectedTransaction.waste ?? selectedTransaction.waste_name)
    : '-'

  return (
    <DashboardLayout>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Riwayat Transaksi
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Daftar riwayat setor sampah nasabah.
          </p>
        </div>

        <button
          type="button"
          onClick={reloadTransactions}
          disabled={loading}
          aria-label="Muat ulang riwayat transaksi"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#BBF7D0] bg-white px-4 py-2.5 text-sm font-semibold text-[#14532D] shadow-sm transition hover:bg-[#F0FDF4] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Memuat...' : 'Muat Ulang'}
        </button>
      </div>

      {error && (
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between">
          <span>{error}</span>
          <button
            type="button"
            onClick={reloadTransactions}
            disabled={loading}
            className="shrink-0 rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Coba Lagi
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.03)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-linear-to-r from-[#14532D] to-[#166534] text-white">
              <tr>
                <th className="px-6 py-4 font-semibold">Tanggal</th>
                <th className="px-6 py-4 font-semibold">Jenis Sampah</th>
                <th className="px-6 py-4 font-semibold">Berat</th>
                <th className="px-6 py-4 font-semibold">Total Saldo</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E2E8F0]">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-sm text-slate-500"
                  >
                    Memuat riwayat transaksi...
                  </td>
                </tr>
              ) : error && transactions.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-sm text-rose-600"
                  >
                    Riwayat transaksi gagal dimuat. Gunakan tombol Coba Lagi di atas.
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center">
                    <p className="text-sm font-semibold text-slate-700">
                      Belum ada riwayat transaksi
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Transaksi setor sampah kamu akan tampil di sini setelah dicatat admin.
                    </p>
                  </td>
                </tr>
              ) : (
                transactions.map((item, index) => (
                  <tr
                    key={item.id ?? index}
                    className="transition hover:bg-[#F0FDF4]"
                  >
                    <td className="px-6 py-5 whitespace-nowrap text-slate-600">
                      {item.displayDate}
                    </td>

                    <td className="px-6 py-5 font-semibold text-slate-900">
                      {item.displayWaste}
                    </td>

                    <td className="px-6 py-5 whitespace-nowrap text-slate-600">
                      {item.displayWeight}
                    </td>

                    <td className="px-6 py-5 whitespace-nowrap font-bold text-[#166534]">
                      {item.displayTotal}
                    </td>

                    <td className="px-6 py-5">
                      <span className="inline-flex rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#14532D]">
                        {item.displayStatus}
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      <button
                        type="button"
                        onClick={() => setSelectedTransaction(item)}
                        aria-label={`Lihat detail transaksi ${item.displayWaste}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#DCFCE7] px-3 py-2 text-xs font-semibold text-[#14532D] transition hover:bg-[#BBF7D0]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Detail
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedTransaction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          onClick={closeDetail}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="transaction-detail-title"
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-2xl sm:p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div className="flex min-w-0 items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#BBF7D0] bg-[#DCFCE7] text-[#14532D]">
                  <ReceiptText className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h2
                    id="transaction-detail-title"
                    className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
                  >
                    Detail Transaksi
                  </h2>
                  <p className="mt-1 truncate text-sm text-slate-500">{detailDate}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeDetail}
                aria-label="Tutup detail transaksi"
                className="rounded-xl border border-[#E2E8F0] bg-white p-2 text-slate-500 transition hover:bg-[#F0FDF4] hover:text-[#14532D]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <CalendarDays className="h-3.5 w-3.5 text-[#166534]" />
                  Tanggal
                </p>
                <p className="mt-2 text-sm font-bold text-slate-900">{detailDate}</p>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <BadgeCheck className="h-3.5 w-3.5 text-[#166534]" />
                  Status
                </p>
                <span className="mt-2 inline-flex rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#14532D]">
                  {detailStatus}
                </span>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Scale className="h-3.5 w-3.5 text-[#166534]" />
                  Total Berat
                </p>
                <p className="mt-2 text-sm font-bold text-slate-900">{detailWeight}</p>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Wallet className="h-3.5 w-3.5 text-[#166534]" />
                  Total Saldo
                </p>
                <p className="mt-2 text-sm font-bold text-[#14532D]">{detailTotal}</p>
              </div>
            </div>

            <h3 className="mb-3 text-sm font-bold text-slate-900">Rincian Sampah</h3>

            {detailItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#BBF7D0] bg-[#F0FDF4] p-4">
                <div className="flex items-start gap-3">
                  <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#14532D]" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#14532D]">
                      Rincian item belum tersedia
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[#166534]">
                      Data rincian item transaksi kosong atau formatnya berbeda.
                      Berikut ringkasan transaksi yang dapat ditampilkan.
                    </p>

                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      <div className="rounded-xl border border-[#BBF7D0] bg-white p-3">
                        <p className="text-xs text-slate-500">Jenis Sampah</p>
                        <p className="mt-1 break-words text-sm font-semibold text-slate-900">
                          {detailWaste}
                        </p>
                      </div>
                      <div className="rounded-xl border border-[#BBF7D0] bg-white p-3">
                        <p className="text-xs text-slate-500">Berat</p>
                        <p className="mt-1 text-sm font-semibold text-slate-900">
                          {detailWeight}
                        </p>
                      </div>
                      <div className="rounded-xl border border-[#BBF7D0] bg-white p-3">
                        <p className="text-xs text-slate-500">Total</p>
                        <p className="mt-1 text-sm font-semibold text-[#14532D]">
                          {detailTotal}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-[#E2E8F0]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left text-sm">
                    <thead className="bg-[#F0FDF4] text-[#14532D]">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Jenis Sampah</th>
                        <th className="px-4 py-3 font-semibold">Berat</th>
                        <th className="px-4 py-3 font-semibold">Harga / Kg</th>
                        <th className="px-4 py-3 font-semibold">Subtotal</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#E2E8F0]">
                      {detailItems.map((detail) => (
                        <tr key={detail.id} className="transition hover:bg-[#F0FDF4]">
                          <td className="px-4 py-3 font-semibold text-slate-900">
                            {detail.name}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                            {detail.weight !== null ? formatWeight(detail.weight) : '-'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                            {detail.hasPrice ? formatRupiah(detail.price) : '-'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-semibold text-[#14532D]">
                            {detail.hasSubtotal ? formatRupiah(detail.subtotal) : '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={closeDetail}
                className="rounded-xl bg-[#14532D] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#166534] active:scale-[0.98]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}

export default RiwayatTransaksi
