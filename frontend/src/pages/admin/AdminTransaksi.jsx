import { useEffect, useState } from 'react'
import axios from 'axios'
import { Search } from 'lucide-react'
import AdminLayout from '../../layouts/AdminLayout'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

function AdminTransaksi() {
  const [transactionData, setTransactionData] = useState([])
  const [selectedTransaction, setSelectedTransaction] = useState(null)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  const fetchTransactions = async () => {
    try {
      const response = await axios.get('http://127.0.0.1:8000/transactions/')
      setTransactionData(response.data.data)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTransactions()
  }, [])

  const formatRupiah = (value) => {
    return `Rp ${Number(value || 0).toLocaleString('id-ID')}`
  }

  const formatDateTime = (dateValue) => {
    if (!dateValue) return '-'

    return new Date(dateValue).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const keyword = searchQuery.trim().toLowerCase()

  const filteredTransactions = transactionData.filter((item) => {
    if (!keyword) return true

    const wasteNames =
      item.items?.map((detail) => detail.waste_name || '').join(' ').toLowerCase() || ''
    const formattedDate = formatDateTime(item.created_at).toLowerCase()
    const itemId = String(item.id ?? '').toLowerCase()

    return (
      (item.user_name || '').toLowerCase().includes(keyword) ||
      wasteNames.includes(keyword) ||
      itemId.includes(keyword) ||
      formattedDate.includes(keyword)
    )
  })

  const totalTransaksi = transactionData.length

  const totalSampahMasuk = transactionData.reduce((total, item) => {
    return total + Number(item.total_weight || 0)
  }, 0)

  const totalSaldoDicatat = transactionData.reduce((total, item) => {
    return total + Number(item.total_amount || 0)
  }, 0)

  const totalProfit = transactionData.reduce((total, item) => {
    const itemProfit = item.items?.reduce((sum, detail) => {
      return sum + Number(detail.profit || 0)
    }, 0)

    return total + itemProfit
  }, 0)

  const exportExcel = () => {
  const rows = transactionData.map((item) => {
    const profit = item.items?.reduce((sum, detail) => {
      return sum + Number(detail.profit || 0)
    }, 0)

    return {
      Tanggal: formatDateTime(item.created_at),
      Nasabah: item.user_name,
      'Total Item': `${item.items?.length || 0} Jenis Sampah`,
      Berat: `${item.total_weight} Kg`,
      'Total Saldo': item.total_amount,
      Profit: profit,
      Status: item.status,
    }
  })

  const worksheet = XLSX.utils.json_to_sheet(rows)
  const workbook = XLSX.utils.book_new()

  XLSX.utils.book_append_sheet(workbook, worksheet, 'Laporan Transaksi')
  XLSX.writeFile(workbook, 'laporan-transaksi-bank-sampah.xlsx')
  }

  const exportPDF = () => {
  const doc = new jsPDF()

  doc.setFontSize(16)
  doc.text('Laporan Transaksi Bank Sampah Manyar 21', 14, 15)

  doc.setFontSize(10)
  doc.text(
    'Ringkasan transaksi setor sampah nasabah yang tercatat di sistem BSM 21.',
    14,
    22
  )

  autoTable(doc, {
    startY: 30,
    head: [[
      'Tanggal',
      'Nasabah',
      'Total Item',
      'Berat',
      'Total Saldo',
      'Profit',
      'Status',
    ]],
    body: transactionData.map((item) => {
      const profit = item.items?.reduce((sum, detail) => {
        return sum + Number(detail.profit || 0)
      }, 0)

      return [
        formatDateTime(item.created_at),
        item.user_name,
        `${item.items?.length || 0} Jenis`,
        `${item.total_weight} Kg`,
        formatRupiah(item.total_amount),
        formatRupiah(profit),
        item.status,
      ]
    }),
  })

  const finalY = doc.lastAutoTable.finalY || 40

  doc.setFontSize(11)
  doc.text(
    'Terima kasih sudah menimbang sampah di Bank Sampah Manyar 21.',
    14,
    finalY + 15
  )

  doc.setFontSize(10)
  doc.text(
    'Semoga langkah kecil ini dapat membantu menjaga lingkungan tetap bersih dan bermanfaat untuk masyarakat.',
    14,
    finalY + 22
  )

  doc.save('laporan-transaksi-bank-sampah.pdf')
  }

  if (loading) {
    return (
      <AdminLayout>
        <div className="rounded-3xl bg-white p-8 text-center shadow-sm">
          Memuat data transaksi...
        </div>
      </AdminLayout>
    )
  }

  const exportUserExcel = (userId) => {
    window.open(
     `http://localhost:8000/export/excel/user/${userId}`,
     "_blank"
    )
  }

  const exportUserPdf = (userId) => {
    window.open(
       `http://localhost:8000/export/pdf/user/${userId}`,
       "_blank"
    )
  }

  return (
    <AdminLayout>
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Data Transaksi
          </h1>
          <p className="mt-1 text-slate-500">
            Pantau seluruh transaksi setor sampah nasabah Bank Sampah Manyar 21.
          </p>
        </div>
      </div>

      <div className="mb-6 grid gap-6 md:grid-cols-4">
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Total Transaksi</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            {totalTransaksi}
          </h2>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Total Sampah Masuk</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            {totalSampahMasuk} Kg
          </h2>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Total Saldo Dicatat</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            {formatRupiah(totalSaldoDicatat)}
          </h2>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Estimasi Keuntungan</p>
          <h2 className="mt-2 text-3xl font-bold text-green-700">
            {formatRupiah(totalProfit)}
          </h2>
        </div>
      </div>

      <div className="mb-4">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#166534]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Cari nasabah, jenis sampah, ID, atau tanggal..."
            className="w-full rounded-full border border-[#BBF7D0] bg-[#F0FDF4] py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#166534] focus:ring-2 focus:ring-[#166534]/20"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-linear-to-r from-[#14532D] to-[#166534] text-white">
              <tr>
                <th className="px-6 py-4">Tanggal & Jam</th>
                <th className="px-6 py-4">Nasabah</th>
                <th className="px-6 py-4">Total Item</th>
                <th className="px-6 py-4">Berat</th>
                <th className="px-6 py-4">Total Saldo</th>
                <th className="px-6 py-4">Profit</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-10 text-center text-sm text-slate-500">
                    {keyword ? 'Transaksi tidak ditemukan.' : 'Belum ada data transaksi.'}
                  </td>
                </tr>
              ) : filteredTransactions.map((item) => {
                const wasteNames = item.items
                  ?.map((detail) => detail.waste_name)
                  .join(', ')

                const prices = item.items
                  ?.map((detail) => formatRupiah(detail.purchase_price))
                  .join(', ')

                const profit = item.items?.reduce((sum, detail) => {
                  return sum + Number(detail.profit || 0)
                }, 0)

                return (
                  <tr key={item.id} className="transition hover:bg-[#F0FDF4]">
                    <td className="px-6 py-5 text-slate-600">
                      {formatDateTime(item.created_at)}
                    </td>

                    <td className="px-6 py-5 font-semibold text-slate-900">
                      {item.user_name}
                    </td>

                    <td className="px-6 py-5 text-slate-600">
                      {item.items?.length || 0} Jenis Sampah
                    </td>

                    <td className="px-6 py-5 text-slate-600">
                      {item.total_weight} Kg
                    </td>

                    <td className="px-6 py-5 font-bold text-slate-900">
                      {formatRupiah(item.total_amount)}
                    </td>

                    <td className="px-6 py-5 font-bold text-[#166534]">
                      {formatRupiah(profit)}
                    </td>

                    <td className="px-6 py-5">
                      <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#14532D]">
                        {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      <button
                        type="button"
                        onClick={() => setSelectedTransaction(item)}
                        className="rounded-lg bg-[#DCFCE7] px-3 py-2 text-xs font-semibold text-[#14532D] hover:bg-[#BBF7D0]"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
        {selectedTransaction && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6">
            <div className="w-full max-w-3xl rounded-3xl bg-white p-6 shadow-2xl">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    Detail Transaksi
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {selectedTransaction.user_name} • {formatDateTime(selectedTransaction.created_at)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedTransaction(null)}
                  className="rounded-xl bg-slate-100 px-3 py-2 font-bold text-slate-600 hover:bg-slate-200"
                >
                  ✕
                </button>
              </div>

                <div className="mb-5 grid gap-4 md:grid-cols-3">

                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">
                      Total Berat
                    </p>

                    <h3 className="mt-1 text-xl font-bold text-slate-900">
                      {selectedTransaction.total_weight} Kg
                    </h3>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">
                      Total Saldo
                    </p>

                    <h3 className="mt-1 text-xl font-bold text-slate-900">
                      {formatRupiah(selectedTransaction.total_amount)}
                    </h3>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">
                      Profit
                    </p>

                    <h3 className="mt-1 text-xl font-bold text-green-700">
                      {formatRupiah(
                        selectedTransaction.items?.reduce(
                          (sum, detail) => sum + Number(detail.profit || 0),
                          0
                        )
                      )}
                    </h3>
                  </div>
                </div>

              <div className="mb-6 flex justify-center gap-3">

              <button
                onClick={() => exportUserExcel(selectedTransaction.user_id)}
                className="rounded-lg border border-[#166534] px-4 py-2 text-sm font-semibold text-[#166534] hover:bg-[#F0FDF4] transition"
              >
                Export Excel
              </button>

              <button
                onClick={() => exportUserPdf(selectedTransaction.user_id)}
                className="rounded-lg bg-[#14532D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#166534] transition"
              >
                Export PDF
              </button>

            </div>

              <div className="overflow-hidden rounded-2xl border border-[#E2E8F0]">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F0FDF4] text-[#14532D]">
                    <tr>
                      <th className="px-4 py-3">Jenis Sampah</th>
                      <th className="px-4 py-3">Berat</th>
                      <th className="px-4 py-3">Harga Modal</th>
                      <th className="px-4 py-3">Harga Jual</th>
                      <th className="px-4 py-3">Subtotal</th>
                      <th className="px-4 py-3">Profit</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#E2E8F0]">
                    {selectedTransaction.items?.map((detail) => (
                      <tr key={detail.id} className="transition hover:bg-[#F0FDF4]">
                        <td className="px-4 py-3 font-semibold text-slate-900">
                          {detail.waste_name}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {detail.weight} Kg
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {formatRupiah(detail.purchase_price)}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {formatRupiah(detail.selling_price)}
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-900">
                          {formatRupiah(detail.subtotal)}
                        </td>
                        <td className="px-4 py-3 font-bold text-[#166534]">
                          {formatRupiah(detail.profit)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
    </AdminLayout>
  )
}

export default AdminTransaksi