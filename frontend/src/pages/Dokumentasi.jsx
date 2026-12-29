import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

function Dokumentasi() {
  const [documents, setDocuments] = useState([])
  const [selectedDocument, setSelectedDocument] = useState(null)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  const handleOpenDetail = (item) => {
    setSelectedDocument(item)
    setCurrentImageIndex(0)
  }

  const handleCloseDetail = () => {
    setSelectedDocument(null)
    setCurrentImageIndex(0)
  }

  const handlePrevImage = () => {
    if (!selectedDocument) return

    setCurrentImageIndex((prevIndex) =>
      prevIndex === 0 ? selectedDocument.images.length - 1 : prevIndex - 1
    )
  }

  const handleNextImage = () => {
    if (!selectedDocument) return

    setCurrentImageIndex((prevIndex) =>
      prevIndex === selectedDocument.images.length - 1 ? 0 : prevIndex + 1
    )
  }

  useEffect(() => {
  fetchDocuments()
}, [])

  const fetchDocuments = async () => {
    try {
      const response = await axios.get(
        'http://127.0.0.1:8000/documents/'
      )

      setDocuments(response.data.data)

    } catch (error) {
      console.error(error)
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="bg-linear-to-br from-green-700 via-green-600 to-emerald-500 text-white">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <Link
            to="/"
            className="inline-flex items-center rounded-xl bg-white/15 px-4 py-2 text-sm font-medium text-white backdrop-blur hover:bg-white/25"
          >
            ⮜ Kembali ke Beranda
          </Link>

          <div className="mt-10 max-w-3xl">
            <p className="mb-3 font-semibold text-green-100">
              Dokumentasi Kegiatan
            </p>

            <h1 className="text-3xl font-bold md:text-5xl">
              Dokumentasi Bank Sampah Manyar 21
            </h1>

            <p className="mt-4 max-w-2xl leading-relaxed text-green-50">
              Kumpulan dokumentasi kegiatan Bank Sampah Manyar 21 bersama warga
              dalam membangun lingkungan yang lebih bersih dan bernilai.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {documents.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => handleOpenDetail(item)}
              className="flex h-full flex-col overflow-hidden rounded-3xl bg-white text-left shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
            >
              <img
                src={`http://127.0.0.1:8000${item.thumbnail}`}
                alt={item.title}
                className="h-72 w-full object-cover"
              />

              <div className="flex flex-1 flex-col p-6">
                <p className="mb-2 text-xs font-semibold text-green-700">
                  {item.date}
                </p>

                <h2 className="line-clamp-2 text-lg font-bold text-slate-900">
                  {item.title}
                </h2>

                <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>

                <p className="mt-auto pt-5 text-sm font-semibold text-green-700">
                  Lihat detail dokumentasi →
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {selectedDocument && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6">
          <div className="w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="relative">
              <img
                src={`http://127.0.0.1:8000${selectedDocument.images[currentImageIndex]}`}
                alt={selectedDocument.title}
                className="h-96 w-full object-contain bg-slate-100"
              />

              {selectedDocument.images?.length > 1 && (
                <>
                <button
                  type="button"
                  onClick={handlePrevImage}
                  className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-3 shadow hover:bg-white"
                >
                  ❮
                </button>

                <button
                  type="button"
                  onClick={handleNextImage}
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-3 shadow hover:bg-white"
                >
                  ❯
                </button>

                  <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">

                    {selectedDocument.images.map((image, index) => (

                      <button
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`h-3 w-3 rounded-full ${
                          currentImageIndex === index
                            ? "bg-white"
                            : "bg-white/40"
                        }`}
                      />

                    ))}

                  </div>
                </>
              )}
            </div>

            <div className="p-6">
              <p className="mb-2 text-sm font-semibold text-green-700">
                {selectedDocument.date}
              </p>

              <h2 className="text-2xl font-bold text-slate-900">
                {selectedDocument.title}
              </h2>

              <p className="mt-3 leading-relaxed text-slate-600">
                {selectedDocument.description}
              </p>

              <button
                type="button"
                onClick={handleCloseDetail}
                className="mt-6 w-full rounded-xl bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

export default Dokumentasi