import AdminLayout from '../../layouts/AdminLayout'
import { useEffect, useState } from 'react'
import axios from 'axios'

function AdminJenisSampah() {
    
const [showModal, setShowModal] = useState(false)
const [showEditModal, setShowEditModal] = useState(false)
const [selectedWaste, setSelectedWaste] = useState(null)
const [deleteWaste, setDeleteWaste] = useState(null)
const [wasteData, setWasteData] = useState([])

const handleCreateWaste = async (event) => {
  event.preventDefault()

  const form = event.target

  const newData = {
  name: form.name.value,
  category: form.category.value,
  price_per_kg: Number(form.purchase_price.value),
  purchase_price: Number(form.purchase_price.value),
  selling_price: Number(form.selling_price.value),
  status: form.status.value,
}

  try {
    await axios.post('http://127.0.0.1:8000/waste-types/', newData)

    setShowModal(false)
    fetchWasteTypes()
  } catch (error) {
    console.error(error)
  }
}

const handleUpdateWaste = async (event) => {
  event.preventDefault()

  const form = event.target

  const updatedData = {
    name: form.name.value,
    category: form.category.value,
    price_per_kg: Number(form.purchase_price.value),
    purchase_price: Number(form.purchase_price.value),
    selling_price: Number(form.selling_price.value),
    status: form.status.value,
  }

  try {
    await axios.put(
      `http://127.0.0.1:8000/waste-types/${selectedWaste.id}`,
      updatedData
    )

    setShowEditModal(false)
    setSelectedWaste(null)
    fetchWasteTypes()
  } catch (error) {
    console.error(error)
  }
}

const handleDeleteWaste = async () => {
  if (!deleteWaste) return

  try {
    await axios.delete(
      `http://127.0.0.1:8000/waste-types/${deleteWaste.id}`
    )

    setDeleteWaste(null)
    fetchWasteTypes()
  } catch (error) {
    console.error(error)
  }
}

const fetchWasteTypes = async () => {
  try {
    const response = await axios.get('http://127.0.0.1:8000/waste-types/')
    setWasteData(response.data.data)
  } catch (error) {
    console.error(error)
  }
}

useEffect(() => {
  fetchWasteTypes()
}, [])

  return (
    <AdminLayout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Jenis Sampah
          </h1>
          <p className="mt-1 text-slate-500">
            Kelola jenis sampah dan harga internal Bank Sampah Manyar 21.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="rounded-xl bg-[#14532D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#166534]"
        >
          Tambah Jenis Sampah
        </button>
      </div>

      <div className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-linear-to-r from-[#14532D] to-[#166534] text-white">
              <tr>
                <th className="px-6 py-4">Nama Sampah</th>
                <th className="px-6 py-4">Kategori</th>
                <th className="px-6 py-4">Harga Modal</th>
                <th className="px-6 py-4">Harga Jual</th>
                <th className="px-6 py-4">Profit/Kg</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E2E8F0]">
              {wasteData.map((item) => (
                <tr key={item.id} className="transition hover:bg-[#F0FDF4]">
                  <td className="px-6 py-5 font-semibold text-slate-900">
                    {item.name}
                  </td>

                  <td className="px-6 py-5 text-slate-600">
                    {item.category}
                  </td>

                  <td className="px-6 py-5 font-semibold text-slate-900">
                    Rp {item.purchase_price.toLocaleString('id-ID')}
                  </td>

                  <td className="px-6 py-5 font-semibold text-slate-900">
                    Rp {item.selling_price.toLocaleString('id-ID')}
                  </td>

                  <td className="px-6 py-5 font-bold text-[#166534]">
                    Rp {item.profit_per_kg.toLocaleString('id-ID')}
                  </td>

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
                            setSelectedWaste(item)
                            setShowEditModal(true)
                        }}
                        className="rounded-lg bg-[#DCFCE7] px-3 py-2 text-xs font-semibold text-[#14532D] hover:bg-[#BBF7D0]"
                        >
                        Edit
                        </button>
                      <button
                        type="button"
                        onClick={() => setDeleteWaste(item)}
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
                  Tambah Jenis Sampah
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Tambahkan data jenis sampah dan harga per kilogram.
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

            <form onSubmit={handleCreateWaste} className="grid gap-5 md:grid-cols-2">
              <input
                name="name"
                type="text"
                placeholder="Nama Sampah"
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700"
              />

              <input
                name="category"
                type="text"
                placeholder="Kategori"
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700"
              />

              <input
                name="purchase_price"
                type="number"
                placeholder="Harga Modal/Kg"
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700"
              />

              <input
                name="selling_price"
                type="number"
                placeholder="Harga Jual/Kg"
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700"
              />

              <input
                name="price_per_kg"
                type="number"
                placeholder="Harga/Kg"
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700"
              />

              <select
                name="status"
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700"
              >
                <option value="aktif">Aktif</option>
                <option value="nonaktif">Nonaktif</option>
              </select>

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
                  Simpan Jenis Sampah
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditModal && selectedWaste && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6">
          <div className="w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900">
                Edit Jenis Sampah
              </h2>

              <button
                type="button"
                onClick={() => {
                  setShowEditModal(false)
                  setSelectedWaste(null)
                }}
                className="rounded-xl bg-slate-100 px-3 py-2 font-bold text-slate-600 hover:bg-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateWaste} className="grid gap-5 md:grid-cols-2">
              <input
                name="name"
                type="text"
                defaultValue={selectedWaste.name}
                placeholder="Nama Sampah"
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700"
              />

              <input
                name="category"
                type="text"
                defaultValue={selectedWaste.category}
                placeholder="Kategori"
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700"
              />

              <input
                name="purchase_price"
                type="number"
                defaultValue={selectedWaste.purchase_price}
                placeholder="Harga Modal/Kg"
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700"
              />

              <input
                name="selling_price"
                type="number"
                defaultValue={selectedWaste.selling_price}
                placeholder="Harga Jual/Kg"
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700"
              />

              <select
                name="status"
                defaultValue={selectedWaste.status}
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700 md:col-span-2"
              >
                <option value="aktif">Aktif</option>
                <option value="nonaktif">Nonaktif</option>
              </select>

              <div className="flex justify-end gap-3 md:col-span-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false)
                    setSelectedWaste(null)
                  }}
                  className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-[#14532D] px-5 py-3 font-semibold text-white hover:bg-[#166534]"
                >
                  Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

        {deleteWaste && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6">
            <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-2xl font-bold text-red-700">
                !
            </div>

            <h2 className="text-2xl font-bold text-slate-900">
                Hapus Jenis Sampah?
            </h2>

            <p className="mt-3 leading-relaxed text-slate-600">
                Data <span className="font-semibold">{deleteWaste.name}</span> akan
                dihapus dari sistem.
            </p>

            <div className="mt-6 flex justify-end gap-3">
                <button
                type="button"
                onClick={handleDeleteWaste}
                className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-100"
                >
                Batal
                </button>

                <button
                type="button"
                onClick={handleDeleteWaste}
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

export default AdminJenisSampah