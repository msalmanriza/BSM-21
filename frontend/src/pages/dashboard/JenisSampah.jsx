import { useState } from 'react'
import { ChevronLeft, ChevronRight, Info } from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'

const wasteTypes = [
  {
    name: 'Botol Plastik',
    description: 'Botol plastik bekas minuman yang bersih dan tidak tercampur sampah basah.',
    image: '/images/sampah/botol-bekas.jpg',
  },
  {
    name: 'Kardus',
    description: 'Kardus bekas kemasan yang masih kering dan tidak terkena minyak atau air.',
    image: '/images/sampah/kardus-bekas.jpg',
  },
  {
    name: 'Kertas',
    description: 'Kertas bekas, buku, arsip, atau dokumen yang sudah tidak digunakan.',
    image: '/images/sampah/kertas-bekas.jpg',
  },
  {
    name: 'Kaleng',
    description: 'Kaleng bekas minuman atau makanan yang sudah dikosongkan.',
    image: '/images/sampah/kaleng-bekas.jpg',
  },
  {
    name: 'Besi',
    description: 'Besi bekas yang masih dapat dikumpulkan dan didaur ulang.',
    image: '/images/sampah/besi-bekas.jpg',
  },
  {
    name: 'Aluminium',
    description: 'Aluminium bekas seperti rangka ringan, tutup botol, atau material sejenis.',
    image: '/images/sampah/alumunium-bekas.jpg',
  },
  {
    name: 'Gelas Plastik',
    description: 'Gelas plastik bekas minuman yang sudah dikosongkan dan bersih.',
    image: '/images/sampah/gelas-plastik.jpg',
  },
  {
    name: 'Botol Kaca',
    description: 'Botol kaca bekas yang tidak pecah dan aman untuk dikumpulkan.',
    image: '/images/sampah/botol-kaca.jpg',
  },
]

const itemsPerPage = 4

function JenisSampah() {
  const [currentPage, setCurrentPage] = useState(1)

  const totalPages = Math.ceil(wasteTypes.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const currentItems = wasteTypes.slice(startIndex, startIndex + itemsPerPage)

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1)
  }

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1)
  }

  return (
    <DashboardLayout>
      <div className="mb-5">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Jenis Sampah</h1>
        <p className="mt-1 text-sm text-slate-500">
          Daftar jenis sampah yang diterima oleh Bank Sampah Manyar 21.
        </p>
      </div>

      <div className="mb-6 rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-4 shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DCFCE7] text-[#14532D]">
            <Info className="h-4 w-4" />
          </div>

          <div>
            <h2 className="text-base font-bold text-[#14532D]">
              Informasi Harga Sampah
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#166534]">
              Harga sampah bersifat internal dan dapat berubah sesuai kebijakan
              pengurus. Untuk informasi lebih lanjut, silakan hubungi petugas BSM.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {currentItems.map((item) => (
          <div
            key={item.name}
            className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.03)] transition hover:-translate-y-1 hover:border-[#BBF7D0] hover:shadow-lg"
          >
            <img
              src={item.image}
              alt={item.name}
              className="h-52 w-full object-cover transition duration-300 hover:scale-105"
            />

            <div className="p-5">
              <h3 className="text-lg font-bold text-slate-900">{item.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 flex items-center justify-center gap-4">
        <button
            onClick={handlePrev}
            disabled={currentPage === 1}
            className={`inline-flex items-center gap-1.5 rounded-xl px-5 py-3 text-sm font-semibold transition ${
            currentPage > 1
                ? 'bg-[#14532D] text-white shadow-sm hover:bg-[#166534] active:scale-[0.98]'
                : 'border border-[#E2E8F0] bg-white text-slate-400'
            }`}
        >
            <ChevronLeft className="h-4 w-4" />
            Sebelumnya
        </button>

        <span className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm font-semibold text-[#14532D] shadow-sm">
            {currentPage} / {totalPages}
        </span>

        <button
            onClick={handleNext}
            disabled={currentPage === totalPages}
            className={`inline-flex items-center gap-1.5 rounded-xl px-5 py-3 text-sm font-semibold transition ${
            currentPage < totalPages
                ? 'bg-[#14532D] text-white shadow-sm hover:bg-[#166534] active:scale-[0.98]'
                : 'border border-[#E2E8F0] bg-white text-slate-400'
            }`}
        >
            Lanjut
            <ChevronRight className="h-4 w-4" />
        </button>

        </div>
    </DashboardLayout>
  )
}

export default JenisSampah
