import { useEffect, useState } from 'react'
import axios from 'axios'
import { Search } from 'lucide-react'
import AdminLayout from '../../layouts/AdminLayout'


function AdminNasabah() {
  const [showModal, setShowModal] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedNasabah, setSelectedNasabah] = useState(null)
  const [deleteNasabah, setDeleteNasabah] = useState(null)
  const [nasabahData, setNasabahData] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  const fetchUsers = async () => {
  try {
    const response = await axios.get(
      'http://127.0.0.1:8000/users/'
    )

    setNasabahData(response.data.data)
  } catch (error) {
    console.error(error)
  } finally {
    setLoading(false)
  }
}

useEffect(() => {
  fetchUsers()
}, [])

const handleCreateNasabah = async (event) => {
  event.preventDefault()

  const form = event.target

  const newData = {
    name: form.name.value,
    email: form.email.value,
    password_hash: form.password_hash.value,
    phone: form.phone.value,
    address: form.address.value,
    role: 'nasabah',
    status: form.status.value,
  }

  try {
    await axios.post('http://127.0.0.1:8000/users/', newData)

    setShowModal(false)
    fetchUsers()
  } catch (error) {
    console.error(error)
  }
}

const handleUpdateNasabah = async (event) => {
  event.preventDefault()

  const form = event.target

  const updatedData = {
    name: form.name.value,
    email: form.email.value,
    phone: form.phone.value,
    address: form.address.value,
    role: 'nasabah',
    status: form.status.value,
  }

  try {
    await axios.put(
      `http://127.0.0.1:8000/users/${selectedNasabah.id}`,
      updatedData
    )

    setShowEditModal(false)
    setSelectedNasabah(null)
    fetchUsers()
  } catch (error) {
    console.error(error)
  }
}

const handleDeleteNasabah = async () => {
  try {
    await axios.delete(
      `http://127.0.0.1:8000/users/${deleteNasabah.id}`
    )

    setDeleteNasabah(null)
    fetchUsers()
  } catch (error) {
    console.error(error)
  }
}

const keyword = searchQuery.trim().toLowerCase()
const filteredNasabah = nasabahData.filter((item) => {
  if (!keyword) return true

  return (
    (item.name || '').toLowerCase().includes(keyword) ||
    (item.email || '').toLowerCase().includes(keyword) ||
    (item.phone || '').toLowerCase().includes(keyword) ||
    (item.address || '').toLowerCase().includes(keyword)
  )
})

if (loading) {
  return (
    <AdminLayout>
      <div className="rounded-3xl bg-white p-8 text-center shadow-sm">
        Memuat data nasabah...
      </div>
    </AdminLayout>
  )
}

  return (
    <AdminLayout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Data Nasabah</h1>
          <p className="mt-1 text-slate-500">
            Kelola data nasabah Bank Sampah Manyar 21.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="rounded-xl bg-[#14532D] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#166534]"
        >
          Tambah Nasabah
        </button>
      </div>

      <div className="mb-4">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#166534]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Cari nama, email, WhatsApp, atau alamat..."
            className="w-full rounded-full border border-[#BBF7D0] bg-[#F0FDF4] py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#166534] focus:ring-2 focus:ring-[#166534]/20"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-linear-to-r from-[#14532D] to-[#166534] text-white">
              <tr>
                <th className="px-6 py-4">Nama</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">WhatsApp</th>
                <th className="px-6 py-4">Alamat</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredNasabah.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-sm text-slate-500">
                    {keyword ? 'Nasabah tidak ditemukan.' : 'Belum ada data nasabah.'}
                  </td>
                </tr>
              ) : filteredNasabah.map((item) => (
                <tr key={item.id} className="transition hover:bg-[#F0FDF4]">
                  <td className="px-6 py-5 font-semibold text-slate-900">
                    {item.name}
                  </td>
                  <td className="px-6 py-5 text-slate-600">{item.email}</td>
                  <td className="px-6 py-5 text-slate-600">{item.phone}</td>
                  <td className="px-6 py-5 text-slate-600">{item.address}</td>
                  <td className="px-6 py-5">
                    <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#14532D]">
                      {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedNasabah(item)
                          setShowEditModal(true)
                        }}
                        className="rounded-lg bg-[#DCFCE7] px-3 py-2 text-xs font-semibold text-[#14532D] hover:bg-[#BBF7D0]"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteNasabah(item)}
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
                  Tambah Nasabah
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Lengkapi data nasabah baru Bank Sampah Manyar 21.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-xl bg-slate-100 px-3 py-2 font-bold text-slate-600 hover:bg-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateNasabah} className="grid gap-5 md:grid-cols-2">
              <input
                name="name"
                type="text"
                placeholder="Nama Lengkap"
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700"
              />

              <input
                name="email"
                type="email"
                placeholder="Email"
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700"
              />

              <div className="relative">
              <input
                name="password_hash"
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 pr-12 outline-none focus:border-slate-700"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
              >
                {showPassword ? '🫣' : '👀'}
              </button>
            </div>

              <input
                name="phone"
                type="text"
                placeholder="Nomor WhatsApp"
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700"
              />

              <select
                name="status"
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700"
              >
                <option value="aktif">Aktif</option>
                <option value="nonaktif">Nonaktif</option>
              </select>

              <textarea
                name="address"
                rows="3"
                placeholder="Alamat"
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700 md:col-span-2"
              />

              <div className="flex justify-end gap-3 md:col-span-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-[#14532D] px-5 py-3 font-semibold text-white hover:bg-[#166534]"
                >
                  Simpan Nasabah
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditModal && selectedNasabah && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6">
          <div className="w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  Edit Nasabah
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Perbarui data nasabah Bank Sampah Manyar 21.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowEditModal(false)
                  setSelectedNasabah(null)
                }}
                className="rounded-xl bg-slate-100 px-3 py-2 font-bold text-slate-600 hover:bg-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateNasabah} className="grid gap-5 md:grid-cols-2">
              <input  
                name="name"
                type="text"
                defaultValue={selectedNasabah.name}
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700"
              />

              <input
                name="email"
                type="email"
                defaultValue={selectedNasabah.email}
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700"
              />

              <input
                name="phone"
                type="text"
                defaultValue={selectedNasabah.phone}
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700"
              />

              <select
                name="status"
                defaultValue={selectedNasabah.status}
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700"
              >
                <option value="aktif">Aktif</option>
                <option value="nonaktif">Nonaktif</option>
              </select>

              <textarea
                name="address"
                rows="3"
                defaultValue={selectedNasabah.address}
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700 md:col-span-2"
              />

              <div className="flex justify-end gap-3 md:col-span-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false)
                    setSelectedNasabah(null)
                  }}
                  className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-[#14532D] px-5 py-3 font-semibold text-white hover:bg-[#166534]"
                >
                  Update Nasabah
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

        {deleteNasabah && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6">
            <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-2xl text-red-700">
                !
              </div>

              <h2 className="text-2xl font-bold text-slate-900">
                Hapus Nasabah?
              </h2>

              <p className="mt-3 leading-relaxed text-slate-600">
                Data nasabah <span className="font-semibold">{deleteNasabah.name}</span> akan dihapus dari sistem.
              </p>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteNasabah(null)}
                  className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Batal
                </button>

                <button
                  type="button"
                  onClick={handleDeleteNasabah}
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

export default AdminNasabah