import { useState, useEffect } from 'react'
import axios from 'axios'
import AdminLayout from '../../layouts/AdminLayout'

function AdminDokumenCMS() {
  const [dokumentasiData, setDokumentasiData] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [selectedImages, setSelectedImages] = useState([])
  const [imageWarning, setImageWarning] = useState('')
  const [editDocument, setEditDocument] = useState(null)
  const [deleteDocument, setDeleteDocument] = useState(null)
  const [galleryFiles, setGalleryFiles] = useState([])

  const [formData, setFormData] = useState({
  title: '',
  description: '',
  event_date: '',
  thumbnail: '',
  images: []
  })

  const handleInputChange = (event) => {
    const { name, value } = event.target

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSaveDocument = async (event) => {
    event.preventDefault()

    try {

      const imageUrls = []

      for (const file of galleryFiles) {
        const uploadData = new FormData()

        uploadData.append("file", file)

        const uploadResponse = await axios.post(
          "http://127.0.0.1:8000/documents/upload",
          uploadData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      )

      imageUrls.push(uploadResponse.data.url)
      }

      if (editDocument) {

        await axios.put(
          `http://127.0.0.1:8000/documents/${editDocument.id}`,
          {
            ...formData,
            thumbnail: imageUrls[0] || formData.thumbnail,
            images: imageUrls
          }
        )

        alert('Dokumentasi berhasil diperbarui')

      } else {

        await axios.post(
          'http://127.0.0.1:8000/documents/',
          {
            ...formData,
            thumbnail: imageUrls[0] || formData.thumbnail,
            images: imageUrls,
          }
        )

        alert('Dokumentasi berhasil ditambahkan')
      }

      await fetchDocuments()

      setShowModal(false)

      setEditDocument(null)
      setGalleryFiles([])

      setFormData({
        title: '',
        description: '',
        event_date: '',
        thumbnail: '',
        images: [],
      })

      setSelectedImages([])
      setGalleryFiles([])

    } catch (error) {
      console.error(error)

      alert('Gagal menyimpan dokumentasi')
    }
  }

  const fetchDocuments = async () => {
    try {
      const response = await axios.get(
        'http://127.0.0.1:8000/documents/'
      )

      setDokumentasiData(response.data.data)

    } catch (error) {
      console.error(error)
    }
  }

  useEffect(() => {
    fetchDocuments()
  }, [])

    const handleImageChange = (event) => {
    const files = Array.from(event.target.files)

    if (files.length > 5) {
      setSelectedImages([])
      setGalleryFiles([])
      setImageWarning("Maksimal upload 5 foto dokumentasi.")
      event.target.value = ""
      return
    }

    setImageWarning("")
    setSelectedImages(files)
    setGalleryFiles(files)
  }

    const openEditModal = (document) => {
    setEditDocument(document)

    setFormData({
      title: document.title || '',
      description: document.description || '',
      event_date: document.event_date || '',
      thumbnail: document.thumbnail || '',
    })

    setShowModal(true)
  }

  const handleDeleteDocument = async () => {
    try {
      await axios.delete(
        `http://127.0.0.1:8000/documents/${deleteDocument.id}`
      )

      await fetchDocuments()

      setDeleteDocument(null)

      alert('Dokumentasi berhasil dihapus')

    } catch (error) {
      console.error(error)

      alert('Gagal menghapus dokumentasi')
    }
  }

  return (
    <AdminLayout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Dokumen CMS
          </h1>
          <p className="mt-1 text-slate-500">
            Kelola dokumentasi kegiatan yang tampil di halaman dokumentasi.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="rounded-xl bg-[#14532D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#166534]"
        >
          {editDocument ? 'Edit Dokumentasi' : 'Tambah Dokumentasi'}
        </button>
      </div>

      <div className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-linear-to-r from-[#14532D] to-[#166534] text-white">
              <tr>
                <th className="px-6 py-4">Thumbnail</th>
                <th className="px-6 py-4">Judul</th>
                <th className="px-6 py-4">Tanggal</th>
                <th className="px-6 py-4">Jumlah Foto</th>
                <th className="px-6 py-4">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E2E8F0]">
              {dokumentasiData.map((item) => (
                <tr key={item.id} className="transition hover:bg-[#F0FDF4]">
                  <td className="px-6 py-5">
                    <img
                      src={`http://127.0.0.1:8000${item.thumbnail}`}
                      alt={formData.title}
                      className="h-16 w-24 rounded-xl object-cover"
                    />
                  </td>

                  <td className="px-6 py-5">
                    <p className="font-semibold text-slate-900">
                      {item.title}
                    </p>
                    <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                      {item.description}
                    </p>
                  </td>

                  <td className="px-6 py-5 text-slate-600">
                    {item.event_date
                      ? new Date(item.event_date).toLocaleDateString('id-ID', {
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric',
                        })
                      : '-'}
                  </td>

                  <td className="px-6 py-5">
                  <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#14532D]">
                    Aktif
                  </span>
                </td>

                  <td className="px-6 py-5">
                    <div className="flex gap-2">
                    <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className="rounded-lg bg-[#DCFCE7] px-3 py-2 text-xs font-semibold text-[#14532D] hover:bg-[#BBF7D0]"
                    >
                    Edit
                    </button>

                    <button
                    type="button"
                    onClick={() => setDeleteDocument(item)}
                    className="rounded-lg bg-red-100 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-200"
                    >
                    Hapus
                    </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6">
          <div className="w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  Tambah Dokumentasi
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Upload maksimal 5 foto. Foto pertama akan menjadi thumbnail.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowModal(false)
                  setSelectedImages([])
                  setImageWarning('')
                }}
                className="rounded-xl bg-slate-100 px-3 py-2 font-bold text-slate-600 hover:bg-slate-200"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleSaveDocument} 
              className="grid gap-5">
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Judul kegiatan"
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700"
              />

              <input
                type="date"
                name="event_date"
                value={formData.event_date}
                onChange={handleInputChange}
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700"
              />

              <textarea
                rows="4"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Deskripsi kegiatan"
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700"
              />

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Upload Foto Dokumentasi
                </label>

                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700"
                />

                <p className="mt-2 text-xs text-slate-500">
                  Maksimal 5 foto. Foto pertama otomatis menjadi thumbnail pada
                  halaman dokumentasi.
                </p>

                {imageWarning && (
                  <p className="mt-2 text-sm font-semibold text-red-600">
                    {imageWarning}
                  </p>
                )}
              </div>

              {selectedImages.length > 0 && (
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="mb-3 text-sm font-semibold text-slate-700">
                    Preview Foto
                  </p>

                  <div className="grid gap-3 sm:grid-cols-3 md:grid-cols-5">
                    {selectedImages.map((file, index) => (
                      <div key={file.name} className="relative">
                        <img
                          src={URL.createObjectURL(file)}
                          alt={file.name}
                          className="h-24 w-full rounded-xl object-cover"
                        />

                        {index === 0 && (
                          <span className="absolute left-2 top-2 rounded-full bg-[#14532D] px-2 py-1 text-xs font-semibold text-white">
                            Thumbnail
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false)
                    setSelectedImages([])
                    setImageWarning('')
                  }}
                  className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-[#14532D] px-5 py-3 font-semibold text-white hover:bg-[#166534]"
                >
                  {editDocument ? 'Update Dokumentasi' : 'Simpan Dokumentasi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    {deleteDocument && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6">
        <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-2xl font-bold text-red-700">
            !
        </div>

        <h2 className="text-2xl font-bold text-slate-900">
            Hapus Dokumentasi?
        </h2>

        <p className="mt-3 leading-relaxed text-slate-600">
            Dokumentasi <span className="font-semibold">{deleteDocument.title}</span>{' '}
            akan dihapus dari sistem.
        </p>

        <div className="mt-6 flex justify-end gap-3">
            <button
            type="button"
            onClick={() => setDeleteDocument(null)}
            className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-100"
            >
            Batal
            </button>

            <button
              type="button"
              onClick={handleDeleteDocument}
              className="rounded-xl bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700"
            >
              Ya, Hapus
            </button>
        </div>
        </div>
    </div>
    )}

    </AdminLayout>
  )
}

export default AdminDokumenCMS